
package middleware

import (
	"context"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/go-chi/chi/v5/middleware"
	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/auth"
	"github.com/rsaas/backend/internal/httputil"
	"github.com/rsaas/backend/internal/observability"
	"go.uber.org/zap"
	"golang.org/x/time/rate"
)

func Recovery(log *observability.Logger) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			defer func() {
				if rec := recover(); rec != nil {
					log.Error("panic recovered",
						zap.Any("panic", rec),
						zap.String("path", r.URL.Path),
						zap.String("method", r.Method),
					)
					httputil.Internal(w, "internal_error", "something went wrong")
				}
			}()
			next.ServeHTTP(w, r)
		})
	}
}

func RequestLogger(log *observability.Logger) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			start := time.Now()
			reqID := middleware.GetReqID(r.Context())
			l := log.WithRequest(reqID)

			ww := middleware.NewWrapResponseWriter(w, r.ProtoMajor)
			next.ServeHTTP(ww, r)

			l.Info("http",
				zap.String("method", r.Method),
				zap.String("path", r.URL.Path),
				zap.Int("status", ww.Status()),
				zap.Int("bytes", ww.BytesWritten()),
				zap.Duration("latency", time.Since(start)),
			)
		})
	}
}

func RequestID() func(http.Handler) http.Handler {
	return middleware.RequestID
}

func RealIP() func(http.Handler) http.Handler {
	return middleware.RealIP
}

func CORS(allowedOrigins []string) func(http.Handler) http.Handler {
	allowed := map[string]bool{}
	for _, o := range allowedOrigins {
		allowed[strings.TrimSpace(o)] = true
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			origin := r.Header.Get("Origin")
			if origin != "" && (allowed["*"] || allowed[origin]) {
				w.Header().Set("Access-Control-Allow-Origin", origin)
				w.Header().Set("Vary", "Origin")
				w.Header().Set("Access-Control-Allow-Credentials", "true")
				w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
				w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Tenant-ID, X-Business-ID, X-Request-ID")
				w.Header().Set("Access-Control-Max-Age", "600")
			}
			if r.Method == http.MethodOptions {
				w.WriteHeader(http.StatusNoContent)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

func RateLimit(rps int, burst int, log *observability.Logger, metrics *observability.Metrics) func(http.Handler) http.Handler {
	type client struct {
		limiter  *rate.Limiter
		lastSeen time.Time
	}

	var (
		mu      sync.Mutex
		clients = map[string]*client{}
	)

	go func() {
		t := time.NewTicker(3 * time.Minute)
		defer t.Stop()
		for range t.C {
			mu.Lock()
			for k, c := range clients {
				if time.Since(c.lastSeen) > 5*time.Minute {
					delete(clients, k)
				}
			}
			mu.Unlock()
		}
	}()

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			key := httputil.ClientIP(r)
			if uid := r.Header.Get("X-Tenant-ID"); uid != "" {
				key = uid
			}

			mu.Lock()
			c, ok := clients[key]
			if !ok {
				c = &client{limiter: rate.NewLimiter(rate.Limit(rps), burst)}
				clients[key] = c
			}
			c.lastSeen = time.Now()
			lim := c.limiter
			mu.Unlock()

			if !lim.Allow() {
				if metrics != nil {
					metrics.RateLimitHits.WithLabelValues("http").Inc()
				}
				httputil.TooManyRequests(w, "rate_limited", "too many requests")
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func RequireAuth(tokens *auth.TokenManager) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			h := r.Header.Get("Authorization")
			if h == "" {
				httputil.Unauthorized(w, "missing_token", "authorization header required")
				return
			}
			parts := strings.SplitN(h, " ", 2)
			if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") {
				httputil.Unauthorized(w, "invalid_header", "invalid authorization header")
				return
			}

			claims, err := tokens.ParseAccess(parts[1])
			if err != nil {
				if err == auth.ErrExpiredToken {
					httputil.Unauthorized(w, "expired_token", "token expired")
					return
				}
				httputil.Unauthorized(w, "invalid_token", "invalid token")
				return
			}

			ctx := auth.WithClaims(r.Context(), claims)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

func RequireSuperAdmin() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			claims, ok := auth.ClaimsFromContext(r.Context())
			if !ok {
				httputil.Unauthorized(w, "no_claims", "missing claims")
				return
			}
			if !claims.IsSuperAdmin {
				httputil.Forbidden(w, "super_admin_required", "super admin required")
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

func RequireRole(roles ...string) func(http.Handler) http.Handler {
	allowed := map[string]bool{}
	for _, r := range roles {
		allowed[r] = true
	}
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			claims, ok := auth.ClaimsFromContext(r.Context())
			if !ok {
				httputil.Unauthorized(w, "no_claims", "missing claims")
				return
			}
			if claims.IsSuperAdmin || allowed[claims.Role] {
				next.ServeHTTP(w, r)
				return
			}
			httputil.Forbidden(w, "forbidden", "insufficient role")
		})
	}
}

type OwnerChecker interface {
	IsOwner(ctx context.Context, businessID, userID uuid.UUID) (bool, error)
}

type TenantResolverConfig struct {
	BypassPaths  []string
	OwnerChecker OwnerChecker
}

func TenantResolver(cfg TenantResolverConfig) func(http.Handler) http.Handler {
	bypass := map[string]bool{}
	for _, p := range cfg.BypassPaths {
		bypass[p] = true
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if bypass[r.URL.Path] {
				next.ServeHTTP(w, r)
				return
			}

			claims, ok := auth.ClaimsFromContext(r.Context())
			if !ok {
				httputil.Unauthorized(w, "no_claims", "authentication required")
				return
			}

			// اگه X-Business-ID اومده، همیشه اول اون رو در نظر بگیر
			bidStr := r.Header.Get("X-Business-ID")

			// حالت ۱: X-Business-ID هست
			if bidStr != "" {
				bid, err := uuid.Parse(bidStr)
				if err != nil {
					httputil.BadRequest(w, "invalid_business_id", "invalid X-Business-ID")
					return
				}

				isSuper := claims.IsSuperAdmin

				// غیر سوپرادمین → چک مالکیت
				if !isSuper {
					if cfg.OwnerChecker == nil {
						httputil.Internal(w, "no_checker", "owner checker not configured")
						return
					}
					owned, err := cfg.OwnerChecker.IsOwner(r.Context(), bid, claims.UserID)
					if err != nil {
						httputil.Internal(w, "ownership_check_failed", "could not verify ownership")
						return
					}
					if !owned {
						httputil.Forbidden(w, "not_owner", "you do not own this business")
						return
					}
				}

				newClaims := *claims
				newClaims.TenantID = &bid
				newCtx := auth.WithClaims(r.Context(), &newClaims)
				newCtx = WithTenant(newCtx, bid, isSuper)
				next.ServeHTTP(w, r.WithContext(newCtx))
				return
			}

			// حالت ۲: سوپرادمین بدون X-Business-ID → bypass
			if claims.IsSuperAdmin {
				ctx := WithTenant(r.Context(), uuid.Nil, true)
				next.ServeHTTP(w, r.WithContext(ctx))
				return
			}

			// حالت ۳: JWT خودش tenant داره
			if claims.TenantID != nil {
				ctx := WithTenant(r.Context(), *claims.TenantID, false)
				next.ServeHTTP(w, r.WithContext(ctx))
				return
			}

			// هیچی نداریم
			httputil.Forbidden(w, "no_tenant", "no tenant associated with user")
			return
		})
	}
}

type tenantCtxKey int

const tenantKey tenantCtxKey = iota

type TenantInfo struct {
	TenantID uuid.UUID
	Bypass   bool
}

func WithTenant(ctx context.Context, id uuid.UUID, bypass bool) context.Context {
	return context.WithValue(ctx, tenantKey, TenantInfo{TenantID: id, Bypass: bypass})
}

func TenantFromContext(ctx context.Context) (TenantInfo, bool) {
	t, ok := ctx.Value(tenantKey).(TenantInfo)
	return t, ok
}

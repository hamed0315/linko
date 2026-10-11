
package router

import (
	"net/http"

	"github.com/go-chi/chi/v5"
	chimw "github.com/go-chi/chi/v5/middleware"
	"github.com/rsaas/backend/internal/analytics"
	"github.com/rsaas/backend/internal/auth"
	"github.com/rsaas/backend/internal/blog"
	"github.com/rsaas/backend/internal/business"
	"github.com/rsaas/backend/internal/contact"
	"github.com/rsaas/backend/internal/kitchen"
	"github.com/rsaas/backend/internal/menu"
	"github.com/rsaas/backend/internal/middleware"
	"github.com/rsaas/backend/internal/observability"
	"github.com/rsaas/backend/internal/order"
	"github.com/rsaas/backend/internal/payment"
	"github.com/rsaas/backend/internal/stats"
	"github.com/rsaas/backend/internal/subscription"
	"github.com/rsaas/backend/internal/table"
	"github.com/rsaas/backend/internal/tenant"
	"github.com/rsaas/backend/internal/upload"
	"github.com/rsaas/backend/internal/waiter"
)

type Deps struct {
	Logger       *observability.Logger
	Metrics      *observability.Metrics
	Tokens       *auth.TokenManager
	AuthH        *auth.Handler
	AnalyticsH   *analytics.Handler
	BusinessH    *business.Handler
	StatsH       *stats.Handler
	TenantH      *tenant.Handler
	MenuH        *menu.Handler
	TableH       *table.Handler
	OrderH       *order.Handler
	KitchenH     *kitchen.Handler
	PaymentH     *payment.Handler
	WaiterH      *waiter.Handler
	UploadH      *upload.Handler
	ContactH     *contact.Handler
	BlogH        *blog.Handler
	SubscriptionH *subscription.Handler
	CORSOrigins  []string
	RateRPS      int
	RateBurst    int
}

func New(d Deps) http.Handler {
	r := chi.NewRouter()

	r.Use(middleware.RequestID())
	r.Use(middleware.RealIP())
	r.Use(middleware.Recovery(d.Logger))
	r.Use(middleware.RequestLogger(d.Logger))
	r.Use(chimw.StripSlashes)
	r.Use(middleware.CORS(d.CORSOrigins))
	r.Use(middleware.RateLimit(d.RateRPS, d.RateBurst, d.Logger, d.Metrics))

	r.Get("/health", func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"status":"ok"}`))
	})

	if d.Metrics != nil {
		r.Method(http.MethodGet, "/metrics", d.Metrics.Handler())
	}

	fs := http.FileServer(http.Dir("uploads"))
	r.Handle("/uploads/*", http.StripPrefix("/uploads/", fs))

	r.Route("/api/v1", func(r chi.Router) {
		r.Mount("/auth", d.AuthH.Routes())
		r.Post("/tenants", d.TenantH.CreatePublic)
		r.Get("/tenants/slug/{slug}", d.TenantH.GetBySlug)
		r.Mount("/public/menu", d.MenuH.PublicRoutes())
		r.Mount("/public/tables", d.TableH.PublicRoutes())
		r.Mount("/public/orders", d.OrderH.PublicRoutes())
		r.Mount("/public/waiter", d.WaiterH.PublicRoutes())
		r.Mount("/public/subscription", d.SubscriptionH.PublicRoutes())
		r.Mount("/public/business", d.BusinessH.PublicRoutes())
		r.Mount("/public/contact", d.ContactH.PublicRoutes())
		r.Mount("/public/analytics", d.AnalyticsH.PublicRoutes())
		r.Mount("/public/blog", d.BlogH.PublicRoutes())

		r.Group(func(r chi.Router) {
			r.Use(middleware.RequireAuth(d.Tokens))

			r.Mount("/upload", d.UploadH.Routes())
			r.Mount("/business", d.BusinessH.Routes())
		})

		r.Group(func(r chi.Router) {
			r.Use(middleware.RequireAuth(d.Tokens))
			r.Use(middleware.TenantResolver(middleware.TenantResolverConfig{
				BypassPaths: []string{
					"/api/v1/subscription/plans",
					"/api/v1/subscription/payment-info",
				},
				OwnerChecker: d.BusinessH,
			}))

			r.Mount("/auth/me", d.AuthH.ProtectedRoutes())
			r.Get("/tenants/{id}", d.TenantH.Get)
			r.Patch("/tenants/{id}", d.TenantH.Update)
			r.Get("/tenants/{id}/branches", d.TenantH.ListBranches)
			r.Post("/tenants/{id}/branches", d.TenantH.CreateBranch)
			r.Patch("/tenants/{id}/branches/{branchID}", d.TenantH.UpdateBranch)
			r.Mount("/stats", d.StatsH.Routes())
			r.Mount("/menu", d.MenuH.Routes())
			r.Mount("/tables", d.TableH.Routes())
			r.Mount("/orders", d.OrderH.Routes())
			r.Mount("/kitchen", d.KitchenH.Routes())
			r.Mount("/payments", d.PaymentH.Routes())
			r.Mount("/waiter", d.WaiterH.Routes())
			r.Mount("/subscription", d.SubscriptionH.Routes())

			r.Group(func(r chi.Router) {
				r.Use(middleware.RequireSuperAdmin())
				r.Mount("/admin/subscription", d.SubscriptionH.AdminRoutes())
				r.Mount("/admin/contact", d.ContactH.AdminRoutes())
				r.Mount("/admin/analytics", d.AnalyticsH.AdminRoutes())
				r.Mount("/admin/blog", d.BlogH.AdminRoutes())
			})
		})
	})

	r.NotFound(func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusNotFound)
		_, _ = w.Write([]byte(`{"error":"not found"}`))
	})

	r.MethodNotAllowed(func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusMethodNotAllowed)
		_, _ = w.Write([]byte(`{"error":"method not allowed"}`))
	})

	return r
}

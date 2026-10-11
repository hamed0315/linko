
package analytics

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"net"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
	"github.com/rsaas/backend/internal/httputil"
)

type Handler struct {
	pg *database.Postgres
}

func NewHandler(pg *database.Postgres) *Handler {
	return &Handler{pg: pg}
}

func (h *Handler) PublicRoutes() chi.Router {
	r := chi.NewRouter()
	r.Post("/track", h.track)
	return r
}

func systemSession() database.TenantSession {
	return database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
}

func (h *Handler) track(w http.ResponseWriter, r *http.Request) {
	var in TrackInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	in.Path = strings.TrimSpace(in.Path)
	if in.Path == "" || !strings.HasPrefix(in.Path, "/") {
		httputil.BadRequest(w, "invalid_path", "path must start with /")
		return
	}

	if len(in.Path) > 500 {
		in.Path = in.Path[:500]
	}
	if len(in.Referrer) > 500 {
		in.Referrer = in.Referrer[:500]
	}

	ip := clientIP(r)
	ipHash := hashIP(ip)

	ua := r.Header.Get("User-Agent")
	if len(ua) > 500 {
		ua = ua[:500]
	}

	device := in.DeviceType
	if device == "" {
		device = detectDevice(ua)
	}

	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			INSERT INTO page_views (path, referrer, device_type, ip_hash, user_agent, session_id)
			VALUES ($1, $2, $3, $4, $5, $6)
		`
		_, err := tx.Exec(context.Background(), q,
			in.Path, in.Referrer, device, ipHash, ua, in.SessionID,
		)
		return err
	})
	if err != nil {
		httputil.Internal(w, "insert_failed", err.Error())
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func clientIP(r *http.Request) string {
	if xff := r.Header.Get("X-Forwarded-For"); xff != "" {
		parts := strings.Split(xff, ",")
		return strings.TrimSpace(parts[0])
	}
	if xri := r.Header.Get("X-Real-IP"); xri != "" {
		return xri
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func hashIP(ip string) string {
	h := sha256.Sum256([]byte(ip + "qrmenu-salt-2026"))
	return hex.EncodeToString(h[:])
}

func detectDevice(ua string) string {
	ua = strings.ToLower(ua)
	if strings.Contains(ua, "mobile") || strings.Contains(ua, "android") || strings.Contains(ua, "iphone") {
		return "mobile"
	}
	if strings.Contains(ua, "tablet") || strings.Contains(ua, "ipad") {
		return "tablet"
	}
	return "desktop"
}

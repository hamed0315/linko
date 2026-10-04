
package stats

import (
	"net/http"

	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/auth"
	"github.com/rsaas/backend/internal/database"
	"github.com/rsaas/backend/internal/httputil"
)

type Handler struct {
	pg *database.Postgres
}

func NewHandler(pg *database.Postgres) *Handler {
	return &Handler{pg: pg}
}

func (h *Handler) Routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/", h.getStats)
	return mux
}

type StatsResponse struct {
	Tables         int `json:"tables"`
	Items          int `json:"items"`
	Categories     int `json:"categories"`
	Branches       int `json:"branches"`
	ActiveSessions int `json:"active_sessions"`
	WaiterCalls    int `json:"waiter_calls"`
}

func (h *Handler) getStats(w http.ResponseWriter, r *http.Request) {
	claims, ok := auth.ClaimsFromContext(r.Context())
	if !ok || claims.TenantID == nil {
		httputil.Unauthorized(w, "no_claims", "tenant required")
		return
	}
	tid := *claims.TenantID

	resp := StatsResponse{}

	err := h.pg.WithTenant(r.Context(), database.TenantSession{
		TenantID: tid.String(),
		UserID:   claims.UserID.String(),
		Role:     "user",
		Bypass:   false,
	}, func(tx pgx.Tx) error {
		if err := tx.QueryRow(r.Context(), `SELECT COUNT(*) FROM tables WHERE tenant_id = $1 AND active = true`, tid).Scan(&resp.Tables); err != nil {
			return err
		}
		if err := tx.QueryRow(r.Context(), `SELECT COUNT(*) FROM items WHERE tenant_id = $1`, tid).Scan(&resp.Items); err != nil {
			return err
		}
		if err := tx.QueryRow(r.Context(), `SELECT COUNT(*) FROM categories WHERE tenant_id = $1 AND active = true`, tid).Scan(&resp.Categories); err != nil {
			return err
		}
		if err := tx.QueryRow(r.Context(), `SELECT COUNT(*) FROM branches WHERE tenant_id = $1`, tid).Scan(&resp.Branches); err != nil {
			return err
		}
		if err := tx.QueryRow(r.Context(), `SELECT COUNT(*) FROM table_sessions WHERE tenant_id = $1 AND status = 'open'`, tid).Scan(&resp.ActiveSessions); err != nil {
			return err
		}
		if err := tx.QueryRow(r.Context(), `SELECT COUNT(*) FROM waiter_calls WHERE tenant_id = $1 AND status IN ('pending','acknowledged')`, tid).Scan(&resp.WaiterCalls); err != nil {
			return err
		}
		return nil
	})

	if err != nil {
		httputil.Internal(w, "stats_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, resp)
}

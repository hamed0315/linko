
package contact

import (
	"context"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
	"github.com/rsaas/backend/internal/httputil"
)

func (h *Handler) AdminRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/", h.list)
	r.Get("/stats", h.stats)
	return r
}

func (h *Handler) list(w http.ResponseWriter, r *http.Request) {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}

	type Row struct {
		ID        string  `json:"id"`
		Name      string  `json:"name"`
		Phone     string  `json:"phone"`
		CafeName  *string `json:"cafe_name"`
		Message   *string `json:"message"`
		Status    string  `json:"status"`
		CreatedAt string  `json:"created_at"`
	}

	var rows []Row
	err := h.pg.WithTenant(r.Context(), session, func(tx pgx.Tx) error {
		const q = `
			SELECT id::text, name, phone, cafe_name, message, status, created_at::text
			FROM contact_requests
			ORDER BY created_at DESC
			LIMIT 100
		`
		rs, err := tx.Query(context.Background(), q)
		if err != nil {
			return err
		}
		defer rs.Close()

		for rs.Next() {
			var row Row
			if err := rs.Scan(&row.ID, &row.Name, &row.Phone, &row.CafeName,
				&row.Message, &row.Status, &row.CreatedAt); err != nil {
				return err
			}
			rows = append(rows, row)
		}
		return nil
	})
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, rows)
}

func (h *Handler) stats(w http.ResponseWriter, r *http.Request) {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}

	var total int
	err := h.pg.WithTenant(r.Context(), session, func(tx pgx.Tx) error {
		return tx.QueryRow(context.Background(),
			"SELECT COUNT(*) FROM contact_requests").Scan(&total)
	})
	if err != nil {
		httputil.Internal(w, "stats_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]int{"total": total})
}

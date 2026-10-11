
package contact

import (
	"context"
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
	r.Post("/", h.create)
	return r
}

type CreateInput struct {
	Name     string `json:"name"`
	Phone    string `json:"phone"`
	CafeName string `json:"cafe_name"`
	Message  string `json:"message"`
}

func (h *Handler) create(w http.ResponseWriter, r *http.Request) {
	var in CreateInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	in.Name = strings.TrimSpace(in.Name)
	in.Phone = strings.TrimSpace(in.Phone)
	in.CafeName = strings.TrimSpace(in.CafeName)
	in.Message = strings.TrimSpace(in.Message)

	if in.Name == "" {
		httputil.BadRequest(w, "name_required", "نام را وارد کن")
		return
	}
	if len(in.Phone) < 10 {
		httputil.BadRequest(w, "phone_invalid", "شماره تماس معتبر وارد کن")
		return
	}

	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}

	err := h.pg.WithTenant(r.Context(), session, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO contact_requests (name, phone, cafe_name, message)
			VALUES ($1, $2, $3, $4)
		`
		_, err := tx.Exec(context.Background(), q,
			in.Name, in.Phone, in.CafeName, in.Message,
		)
		return err
	})
	if err != nil {
		httputil.Internal(w, "insert_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusCreated, map[string]any{
		"success": true,
		"message": "درخواست شما ثبت شد",
	})
}

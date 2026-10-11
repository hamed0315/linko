
package business

import (
	"context"
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/auth"
	"github.com/rsaas/backend/internal/httputil"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler {
	return &Handler{svc: svc}
}

func (h *Handler) Routes() chi.Router {
	r := chi.NewRouter()
	r.Get("/types", h.listTypes)
	r.Get("/", h.list)
	r.Post("/", h.create)
	r.Get("/{id}", h.get)
	r.Delete("/{id}", h.delete)
	return r
}

func (h *Handler) PublicRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/types", h.listTypesPublic)
	r.Get("/{id}", h.getBrandingPublic)
	r.Get("/by-slug/{slug}", h.getBrandingBySlug)
	r.Get("/full-menu/{slug}", h.fullMenu)
	return r
}

func claimsFromCtx(w http.ResponseWriter, r *http.Request) (*auth.Claims, bool) {
	c, ok := auth.ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "missing claims")
		return nil, false
	}
	return c, true
}

func (h *Handler) listTypes(w http.ResponseWriter, r *http.Request) {
	types, err := h.svc.ListTypes(r.Context())
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, types)
}

func (h *Handler) listTypesPublic(w http.ResponseWriter, r *http.Request) {
	h.listTypes(w, r)
}

func (h *Handler) list(w http.ResponseWriter, r *http.Request) {
	c, ok := claimsFromCtx(w, r)
	if !ok {
		return
	}
	businesses, err := h.svc.ListByOwner(r.Context(), c.UserID)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, businesses)
}

func (h *Handler) create(w http.ResponseWriter, r *http.Request) {
	c, ok := claimsFromCtx(w, r)
	if !ok {
		return
	}

	var in CreateBusinessInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	b, err := h.svc.Create(r.Context(), c.UserID, "", in)
	if err != nil {
		if errors.Is(err, ErrSlugTaken) {
			httputil.Conflict(w, "slug_taken", "این آدرس قبلاً گرفته شده")
			return
		}
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, b)
}

func (h *Handler) get(w http.ResponseWriter, r *http.Request) {
	c, ok := claimsFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	b, err := h.svc.GetOwned(r.Context(), id, c.UserID)
	if err != nil {
		if errors.Is(err, ErrBusinessNotFound) {
			httputil.NotFound(w, "not_found", "کسب‌وکار پیدا نشد")
			return
		}
		if errors.Is(err, ErrNotOwner) {
			httputil.Forbidden(w, "forbidden", "دسترسی ندارید")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, b)
}

func (h *Handler) delete(w http.ResponseWriter, r *http.Request) {
	c, ok := claimsFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	if err := h.svc.Delete(r.Context(), id, c.UserID); err != nil {
		if errors.Is(err, ErrNotOwner) {
			httputil.Forbidden(w, "forbidden", "دسترسی ندارید")
			return
		}
		httputil.Internal(w, "delete_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) getBrandingPublic(w http.ResponseWriter, r *http.Request) {
	idStr := chi.URLParam(r, "id")
	tid, err := uuid.Parse(idStr)
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid tenant id")
		return
	}
	b, err := h.svc.GetBranding(r.Context(), tid)
	if err != nil {
		if errors.Is(err, ErrBusinessNotFound) {
			httputil.NotFound(w, "not_found", "business not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, b)
}

func (h *Handler) getBrandingBySlug(w http.ResponseWriter, r *http.Request) {
	slug := chi.URLParam(r, "slug")
	if slug == "" {
		httputil.BadRequest(w, "invalid_slug", "slug required")
		return
	}
	b, err := h.svc.GetBrandingBySlug(r.Context(), slug)
	if err != nil {
		if errors.Is(err, ErrBusinessNotFound) {
			httputil.NotFound(w, "not_found", "business not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, b)
}

func (h *Handler) IsOwner(ctx context.Context, businessID, userID uuid.UUID) (bool, error) {
	return h.svc.IsOwner(ctx, businessID, userID)
}

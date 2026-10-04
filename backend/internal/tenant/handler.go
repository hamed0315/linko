
package tenant

import (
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

func (h *Handler) CreatePublic(w http.ResponseWriter, r *http.Request) {
	h.create(w, r)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	h.get(w, r)
}

func (h *Handler) GetBySlug(w http.ResponseWriter, r *http.Request) {
	h.getBySlug(w, r)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	h.update(w, r)
}

func (h *Handler) ListBranches(w http.ResponseWriter, r *http.Request) {
	h.listBranches(w, r)
}

func (h *Handler) CreateBranch(w http.ResponseWriter, r *http.Request) {
	h.createBranch(w, r)
}

func (h *Handler) create(w http.ResponseWriter, r *http.Request) {
	var in CreateTenantInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	t, err := h.svc.Create(r.Context(), in)
	if err != nil {
		if errors.Is(err, ErrSlugTaken) {
			httputil.Conflict(w, "slug_taken", "slug already in use")
			return
		}
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusCreated, t)
}

func (h *Handler) get(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid tenant id")
		return
	}

	t, err := h.svc.Get(r.Context(), id)
	if err != nil {
		if errors.Is(err, ErrTenantNotFound) {
			httputil.NotFound(w, "not_found", "tenant not found")
			return
		}
		httputil.Internal(w, "get_failed", "could not load tenant")
		return
	}

	httputil.JSON(w, http.StatusOK, t)
}

func (h *Handler) getBySlug(w http.ResponseWriter, r *http.Request) {
	slug := chi.URLParam(r, "slug")
	t, err := h.svc.GetBySlug(r.Context(), slug)
	if err != nil {
		if errors.Is(err, ErrTenantNotFound) {
			httputil.NotFound(w, "not_found", "tenant not found")
			return
		}
		httputil.Internal(w, "get_failed", "could not load tenant")
		return
	}
	httputil.JSON(w, http.StatusOK, t)
}

func (h *Handler) update(w http.ResponseWriter, r *http.Request) {
	claims, ok := auth.ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "missing claims")
		return
	}

	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid tenant id")
		return
	}

	if !claims.IsSuperAdmin {
		if claims.TenantID == nil || *claims.TenantID != id {
			httputil.Forbidden(w, "forbidden", "cannot modify other tenants")
			return
		}
		if claims.Role != "owner" && claims.Role != "admin" {
			httputil.Forbidden(w, "forbidden", "insufficient role")
			return
		}
	}

	var in UpdateTenantInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	t, err := h.svc.Update(r.Context(), id, in)
	if err != nil {
		if errors.Is(err, ErrTenantNotFound) {
			httputil.NotFound(w, "not_found", "tenant not found")
			return
		}
		httputil.Internal(w, "update_failed", "could not update tenant")
		return
	}

	httputil.JSON(w, http.StatusOK, t)
}

func (h *Handler) listBranches(w http.ResponseWriter, r *http.Request) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid tenant id")
		return
	}

	branches, err := h.svc.ListBranches(r.Context(), id)
	if err != nil {
		httputil.Internal(w, "list_failed", "could not list branches")
		return
	}

	httputil.JSON(w, http.StatusOK, branches)
}

func (h *Handler) createBranch(w http.ResponseWriter, r *http.Request) {
	claims, ok := auth.ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "missing claims")
		return
	}

	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid tenant id")
		return
	}

	if !claims.IsSuperAdmin {
		if claims.TenantID == nil || *claims.TenantID != id {
			httputil.Forbidden(w, "forbidden", "cannot modify other tenants")
			return
		}
	}

	var in CreateBranchInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	b, err := h.svc.CreateBranch(r.Context(), id, in)
	if err != nil {
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusCreated, b)
}

func (h *Handler) UpdateBranch(w http.ResponseWriter, r *http.Request) {
	claims, ok := auth.ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "missing claims")
		return
	}

	tenantID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid tenant id")
		return
	}

	branchID, err := uuid.Parse(chi.URLParam(r, "branchID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid branch id")
		return
	}

	if !claims.IsSuperAdmin {
		if claims.TenantID == nil || *claims.TenantID != tenantID {
			httputil.Forbidden(w, "forbidden", "cannot modify other tenants")
			return
		}
	}

	var in CreateBranchInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	b, err := h.svc.UpdateBranch(r.Context(), tenantID, branchID, in)
	if err != nil {
		if errors.Is(err, ErrBranchNotFound) {
			httputil.NotFound(w, "not_found", "branch not found")
			return
		}
		httputil.BadRequest(w, "update_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, b)
}

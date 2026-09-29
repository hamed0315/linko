
package waiter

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

func (h *Handler) Routes() chi.Router {
	r := chi.NewRouter()
	r.Get("/calls", h.listActive)
	r.Get("/calls/history", h.listHistory)
	r.Get("/calls/{id}", h.get)
	r.Patch("/calls/{id}/ack", h.acknowledge)
	r.Patch("/calls/{id}/resolve", h.resolve)
	r.Get("/stats", h.stats)
	return r
}

func (h *Handler) PublicRoutes() chi.Router {
	r := chi.NewRouter()
	r.Post("/tables/{qr}/call", h.publicCall)
	return r
}

func tenantFromCtx(w http.ResponseWriter, r *http.Request) (uuid.UUID, uuid.UUID, bool) {
	claims, ok := auth.ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "missing claims")
		return uuid.Nil, uuid.Nil, false
	}
	if claims.TenantID == nil {
		httputil.Forbidden(w, "no_tenant", "tenant not resolved")
		return uuid.Nil, uuid.Nil, false
	}
	return *claims.TenantID, claims.UserID, true
}

func (h *Handler) listActive(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	var branchID *uuid.UUID
	if v := r.URL.Query().Get("branch_id"); v != "" {
		parsed, err := uuid.Parse(v)
		if err != nil {
			httputil.BadRequest(w, "invalid_branch", "invalid branch_id")
			return
		}
		branchID = &parsed
	}
	calls, err := h.svc.ListActive(r.Context(), tid, branchID)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, calls)
}

func (h *Handler) listHistory(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	status := r.URL.Query().Get("status")
	if status == "" {
		status = "resolved"
	}
	calls, err := h.svc.ListByStatus(r.Context(), tid, status, 100)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, calls)
}

func (h *Handler) get(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	c, err := h.svc.Get(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrCallNotFound) {
			httputil.NotFound(w, "not_found", "call not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, c)
}

func (h *Handler) acknowledge(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	c, err := h.svc.Acknowledge(r.Context(), tid, uid, id)
	if err != nil {
		if errors.Is(err, ErrCallNotActive) {
			httputil.Conflict(w, "not_active", "call is not in pending state")
			return
		}
		httputil.Internal(w, "ack_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, c)
}

func (h *Handler) resolve(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	c, err := h.svc.Resolve(r.Context(), tid, uid, id)
	if err != nil {
		if errors.Is(err, ErrCallNotActive) {
			httputil.Conflict(w, "not_active", "call is already resolved")
			return
		}
		httputil.Internal(w, "resolve_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, c)
}

func (h *Handler) stats(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	s, err := h.svc.Stats(r.Context(), tid)
	if err != nil {
		httputil.Internal(w, "stats_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, s)
}

func (h *Handler) publicCall(w http.ResponseWriter, r *http.Request) {
	qr := chi.URLParam(r, "qr")
	if qr == "" {
		httputil.BadRequest(w, "missing_qr", "qr token required")
		return
	}

	var in CreateCallInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	c, err := h.svc.PublicCallByQR(r.Context(), qr, in)
	if err != nil {
		if errors.Is(err, ErrTableNotFound) {
			httputil.NotFound(w, "not_found", "table not found")
			return
		}
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, c)
}

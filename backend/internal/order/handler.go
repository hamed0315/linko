
package order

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
	r.Post("/", h.create)
	r.Get("/", h.list)
	r.Get("/{id}", h.get)
	r.Patch("/{id}/status", h.updateStatus)
	r.Patch("/{id}/items/{itemID}/status", h.updateItemStatus)
	r.Get("/session/{sessionID}", h.listBySession)
	return r
}

func (h *Handler) PublicRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/session/{sessionID}", h.publicListBySession)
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

func (h *Handler) create(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	var in CreateOrderInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	o, err := h.svc.Create(r.Context(), tid, uid, in)
	if err != nil {
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, o)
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
	o, err := h.svc.Get(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrOrderNotFound) {
			httputil.NotFound(w, "not_found", "order not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, o)
}

func (h *Handler) list(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	statuses := r.URL.Query()["status"]
	if len(statuses) == 0 {
		statuses = []string{"pending", "confirmed", "preparing", "ready"}
	}
	orders, err := h.svc.ListByStatus(r.Context(), tid, statuses)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, orders)
}

func (h *Handler) listBySession(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	sid, err := uuid.Parse(chi.URLParam(r, "sessionID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid session id")
		return
	}
	h.listBySessionCommon(w, r, tid, sid)
}

func (h *Handler) publicListBySession(w http.ResponseWriter, r *http.Request) {
	sid, err := uuid.Parse(chi.URLParam(r, "sessionID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid session id")
		return
	}
	tidStr := r.URL.Query().Get("tenant")
	if tidStr == "" {
		tidStr = r.Header.Get("X-Tenant-ID")
	}
	if tidStr == "" {
		httputil.BadRequest(w, "tenant_required", "tenant query or header required")
		return
	}
	tid, err := uuid.Parse(tidStr)
	if err != nil {
		httputil.BadRequest(w, "invalid_tenant", "invalid tenant id")
		return
	}
	h.listBySessionCommon(w, r, tid, sid)
}

func (h *Handler) listBySessionCommon(w http.ResponseWriter, r *http.Request, tid, sid uuid.UUID) {
	orders, err := h.svc.ListBySession(r.Context(), tid, sid)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, orders)
}

func (h *Handler) updateStatus(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	var in UpdateOrderStatusInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	o, err := h.svc.UpdateStatus(r.Context(), tid, uid, id, in)
	if err != nil {
		if errors.Is(err, ErrOrderNotFound) {
			httputil.NotFound(w, "not_found", "order not found")
			return
		}
		httputil.BadRequest(w, "update_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, o)
}

func (h *Handler) updateItemStatus(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	oid, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid order id")
		return
	}
	iid, err := uuid.Parse(chi.URLParam(r, "itemID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid item id")
		return
	}
	var in UpdateItemStatusInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	if err := h.svc.UpdateItemStatus(r.Context(), tid, uid, oid, iid, in); err != nil {
		if errors.Is(err, ErrItemNotFound) {
			httputil.NotFound(w, "not_found", "item not found")
			return
		}
		httputil.BadRequest(w, "update_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

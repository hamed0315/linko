
package table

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
	r.Get("/", h.list)
	r.Post("/", h.create)
	r.Get("/sessions", h.listSessions)
	r.Get("/sessions/{id}", h.getSession)
	r.Post("/sessions/{id}/close", h.closeSession)
	r.Get("/{id}", h.get)
	r.Patch("/{id}", h.update)
	r.Delete("/{id}", h.delete)
	r.Post("/{id}/session", h.openSession)
	r.Get("/{id}/session", h.getOpenSession)
	return r
}

func (h *Handler) PublicRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/scan/{token}", h.scanQR)
	r.Get("/resolve/{token}", h.resolveQR)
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
	var in CreateTableInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	t, err := h.svc.Create(r.Context(), tid, uid, in)
	if err != nil {
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, t)
}

func (h *Handler) list(w http.ResponseWriter, r *http.Request) {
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
	tables, err := h.svc.List(r.Context(), tid, branchID)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, tables)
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
	t, err := h.svc.Get(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrTableNotFound) {
			httputil.NotFound(w, "not_found", "table not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, t)
}

func (h *Handler) update(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	var in UpdateTableInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	t, err := h.svc.Update(r.Context(), tid, uid, id, in)
	if err != nil {
		if errors.Is(err, ErrTableNotFound) {
			httputil.NotFound(w, "not_found", "table not found")
			return
		}
		httputil.BadRequest(w, "update_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, t)
}

func (h *Handler) delete(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	if err := h.svc.Delete(r.Context(), tid, uid, id); err != nil {
		if errors.Is(err, ErrTableNotFound) {
			httputil.NotFound(w, "not_found", "table not found")
			return
		}
		httputil.Internal(w, "delete_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) openSession(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	s, err := h.svc.OpenSession(r.Context(), tid, id)
	if err != nil {
		httputil.Internal(w, "open_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, s)
}

func (h *Handler) getOpenSession(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	s, err := h.svc.GetOpenSession(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrSessionNotFound) {
			httputil.NotFound(w, "no_session", "no open session for this table")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, s)
}

func (h *Handler) listSessions(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	sessions, err := h.svc.ListOpenSessions(r.Context(), tid)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, sessions)
}

func (h *Handler) getSession(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	s, err := h.svc.GetSession(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrSessionNotFound) {
			httputil.NotFound(w, "not_found", "session not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, s)
}

func (h *Handler) closeSession(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	s, err := h.svc.CloseSession(r.Context(), tid, uid, id)
	if err != nil {
		if errors.Is(err, ErrSessionNotOpen) {
			httputil.Conflict(w, "not_open", "session is not open")
			return
		}
		httputil.Internal(w, "close_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, s)
}

func (h *Handler) scanQR(w http.ResponseWriter, r *http.Request) {
	token := chi.URLParam(r, "token")
	if token == "" {
		httputil.BadRequest(w, "missing_token", "token required")
		return
	}
	t, err := h.svc.GetByQRToken(r.Context(), token)
	if err != nil {
		if errors.Is(err, ErrTableNotFound) {
			httputil.NotFound(w, "not_found", "table not found")
			return
		}
		httputil.Internal(w, "scan_failed", err.Error())
		return
	}

	sess, err := h.svc.OpenSession(r.Context(), t.TenantID, t.ID)
	if err != nil {
		httputil.Internal(w, "open_session_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"table":   t,
		"session": sess,
	})
}

func (h *Handler) resolveQR(w http.ResponseWriter, r *http.Request) {
	token := chi.URLParam(r, "token")
	if token == "" {
		httputil.BadRequest(w, "missing_token", "token required")
		return
	}
	res, err := h.svc.ScanByQRToken(r.Context(), token)
	if err != nil {
		if errors.Is(err, ErrTableNotFound) {
			httputil.NotFound(w, "not_found", "table not found")
			return
		}
		httputil.Internal(w, "scan_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, res)
}


package subscription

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
	r.Get("/plans", h.listPlans)
	r.Get("/status", h.status)
	r.Get("/payment-info", h.paymentInfo)
	r.Post("/submit", h.submitPayment)
	r.Get("/payments", h.myPayments)
	r.Get("/payments/{id}", h.getPayment)
	return r
}

func (h *Handler) PublicRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/plans", h.listPlansPublic)
	return r
}

func (h *Handler) AdminRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/payments", h.listPending)
	r.Patch("/payments/{id}/approve", h.approve)
	r.Patch("/payments/{id}/reject", h.reject)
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

func resolveTenantID(r *http.Request, claims *auth.Claims) uuid.UUID {
	if bid := r.Header.Get("X-Business-ID"); bid != "" {
		if id, err := uuid.Parse(bid); err == nil {
			return id
		}
	}
	if claims.TenantID != nil {
		return *claims.TenantID
	}
	return uuid.Nil
}

func (h *Handler) listPlans(w http.ResponseWriter, r *http.Request) {
	plans, err := h.svc.ListPlans(r.Context())
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, plans)
}

func (h *Handler) listPlansPublic(w http.ResponseWriter, r *http.Request) {
	h.listPlans(w, r)
}

func (h *Handler) status(w http.ResponseWriter, r *http.Request) {
	claims, ok := claimsFromCtx(w, r)
	if !ok {
		return
	}
	tid := resolveTenantID(r, claims)
	if tid == uuid.Nil {
		httputil.BadRequest(w, "no_tenant", "X-Business-ID required")
		return
	}
	st, err := h.svc.GetStatus(r.Context(), tid)
	if err != nil {
		httputil.Internal(w, "status_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, st)
}

func (h *Handler) paymentInfo(w http.ResponseWriter, r *http.Request) {
	httputil.JSON(w, http.StatusOK, h.svc.GetPaymentInfo())
}

func (h *Handler) submitPayment(w http.ResponseWriter, r *http.Request) {
	claims, ok := claimsFromCtx(w, r)
	if !ok {
		return
	}
	tid := resolveTenantID(r, claims)
	if tid == uuid.Nil {
		httputil.BadRequest(w, "no_tenant", "X-Business-ID required")
		return
	}

	var in SubmitPaymentInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	p, err := h.svc.SubmitPayment(r.Context(), tid, in)
	if err != nil {
		httputil.BadRequest(w, "submit_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, p)
}

func (h *Handler) myPayments(w http.ResponseWriter, r *http.Request) {
	claims, ok := claimsFromCtx(w, r)
	if !ok {
		return
	}
	tid := resolveTenantID(r, claims)
	if tid == uuid.Nil {
		httputil.BadRequest(w, "no_tenant", "X-Business-ID required")
		return
	}
	payments, err := h.svc.ListMyPayments(r.Context(), tid)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, payments)
}

func (h *Handler) getPayment(w http.ResponseWriter, r *http.Request) {
	claims, ok := claimsFromCtx(w, r)
	if !ok {
		return
	}
	tid := resolveTenantID(r, claims)
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	p, err := h.svc.GetPayment(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrPaymentNotFound) {
			httputil.NotFound(w, "not_found", "payment not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, p)
}

func (h *Handler) listPending(w http.ResponseWriter, r *http.Request) {
	payments, err := h.svc.ListPendingPayments(r.Context())
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, payments)
}

func (h *Handler) approve(w http.ResponseWriter, r *http.Request) {
	claims, ok := auth.ClaimsFromContext(r.Context())
	if !ok || !claims.IsSuperAdmin {
		httputil.Forbidden(w, "admin_only", "super admin required")
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	sub, err := h.svc.ApprovePayment(r.Context(), id, claims.UserID)
	if err != nil {
		if errors.Is(err, ErrPaymentNotFound) {
			httputil.NotFound(w, "not_found", "payment not found")
			return
		}
		if errors.Is(err, ErrPaymentNotPending) {
			httputil.Conflict(w, "not_pending", "payment is not pending")
			return
		}
		httputil.Internal(w, "approve_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, sub)
}

func (h *Handler) reject(w http.ResponseWriter, r *http.Request) {
	claims, ok := auth.ClaimsFromContext(r.Context())
	if !ok || !claims.IsSuperAdmin {
		httputil.Forbidden(w, "admin_only", "super admin required")
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	var in RejectPaymentInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	if err := h.svc.RejectPayment(r.Context(), id, claims.UserID, in.Reason); err != nil {
		if errors.Is(err, ErrPaymentNotPending) {
			httputil.Conflict(w, "not_pending", "payment is not pending")
			return
		}
		httputil.BadRequest(w, "reject_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

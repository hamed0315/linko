
package payment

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

	r.Post("/bills/calculate", h.calculate)
	r.Get("/bills/{sessionID}", h.getBill)
	r.Post("/bills/{sessionID}/pay", h.addPayment)
	r.Post("/bills/{sessionID}/split", h.splitBill)
	r.Get("/bills", h.listBills)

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

func (h *Handler) calculate(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	var in CalculateBillInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	b, err := h.svc.CalculateBill(r.Context(), tid, uid, in)
	if err != nil {
		httputil.BadRequest(w, "calculate_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, b)
}

func (h *Handler) getBill(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	sid, err := uuid.Parse(chi.URLParam(r, "sessionID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid session id")
		return
	}
	v, err := h.svc.GetBill(r.Context(), tid, sid)
	if err != nil {
		if errors.Is(err, ErrBillNotFound) {
			httputil.NotFound(w, "not_found", "bill not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, v)
}

func (h *Handler) addPayment(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	sid, err := uuid.Parse(chi.URLParam(r, "sessionID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid session id")
		return
	}
	var in CreatePaymentInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	in.SessionID = sid
	b, err := h.svc.AddPayment(r.Context(), tid, uid, in)
	if err != nil {
		if errors.Is(err, ErrInvalidMethod) {
			httputil.BadRequest(w, "invalid_method", "invalid payment method")
			return
		}
		httputil.BadRequest(w, "pay_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, b)
}

func (h *Handler) splitBill(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	sid, err := uuid.Parse(chi.URLParam(r, "sessionID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid session id")
		return
	}
	var in SplitBillInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	in.SessionID = sid
	b, err := h.svc.SplitBill(r.Context(), tid, uid, in)
	if err != nil {
		switch {
		case errors.Is(err, ErrBillClosed):
			httputil.Conflict(w, "bill_closed", "bill already closed")
		case errors.Is(err, ErrAmountMismatch):
			httputil.BadRequest(w, "amount_mismatch", "splits exceed remaining amount")
		case errors.Is(err, ErrInvalidMethod):
			httputil.BadRequest(w, "invalid_method", "invalid payment method")
		default:
			httputil.BadRequest(w, "split_failed", err.Error())
		}
		return
	}
	httputil.JSON(w, http.StatusOK, b)
}

func (h *Handler) listBills(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	status := r.URL.Query().Get("status")
	bills, err := h.svc.ListBills(r.Context(), tid, status)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, bills)
}

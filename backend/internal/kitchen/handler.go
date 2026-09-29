
package kitchen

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

	r.Get("/stations", h.listStations)
	r.Post("/stations", h.createStation)
	r.Get("/stations/{id}", h.getStation)
	r.Patch("/stations/{id}", h.updateStation)
	r.Delete("/stations/{id}", h.deleteStation)

	r.Post("/stations/assign", h.assignItem)
	r.Delete("/stations/{id}/items/{itemID}", h.unassignItem)
	r.Get("/items/{itemID}/stations", h.listItemStations)

	r.Get("/tickets", h.listTickets)
	r.Get("/tickets/{id}", h.getTicket)
	r.Patch("/tickets/{id}/status", h.updateTicketStatus)
	r.Patch("/tickets/{id}/items/{itemID}/status", h.updateTicketItemStatus)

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

func (h *Handler) createStation(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	var in CreateStationInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	st, err := h.svc.CreateStation(r.Context(), tid, uid, in)
	if err != nil {
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, st)
}

func (h *Handler) listStations(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	onlyActive := r.URL.Query().Get("active") == "true"
	stations, err := h.svc.ListStations(r.Context(), tid, onlyActive)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, stations)
}

func (h *Handler) getStation(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	st, err := h.svc.GetStation(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrStationNotFound) {
			httputil.NotFound(w, "not_found", "station not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, st)
}

func (h *Handler) updateStation(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	var in UpdateStationInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	st, err := h.svc.UpdateStation(r.Context(), tid, uid, id, in)
	if err != nil {
		if errors.Is(err, ErrStationNotFound) {
			httputil.NotFound(w, "not_found", "station not found")
			return
		}
		httputil.BadRequest(w, "update_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, st)
}

func (h *Handler) deleteStation(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	if err := h.svc.DeleteStation(r.Context(), tid, uid, id); err != nil {
		if errors.Is(err, ErrStationNotFound) {
			httputil.NotFound(w, "not_found", "station not found")
			return
		}
		httputil.Internal(w, "delete_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) assignItem(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	var in AssignItemInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	if err := h.svc.AssignItem(r.Context(), tid, uid, in); err != nil {
		httputil.BadRequest(w, "assign_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) unassignItem(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	stationID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid station id")
		return
	}
	itemID, err := uuid.Parse(chi.URLParam(r, "itemID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid item id")
		return
	}
	if err := h.svc.UnassignItem(r.Context(), tid, uid, itemID, stationID); err != nil {
		httputil.Internal(w, "unassign_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) listItemStations(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	itemID, err := uuid.Parse(chi.URLParam(r, "itemID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid item id")
		return
	}
	out, err := h.svc.ListItemStations(r.Context(), tid, itemID)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, out)
}

func (h *Handler) listTickets(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	var stationID *uuid.UUID
	if v := r.URL.Query().Get("station_id"); v != "" {
		parsed, err := uuid.Parse(v)
		if err != nil {
			httputil.BadRequest(w, "invalid_station", "invalid station_id")
			return
		}
		stationID = &parsed
	}
	statuses := r.URL.Query()["status"]
	if len(statuses) == 0 {
		statuses = []string{"queued", "preparing", "ready"}
	}
	tickets, err := h.svc.ListTickets(r.Context(), tid, stationID, statuses)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, tickets)
}

func (h *Handler) getTicket(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	t, err := h.svc.GetTicket(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrTicketNotFound) {
			httputil.NotFound(w, "not_found", "ticket not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, t)
}

func (h *Handler) updateTicketStatus(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	var in UpdateTicketStatusInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	t, err := h.svc.UpdateTicketStatus(r.Context(), tid, uid, id, in)
	if err != nil {
		if errors.Is(err, ErrTicketNotFound) {
			httputil.NotFound(w, "not_found", "ticket not found")
			return
		}
		if errors.Is(err, ErrInvalidStatus) {
			httputil.BadRequest(w, "invalid_status", "invalid status")
			return
		}
		httputil.BadRequest(w, "update_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, t)
}

func (h *Handler) updateTicketItemStatus(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	ticketID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid ticket id")
		return
	}
	itemID, err := uuid.Parse(chi.URLParam(r, "itemID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid item id")
		return
	}
	var in UpdateTicketStatusInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	if err := h.svc.UpdateTicketItemStatus(r.Context(), tid, uid, ticketID, itemID, in); err != nil {
		if errors.Is(err, ErrInvalidStatus) {
			httputil.BadRequest(w, "invalid_status", "invalid status")
			return
		}
		httputil.BadRequest(w, "update_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

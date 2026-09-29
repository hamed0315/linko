
package kitchen

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/audit"
)

var validTicketStatuses = map[string]bool{
	"queued":    true,
	"preparing": true,
	"ready":     true,
	"served":    true,
	"cancelled": true,
}

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) CreateStation(ctx context.Context, tenantID, userID uuid.UUID, in CreateStationInput) (*Station, error) {
	in.Name = strings.TrimSpace(in.Name)
	in.Code = strings.ToLower(strings.TrimSpace(in.Code))
	if in.Name == "" || in.Code == "" {
		return nil, errors.New("name and code required")
	}
	st, err := s.repo.CreateStation(ctx, tenantID, userID, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "station.create", "station", st.ID)
	return st, nil
}

func (s *Service) ListStations(ctx context.Context, tenantID uuid.UUID, onlyActive bool) ([]Station, error) {
	return s.repo.ListStations(ctx, tenantID, onlyActive)
}

func (s *Service) GetStation(ctx context.Context, tenantID, id uuid.UUID) (*Station, error) {
	return s.repo.GetStation(ctx, tenantID, id)
}

func (s *Service) UpdateStation(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateStationInput) (*Station, error) {
	if in.Code != nil {
		v := strings.ToLower(strings.TrimSpace(*in.Code))
		if v == "" {
			return nil, errors.New("code cannot be empty")
		}
		in.Code = &v
	}
	st, err := s.repo.UpdateStation(ctx, tenantID, userID, id, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "station.update", "station", id)
	return st, nil
}

func (s *Service) DeleteStation(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	if err := s.repo.DeleteStation(ctx, tenantID, userID, id); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "station.delete", "station", id)
	return nil
}

func (s *Service) AssignItem(ctx context.Context, tenantID, userID uuid.UUID, in AssignItemInput) error {
	if in.ItemID == uuid.Nil || in.StationID == uuid.Nil {
		return errors.New("item_id and station_id required")
	}
	if err := s.repo.AssignItem(ctx, tenantID, userID, in); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "item_station.assign", "item", in.ItemID)
	return nil
}

func (s *Service) UnassignItem(ctx context.Context, tenantID, userID, itemID, stationID uuid.UUID) error {
	if err := s.repo.UnassignItem(ctx, tenantID, userID, itemID, stationID); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "item_station.unassign", "item", itemID)
	return nil
}

func (s *Service) ListItemStations(ctx context.Context, tenantID, itemID uuid.UUID) ([]ItemStation, error) {
	return s.repo.ListItemStations(ctx, tenantID, itemID)
}

func (s *Service) EnqueueOrder(ctx context.Context, tenantID, orderID, sessionID uuid.UUID, branchID *uuid.UUID, tableNumber string, items []EnqueueItem) error {
	return s.repo.EnqueueOrder(ctx, tenantID, orderID, sessionID, branchID, tableNumber, items)
}

func (s *Service) ListTickets(ctx context.Context, tenantID uuid.UUID, stationID *uuid.UUID, statuses []string) ([]Ticket, error) {
	return s.repo.ListTickets(ctx, tenantID, stationID, statuses)
}

func (s *Service) GetTicket(ctx context.Context, tenantID, id uuid.UUID) (*Ticket, error) {
	return s.repo.GetTicket(ctx, tenantID, id)
}

func (s *Service) UpdateTicketStatus(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateTicketStatusInput) (*Ticket, error) {
	st := strings.TrimSpace(in.Status)
	if !validTicketStatuses[st] {
		return nil, ErrInvalidStatus
	}
	t, err := s.repo.UpdateTicketStatus(ctx, tenantID, userID, id, st)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "ticket.status."+st, "ticket", id)
	return t, nil
}

func (s *Service) UpdateTicketItemStatus(ctx context.Context, tenantID, userID, ticketID, itemID uuid.UUID, in UpdateTicketStatusInput) error {
	st := strings.TrimSpace(in.Status)
	if !validTicketStatuses[st] {
		return ErrInvalidStatus
	}
	if err := s.repo.UpdateTicketItemStatus(ctx, tenantID, userID, ticketID, itemID, st); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "ticket_item.status."+st, "ticket_item", itemID)
	return nil
}

func (s *Service) logAudit(ctx context.Context, tenantID, userID uuid.UUID, action, resource string, resourceID uuid.UUID) {
	if s.audit == nil {
		return
	}
	_ = s.audit.Log(ctx, tenantID, audit.Entry{
		ActorType:    "user",
		ActorID:      &userID,
		Action:       action,
		ResourceType: resource,
		ResourceID:   &resourceID,
	})
}

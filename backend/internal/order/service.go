
package order

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/audit"
)

var validStatuses = map[string]bool{
	"pending":   true,
	"confirmed": true,
	"preparing": true,
	"ready":     true,
	"served":    true,
	"cancelled": true,
}

type KitchenEnqueuer interface {
	EnqueueOrder(ctx context.Context, tenantID, orderID, sessionID uuid.UUID, branchID *uuid.UUID, tableNumber string, items []KitchenEnqueueItem) error
}

type KitchenEnqueueItem struct {
	OrderItemID uuid.UUID
	ItemID      uuid.UUID
	ItemName    string
	Quantity    int
	Modifiers   []any
	Notes       string
}

type TableLookup interface {
	GetTableNumberForSession(ctx context.Context, tenantID, sessionID uuid.UUID) (string, *uuid.UUID, error)
}

type Service struct {
	repo    *Repository
	audit   *audit.Service
	kitchen KitchenEnqueuer
	tables  TableLookup
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) WithKitchen(k KitchenEnqueuer, t TableLookup) *Service {
	s.kitchen = k
	s.tables = t
	return s
}

func (s *Service) Create(ctx context.Context, tenantID, userID uuid.UUID, in CreateOrderInput) (*Order, error) {
	o, err := s.repo.Create(ctx, tenantID, userID, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "order.create", "order", o.ID)

	if s.kitchen != nil && s.tables != nil {
		tableNum, branchID, _ := s.tables.GetTableNumberForSession(ctx, tenantID, o.SessionID)

		items := make([]KitchenEnqueueItem, 0, len(o.Items))
		for _, it := range o.Items {
			items = append(items, KitchenEnqueueItem{
				OrderItemID: it.ID,
				ItemID:      it.ItemID,
				ItemName:    it.ItemName,
				Quantity:    it.Quantity,
				Modifiers:   it.Modifiers,
				Notes:       it.Notes,
			})
		}
		_ = s.kitchen.EnqueueOrder(ctx, tenantID, o.ID, o.SessionID, branchID, tableNum, items)
	}

	return o, nil
}

func (s *Service) Get(ctx context.Context, tenantID, id uuid.UUID) (*Order, error) {
	return s.repo.Get(ctx, tenantID, id)
}

func (s *Service) ListBySession(ctx context.Context, tenantID, sessionID uuid.UUID) ([]Order, error) {
	return s.repo.ListBySession(ctx, tenantID, sessionID)
}

func (s *Service) ListByStatus(ctx context.Context, tenantID uuid.UUID, statuses []string) ([]Order, error) {
	return s.repo.ListByStatus(ctx, tenantID, statuses)
}

func (s *Service) UpdateStatus(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateOrderStatusInput) (*Order, error) {
	st := strings.TrimSpace(in.Status)
	if !validStatuses[st] {
		return nil, errors.New("invalid status")
	}
	o, err := s.repo.UpdateStatus(ctx, tenantID, userID, id, st)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "order.status."+st, "order", id)
	return o, nil
}

func (s *Service) UpdateItemStatus(ctx context.Context, tenantID, userID, orderID, itemID uuid.UUID, in UpdateItemStatusInput) error {
	st := strings.TrimSpace(in.Status)
	if !validStatuses[st] {
		return errors.New("invalid status")
	}
	if err := s.repo.UpdateItemStatus(ctx, tenantID, userID, orderID, itemID, st); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "order_item.status."+st, "order_item", itemID)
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

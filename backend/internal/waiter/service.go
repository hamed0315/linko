
package waiter

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/audit"
)

var validReasons = map[string]bool{
	"waiter":   true,
	"order":    true,
	"bill":     true,
	"water":    true,
	"question": true,
	"other":    true,
}

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) Create(ctx context.Context, tenantID, tableID uuid.UUID, tableNumber string, branchID, sessionID *uuid.UUID, in CreateCallInput) (*Call, error) {
	reason := strings.ToLower(strings.TrimSpace(in.Reason))
	if reason == "" {
		reason = "waiter"
	}
	if !validReasons[reason] {
		return nil, errors.New("invalid reason")
	}

	c := &Call{
		TenantID:    tenantID,
		BranchID:    branchID,
		TableID:     tableID,
		SessionID:   sessionID,
		TableNumber: tableNumber,
		Reason:      reason,
		Note:        strings.TrimSpace(in.Note),
		Status:      "pending",
		Priority:    priorityFor(reason),
	}

	if err := s.repo.Create(ctx, tenantID, c); err != nil {
		return nil, err
	}

	s.logAudit(ctx, tenantID, uuid.Nil, "waiter_call.create", "waiter_call", c.ID)
	return c, nil
}

func (s *Service) Get(ctx context.Context, tenantID, id uuid.UUID) (*Call, error) {
	return s.repo.Get(ctx, tenantID, id)
}

func (s *Service) ListActive(ctx context.Context, tenantID uuid.UUID, branchID *uuid.UUID) ([]Call, error) {
	return s.repo.ListActive(ctx, tenantID, branchID)
}

func (s *Service) ListByStatus(ctx context.Context, tenantID uuid.UUID, status string, limit int) ([]Call, error) {
	return s.repo.ListByStatus(ctx, tenantID, status, limit)
}

func (s *Service) Acknowledge(ctx context.Context, tenantID, userID, id uuid.UUID) (*Call, error) {
	c, err := s.repo.Acknowledge(ctx, tenantID, userID, id)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "waiter_call.acknowledge", "waiter_call", id)
	return c, nil
}

func (s *Service) Resolve(ctx context.Context, tenantID, userID, id uuid.UUID) (*Call, error) {
	c, err := s.repo.Resolve(ctx, tenantID, userID, id)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "waiter_call.resolve", "waiter_call", id)
	return c, nil
}

func (s *Service) Cancel(ctx context.Context, tenantID, id uuid.UUID) error {
	if err := s.repo.Cancel(ctx, tenantID, id); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, uuid.Nil, "waiter_call.cancel", "waiter_call", id)
	return nil
}

func (s *Service) Stats(ctx context.Context, tenantID uuid.UUID) (*CallStats, error) {
	return s.repo.Stats(ctx, tenantID)
}

func (s *Service) logAudit(ctx context.Context, tenantID, userID uuid.UUID, action, resource string, resourceID uuid.UUID) {
	if s.audit == nil {
		return
	}
	e := audit.Entry{
		ActorType:    "user",
		Action:       action,
		ResourceType: resource,
		ResourceID:   &resourceID,
	}
	if userID != uuid.Nil {
		e.ActorID = &userID
	} else {
		e.ActorType = "customer"
	}
	_ = s.audit.Log(ctx, tenantID, e)
}

func priorityFor(reason string) int {
	switch reason {
	case "bill":
		return 5
	case "water":
		return 3
	case "order":
		return 4
	case "waiter":
		return 2
	default:
		return 1
	}
}

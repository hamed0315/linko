
package table

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/audit"
)

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) Create(ctx context.Context, tenantID, userID uuid.UUID, in CreateTableInput) (*Table, error) {
	in.Number = strings.TrimSpace(in.Number)
	if in.Number == "" {
		return nil, errors.New("number required")
	}
	if in.BranchID == uuid.Nil {
		return nil, errors.New("branch_id required")
	}
	t, err := s.repo.Create(ctx, tenantID, userID, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "table.create", "table", t.ID)
	return t, nil
}

func (s *Service) Get(ctx context.Context, tenantID, id uuid.UUID) (*Table, error) {
	return s.repo.Get(ctx, tenantID, id)
}

func (s *Service) GetByQRToken(ctx context.Context, token string) (*Table, error) {
	return s.repo.GetByQRToken(ctx, token)
}

func (s *Service) List(ctx context.Context, tenantID uuid.UUID, branchID *uuid.UUID) ([]Table, error) {
	return s.repo.List(ctx, tenantID, branchID)
}

func (s *Service) Update(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateTableInput) (*Table, error) {
	if in.Number != nil {
		v := strings.TrimSpace(*in.Number)
		if v == "" {
			return nil, errors.New("number cannot be empty")
		}
		in.Number = &v
	}
	t, err := s.repo.Update(ctx, tenantID, userID, id, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "table.update", "table", id)
	return t, nil
}

func (s *Service) Delete(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	if err := s.repo.Delete(ctx, tenantID, userID, id); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "table.delete", "table", id)
	return nil
}

func (s *Service) OpenSession(ctx context.Context, tenantID, tableID uuid.UUID) (*Session, error) {
	return s.repo.GetOrCreateOpenSession(ctx, tenantID, tableID)
}

func (s *Service) GetOpenSession(ctx context.Context, tenantID, tableID uuid.UUID) (*Session, error) {
	return s.repo.GetOpenSessionByTable(ctx, tenantID, tableID)
}

func (s *Service) GetSession(ctx context.Context, tenantID, sessionID uuid.UUID) (*Session, error) {
	return s.repo.GetSession(ctx, tenantID, sessionID)
}

func (s *Service) CloseSession(ctx context.Context, tenantID, userID, sessionID uuid.UUID) (*Session, error) {
	sess, err := s.repo.CloseSession(ctx, tenantID, userID, sessionID)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "table_session.close", "table_session", sessionID)
	return sess, nil
}

func (s *Service) ListOpenSessions(ctx context.Context, tenantID uuid.UUID) ([]Session, error) {
	return s.repo.ListOpenSessions(ctx, tenantID)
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

func (s *Service) ScanByQRToken(ctx context.Context, token string) (*ScanResult, error) {
	return s.repo.ScanByQRToken(ctx, token)
}

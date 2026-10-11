
package tenant

import (
	"context"
	"errors"
	"regexp"
	"strings"

	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/audit"
)

var slugRe = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$`)

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) Create(ctx context.Context, in CreateTenantInput) (*Tenant, error) {
	in.Name = strings.TrimSpace(in.Name)
	in.Slug = strings.ToLower(strings.TrimSpace(in.Slug))
	in.OwnerEmail = strings.ToLower(strings.TrimSpace(in.OwnerEmail))

	if in.Name == "" {
		return nil, errors.New("name required")
	}
	if !slugRe.MatchString(in.Slug) {
		return nil, errors.New("invalid slug")
	}
	if in.OwnerEmail == "" {
		return nil, errors.New("owner_email required")
	}
	if in.Type == "" {
		in.Type = "cafe"
	}

	t := &Tenant{
		Name:       in.Name,
		Slug:       in.Slug,
		Type:       in.Type,
		Plan:       "basic",
		Status:     "pending_payment",
		OwnerEmail: in.OwnerEmail,
	}

	if err := s.repo.CreateTenant(ctx, t, in.BranchName); err != nil {
		return nil, err
	}

	if s.audit != nil {
		_ = s.audit.Log(ctx, t.ID, audit.Entry{
			ActorType:    "system",
			Action:       "tenant.create",
			ResourceType: "tenant",
			ResourceID:   &t.ID,
		})
	}

	return t, nil
}

func (s *Service) Get(ctx context.Context, id uuid.UUID) (*Tenant, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *Service) GetBySlug(ctx context.Context, slug string) (*Tenant, error) {
	return s.repo.GetBySlug(ctx, strings.ToLower(slug))
}

func (s *Service) Update(ctx context.Context, id uuid.UUID, in UpdateTenantInput) (*Tenant, error) {
	return s.repo.UpdateTenant(ctx, id, in)
}

func (s *Service) ListBranches(ctx context.Context, tenantID uuid.UUID) ([]Branch, error) {
	return s.repo.ListBranches(ctx, tenantID)
}

func (s *Service) CreateBranch(ctx context.Context, tenantID uuid.UUID, in CreateBranchInput) (*Branch, error) {
	in.Name = strings.TrimSpace(in.Name)
	if in.Name == "" {
		return nil, errors.New("branch name required")
	}

	b, err := s.repo.CreateBranch(ctx, tenantID, in)
	if err != nil {
		return nil, err
	}

	if s.audit != nil {
		_ = s.audit.Log(ctx, tenantID, audit.Entry{
			ActorType:    "user",
			Action:       "branch.create",
			ResourceType: "branch",
			ResourceID:   &b.ID,
		})
	}

	return b, nil
}

func (s *Service) UpdateBranch(ctx context.Context, tenantID, branchID uuid.UUID, in CreateBranchInput) (*Branch, error) {
	b, err := s.repo.UpdateBranch(ctx, tenantID, branchID, in)
	if err != nil {
		return nil, err
	}
	if s.audit != nil {
		_ = s.audit.Log(ctx, tenantID, audit.Entry{
			ActorType:    "user",
			Action:       "branch.update",
			ResourceType: "branch",
			ResourceID:   &b.ID,
		})
	}
	return b, nil
}

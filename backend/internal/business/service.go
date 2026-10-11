
package business

import (
	"context"
	"errors"
	"regexp"
	"strings"

	"github.com/google/uuid"
)

var slugRe = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$`)

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) ListTypes(ctx context.Context) ([]BusinessType, error) {
	return s.repo.ListTypes(ctx, true)
}

func (s *Service) Create(ctx context.Context, ownerUserID uuid.UUID, ownerEmail string, in CreateBusinessInput) (*Business, error) {
	in.Name = strings.TrimSpace(in.Name)
	in.Slug = strings.ToLower(strings.TrimSpace(in.Slug))

	if in.Name == "" {
		return nil, errors.New("نام کسب‌وکار الزامی است")
	}
	if !slugRe.MatchString(in.Slug) {
		return nil, errors.New("آدرس باید با حروف کوچک انگلیسی، عدد و خط تیره باشد")
	}
	if in.BusinessTypeID == uuid.Nil {
		return nil, errors.New("نوع کسب‌وکار الزامی است")
	}

	return s.repo.CreateBusiness(ctx, ownerUserID, in.BusinessTypeID, in.Name, in.Slug, ownerEmail)
}

func (s *Service) ListByOwner(ctx context.Context, ownerUserID uuid.UUID) ([]Business, error) {
	return s.repo.ListByOwner(ctx, ownerUserID)
}

func (s *Service) Get(ctx context.Context, id uuid.UUID) (*Business, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *Service) GetOwned(ctx context.Context, id, ownerUserID uuid.UUID) (*Business, error) {
	b, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}
	if b.OwnerUserID == nil || *b.OwnerUserID != ownerUserID {
		return nil, ErrNotOwner
	}
	return b, nil
}

func (s *Service) Delete(ctx context.Context, id, ownerUserID uuid.UUID) error {
	return s.repo.DeleteBusiness(ctx, id, ownerUserID)
}

func (s *Service) GetBranding(ctx context.Context, tenantID uuid.UUID) (*Branding, error) {
	return s.repo.GetBranding(ctx, tenantID)
}

func (s *Service) GetBrandingBySlug(ctx context.Context, slug string) (*Branding, error) {
	return s.repo.GetBrandingBySlug(ctx, slug)
}

func (s *Service) IsOwner(ctx context.Context, businessID, userID uuid.UUID) (bool, error) {
	return s.repo.IsOwner(ctx, businessID, userID)
}

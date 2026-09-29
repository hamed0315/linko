
package menu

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

func (s *Service) CreateCategory(ctx context.Context, tenantID, userID uuid.UUID, in CreateCategoryInput) (*Category, error) {
	in.Name = strings.TrimSpace(in.Name)
	if in.Name == "" {
		return nil, errors.New("name required")
	}
	c, err := s.repo.CreateCategory(ctx, tenantID, userID, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "category.create", "category", c.ID)
	return c, nil
}

func (s *Service) ListCategories(ctx context.Context, tenantID uuid.UUID) ([]Category, error) {
	return s.repo.ListCategories(ctx, tenantID)
}

func (s *Service) GetCategory(ctx context.Context, tenantID, id uuid.UUID) (*Category, error) {
	return s.repo.GetCategory(ctx, tenantID, id)
}

func (s *Service) UpdateCategory(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateCategoryInput) (*Category, error) {
	c, err := s.repo.UpdateCategory(ctx, tenantID, userID, id, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "category.update", "category", id)
	return c, nil
}

func (s *Service) DeleteCategory(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	if err := s.repo.DeleteCategory(ctx, tenantID, userID, id); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "category.delete", "category", id)
	return nil
}

func (s *Service) CreateItem(ctx context.Context, tenantID, userID uuid.UUID, in CreateItemInput) (*Item, error) {
	in.Name = strings.TrimSpace(in.Name)
	if in.Name == "" {
		return nil, errors.New("name required")
	}
	if in.CategoryID == uuid.Nil {
		return nil, errors.New("category_id required")
	}
	if in.Price < 0 {
		return nil, errors.New("price must be non-negative")
	}
	it, err := s.repo.CreateItem(ctx, tenantID, userID, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "item.create", "item", it.ID)
	return it, nil
}

func (s *Service) ListItems(ctx context.Context, tenantID uuid.UUID, categoryID *uuid.UUID, availableOnly bool) ([]Item, error) {
	return s.repo.ListItems(ctx, tenantID, categoryID, availableOnly)
}

func (s *Service) GetItem(ctx context.Context, tenantID, id uuid.UUID) (*Item, error) {
	return s.repo.GetItem(ctx, tenantID, id)
}

func (s *Service) GetItemWithModifiers(ctx context.Context, tenantID, id uuid.UUID) (*ItemWithModifiers, error) {
	return s.repo.GetItemWithModifiers(ctx, tenantID, id)
}

func (s *Service) UpdateItem(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateItemInput) (*Item, error) {
	if in.Price != nil && *in.Price < 0 {
		return nil, errors.New("price must be non-negative")
	}
	it, err := s.repo.UpdateItem(ctx, tenantID, userID, id, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "item.update", "item", id)
	return it, nil
}

func (s *Service) DeleteItem(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	if err := s.repo.DeleteItem(ctx, tenantID, userID, id); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "item.delete", "item", id)
	return nil
}

func (s *Service) CreateModifierGroup(ctx context.Context, tenantID, userID uuid.UUID, in CreateModifierGroupInput) (*ModifierGroup, error) {
	in.Name = strings.TrimSpace(in.Name)
	if in.Name == "" {
		return nil, errors.New("name required")
	}
	if in.ItemID == uuid.Nil {
		return nil, errors.New("item_id required")
	}
	if in.MaxSelect < in.MinSelect {
		return nil, errors.New("max_select must be >= min_select")
	}
	g, err := s.repo.CreateModifierGroup(ctx, tenantID, userID, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "modifier_group.create", "modifier_group", g.ID)
	return g, nil
}

func (s *Service) ListModifierGroups(ctx context.Context, tenantID, itemID uuid.UUID) ([]ModifierGroup, error) {
	return s.repo.ListModifierGroups(ctx, tenantID, itemID)
}

func (s *Service) CreateModifier(ctx context.Context, tenantID, userID uuid.UUID, in CreateModifierInput) (*Modifier, error) {
	in.Name = strings.TrimSpace(in.Name)
	if in.Name == "" {
		return nil, errors.New("name required")
	}
	if in.GroupID == uuid.Nil {
		return nil, errors.New("group_id required")
	}
	m, err := s.repo.CreateModifier(ctx, tenantID, userID, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "modifier.create", "modifier", m.ID)
	return m, nil
}

func (s *Service) DeleteModifierGroup(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	if err := s.repo.DeleteModifierGroup(ctx, tenantID, userID, id); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "modifier_group.delete", "modifier_group", id)
	return nil
}

func (s *Service) DeleteModifier(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	if err := s.repo.DeleteModifier(ctx, tenantID, userID, id); err != nil {
		return err
	}
	s.logAudit(ctx, tenantID, userID, "modifier.delete", "modifier", id)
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


package audit

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

type Entry struct {
	ActorType    string
	ActorID      *uuid.UUID
	Action       string
	ResourceType string
	ResourceID   *uuid.UUID
	Before       []byte
	After        []byte
	IP           string
	UserAgent    string
}

type Service struct {
	pg *database.Postgres
}

func NewService(pg *database.Postgres) *Service {
	return &Service{pg: pg}
}

func (s *Service) Log(ctx context.Context, tenantID uuid.UUID, e Entry) error {
	session := database.TenantSession{
		TenantID: tenantID.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
		Bypass:   true,
	}

	return s.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO audit_logs
				(tenant_id, actor_type, actor_id, action, resource_type, resource_id, before, after, ip, user_agent)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NULLIF($9, '')::inet, NULLIF($10, ''))
		`
		_, err := tx.Exec(ctx, q,
			tenantID, e.ActorType, e.ActorID, e.Action,
			nullIfEmpty(e.ResourceType), e.ResourceID,
			e.Before, e.After, e.IP, e.UserAgent,
		)
		if err != nil {
			return fmt.Errorf("insert audit log: %w", err)
		}
		return nil
	})
}

func (s *Service) List(ctx context.Context, tenantID uuid.UUID, limit int) ([]map[string]any, error) {
	if limit <= 0 || limit > 500 {
		limit = 100
	}
	session := database.TenantSession{
		TenantID: tenantID.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
	}

	out := make([]map[string]any, 0, limit)
	err := s.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, actor_type, actor_id, action, resource_type, resource_id, created_at
			FROM audit_logs
			ORDER BY created_at DESC
			LIMIT $1
		`, limit)
		if err != nil {
			return err
		}
		defer rows.Close()

		for rows.Next() {
			var (
				id           uuid.UUID
				actorType    string
				actorID      *uuid.UUID
				action       string
				resourceType *string
				resourceID   *uuid.UUID
				createdAt    any
			)
			if err := rows.Scan(&id, &actorType, &actorID, &action, &resourceType, &resourceID, &createdAt); err != nil {
				return err
			}
			out = append(out, map[string]any{
				"id":            id,
				"actor_type":    actorType,
				"actor_id":      actorID,
				"action":        action,
				"resource_type": resourceType,
				"resource_id":   resourceID,
				"created_at":    createdAt,
			})
		}
		return rows.Err()
	})

	return out, err
}

func nullIfEmpty(s string) any {
	if s == "" {
		return nil
	}
	return s
}

var ErrTenantRequired = errors.New("tenant id required")

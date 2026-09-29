
package waiter

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

var (
	ErrCallNotFound  = errors.New("call not found")
	ErrInvalidStatus = errors.New("invalid status")
	ErrCallNotActive = errors.New("call is not active")
)

type Repository struct {
	pg *database.Postgres
}

func NewRepository(pg *database.Postgres) *Repository {
	return &Repository{pg: pg}
}

func (r *Repository) tx(ctx context.Context, tenantID, userID uuid.UUID, bypass bool, fn func(pgx.Tx) error) error {
	s := database.TenantSession{
		TenantID: tenantID.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
		Bypass:   bypass,
	}
	if userID != uuid.Nil {
		s.UserID = userID.String()
		s.Role = "user"
	}
	return r.pg.WithTenant(ctx, s, fn)
}

func (r *Repository) Create(ctx context.Context, tenantID uuid.UUID, c *Call) error {
	return r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO waiter_calls (tenant_id, branch_id, table_id, session_id, table_number, reason, note, priority)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
			RETURNING id, created_at, updated_at
		`
		return tx.QueryRow(ctx, q,
			c.TenantID, c.BranchID, c.TableID, c.SessionID,
			c.TableNumber, c.Reason, c.Note, c.Priority,
		).Scan(&c.ID, &c.CreatedAt, &c.UpdatedAt)
	})
}

func (r *Repository) Get(ctx context.Context, tenantID, id uuid.UUID) (*Call, error) {
	var c Call
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, branch_id, table_id, session_id, table_number,
				reason, COALESCE(note,''), status, priority, created_at,
				acknowledged_at, acknowledged_by, resolved_at, resolved_by, updated_at
			FROM waiter_calls WHERE id = $1
		`
		return tx.QueryRow(ctx, q, id).Scan(
			&c.ID, &c.TenantID, &c.BranchID, &c.TableID, &c.SessionID,
			&c.TableNumber, &c.Reason, &c.Note, &c.Status, &c.Priority,
			&c.CreatedAt, &c.AcknowledgedAt, &c.AcknowledgedBy,
			&c.ResolvedAt, &c.ResolvedBy, &c.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrCallNotFound
		}
		return nil, err
	}
	return &c, nil
}

func (r *Repository) ListActive(ctx context.Context, tenantID uuid.UUID, branchID *uuid.UUID) ([]Call, error) {
	out := make([]Call, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		q := `
			SELECT id, tenant_id, branch_id, table_id, session_id, table_number,
				reason, COALESCE(note,''), status, priority, created_at,
				acknowledged_at, acknowledged_by, resolved_at, resolved_by, updated_at
			FROM waiter_calls
			WHERE tenant_id = $1 AND status IN ('pending', 'acknowledged')
		`
		args := []any{tenantID}
		if branchID != nil {
			q += " AND branch_id = $2"
			args = append(args, *branchID)
		}
		q += " ORDER BY priority DESC, created_at ASC"

		rows, err := tx.Query(ctx, q, args...)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var c Call
			if err := rows.Scan(
				&c.ID, &c.TenantID, &c.BranchID, &c.TableID, &c.SessionID,
				&c.TableNumber, &c.Reason, &c.Note, &c.Status, &c.Priority,
				&c.CreatedAt, &c.AcknowledgedAt, &c.AcknowledgedBy,
				&c.ResolvedAt, &c.ResolvedBy, &c.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, c)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) ListByStatus(ctx context.Context, tenantID uuid.UUID, status string, limit int) ([]Call, error) {
	if limit <= 0 || limit > 500 {
		limit = 100
	}
	out := make([]Call, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, branch_id, table_id, session_id, table_number,
				reason, COALESCE(note,''), status, priority, created_at,
				acknowledged_at, acknowledged_by, resolved_at, resolved_by, updated_at
			FROM waiter_calls
			WHERE tenant_id = $1 AND status = $2
			ORDER BY created_at DESC
			LIMIT $3
		`
		rows, err := tx.Query(ctx, q, tenantID, status, limit)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var c Call
			if err := rows.Scan(
				&c.ID, &c.TenantID, &c.BranchID, &c.TableID, &c.SessionID,
				&c.TableNumber, &c.Reason, &c.Note, &c.Status, &c.Priority,
				&c.CreatedAt, &c.AcknowledgedAt, &c.AcknowledgedBy,
				&c.ResolvedAt, &c.ResolvedBy, &c.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, c)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) Acknowledge(ctx context.Context, tenantID, userID, id uuid.UUID) (*Call, error) {
	var c Call
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE waiter_calls SET
				status = 'acknowledged',
				acknowledged_at = now(),
				acknowledged_by = $2,
				updated_at = now()
			WHERE id = $1 AND status = 'pending'
			RETURNING id, tenant_id, branch_id, table_id, session_id, table_number,
				reason, COALESCE(note,''), status, priority, created_at,
				acknowledged_at, acknowledged_by, resolved_at, resolved_by, updated_at
		`
		err := tx.QueryRow(ctx, q, id, userID).Scan(
			&c.ID, &c.TenantID, &c.BranchID, &c.TableID, &c.SessionID,
			&c.TableNumber, &c.Reason, &c.Note, &c.Status, &c.Priority,
			&c.CreatedAt, &c.AcknowledgedAt, &c.AcknowledgedBy,
			&c.ResolvedAt, &c.ResolvedBy, &c.UpdatedAt,
		)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrCallNotActive
		}
		return err
	})
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *Repository) Resolve(ctx context.Context, tenantID, userID, id uuid.UUID) (*Call, error) {
	var c Call
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE waiter_calls SET
				status = 'resolved',
				resolved_at = now(),
				resolved_by = $2,
				updated_at = now()
			WHERE id = $1 AND status IN ('pending', 'acknowledged')
			RETURNING id, tenant_id, branch_id, table_id, session_id, table_number,
				reason, COALESCE(note,''), status, priority, created_at,
				acknowledged_at, acknowledged_by, resolved_at, resolved_by, updated_at
		`
		err := tx.QueryRow(ctx, q, id, userID).Scan(
			&c.ID, &c.TenantID, &c.BranchID, &c.TableID, &c.SessionID,
			&c.TableNumber, &c.Reason, &c.Note, &c.Status, &c.Priority,
			&c.CreatedAt, &c.AcknowledgedAt, &c.AcknowledgedBy,
			&c.ResolvedAt, &c.ResolvedBy, &c.UpdatedAt,
		)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrCallNotActive
		}
		return err
	})
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *Repository) Cancel(ctx context.Context, tenantID, id uuid.UUID) error {
	return r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `UPDATE waiter_calls SET status = 'cancelled', updated_at = now() WHERE id = $1 AND status = 'pending'`
		tag, err := tx.Exec(ctx, q, id)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrCallNotActive
		}
		return nil
	})
}

func (r *Repository) Stats(ctx context.Context, tenantID uuid.UUID) (*CallStats, error) {
	var s CallStats
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q1 = `SELECT COUNT(*) FROM waiter_calls WHERE tenant_id = $1 AND status = 'pending'`
		if err := tx.QueryRow(ctx, q1, tenantID).Scan(&s.Pending); err != nil {
			return err
		}
		const q2 = `SELECT COUNT(*) FROM waiter_calls WHERE tenant_id = $1 AND status = 'acknowledged'`
		if err := tx.QueryRow(ctx, q2, tenantID).Scan(&s.Acknowledged); err != nil {
			return err
		}
		const q3 = `
			SELECT COUNT(*) FROM waiter_calls
			WHERE tenant_id = $1 AND status = 'resolved' AND resolved_at >= $2
		`
		today := time.Now().Truncate(24 * time.Hour)
		if err := tx.QueryRow(ctx, q3, tenantID, today).Scan(&s.ResolvedToday); err != nil {
			return err
		}
		return nil
	})
	if err != nil {
		return nil, fmt.Errorf("stats: %w", err)
	}
	return &s, nil
}


package table

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

var (
	ErrTableNotFound       = errors.New("table not found")
	ErrSessionNotFound     = errors.New("session not found")
	ErrSessionAlreadyOpen  = errors.New("table session already open")
	ErrSessionNotOpen      = errors.New("session not open")
	ErrTableNumberTaken    = errors.New("table number already exists in this branch")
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

func (r *Repository) Create(ctx context.Context, tenantID, userID uuid.UUID, in CreateTableInput) (*Table, error) {
	t := &Table{
		TenantID: tenantID,
		BranchID: in.BranchID,
		Number:   in.Number,
		Capacity: in.Capacity,
		Location: in.Location,
		QRToken:  uuid.NewString(),
		Active:   true,
	}
	if t.Capacity <= 0 {
		t.Capacity = 4
	}

	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO tables (tenant_id, branch_id, number, capacity, qr_token, location)
			VALUES ($1, $2, $3, $4, $5, $6)
			RETURNING id, active, created_at, updated_at
		`
		err := tx.QueryRow(ctx, q,
			t.TenantID, t.BranchID, t.Number, t.Capacity, t.QRToken, t.Location,
		).Scan(&t.ID, &t.Active, &t.CreatedAt, &t.UpdatedAt)
		if err != nil {
			return err
		}
		return nil
	})
	if err != nil {
		return nil, fmt.Errorf("create table: %w", err)
	}
	return t, nil
}

func (r *Repository) Get(ctx context.Context, tenantID, id uuid.UUID) (*Table, error) {
	var t Table
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, branch_id, number, capacity, qr_token, COALESCE(location,''), active, created_at, updated_at
			FROM tables WHERE id = $1
		`
		return tx.QueryRow(ctx, q, id).Scan(
			&t.ID, &t.TenantID, &t.BranchID, &t.Number, &t.Capacity,
			&t.QRToken, &t.Location, &t.Active, &t.CreatedAt, &t.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTableNotFound
		}
		return nil, err
	}
	return &t, nil
}

func (r *Repository) GetByQRToken(ctx context.Context, token string) (*Table, error) {
	var t Table
	s := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
	err := r.pg.WithTenant(ctx, s, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, branch_id, number, capacity, qr_token, COALESCE(location,''), active, created_at, updated_at
			FROM tables WHERE qr_token = $1 AND active = true
		`
		return tx.QueryRow(ctx, q, token).Scan(
			&t.ID, &t.TenantID, &t.BranchID, &t.Number, &t.Capacity,
			&t.QRToken, &t.Location, &t.Active, &t.CreatedAt, &t.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTableNotFound
		}
		return nil, err
	}
	return &t, nil
}

func (r *Repository) List(ctx context.Context, tenantID uuid.UUID, branchID *uuid.UUID) ([]Table, error) {
	out := make([]Table, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		query := `
			SELECT id, tenant_id, branch_id, number, capacity, qr_token, COALESCE(location,''), active, created_at, updated_at
			FROM tables WHERE tenant_id = $1
		`
		args := []any{tenantID}
		if branchID != nil {
			query += " AND branch_id = $2"
			args = append(args, *branchID)
		}
		query += " ORDER BY number ASC"

		rows, err := tx.Query(ctx, query, args...)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var t Table
			if err := rows.Scan(
				&t.ID, &t.TenantID, &t.BranchID, &t.Number, &t.Capacity,
				&t.QRToken, &t.Location, &t.Active, &t.CreatedAt, &t.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, t)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) Update(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateTableInput) (*Table, error) {
	var t Table
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE tables SET
				number = COALESCE($2, number),
				capacity = COALESCE($3, capacity),
				location = COALESCE($4, location),
				active = COALESCE($5, active),
				updated_at = now()
			WHERE id = $1
			RETURNING id, tenant_id, branch_id, number, capacity, qr_token, COALESCE(location,''), active, created_at, updated_at
		`
		return tx.QueryRow(ctx, q, id, in.Number, in.Capacity, in.Location, in.Active).Scan(
			&t.ID, &t.TenantID, &t.BranchID, &t.Number, &t.Capacity,
			&t.QRToken, &t.Location, &t.Active, &t.CreatedAt, &t.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTableNotFound
		}
		return nil, err
	}
	return &t, nil
}

func (r *Repository) Delete(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `DELETE FROM tables WHERE id = $1`, id)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrTableNotFound
		}
		return nil
	})
}

func (r *Repository) GetOrCreateOpenSession(ctx context.Context, tenantID, tableID uuid.UUID) (*Session, error) {
	var s Session
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, table_id, status, opened_at, closed_at, created_at, updated_at
			FROM table_sessions WHERE table_id = $1 AND status = 'open'
			LIMIT 1
		`
		err := tx.QueryRow(ctx, q, tableID).Scan(
			&s.ID, &s.TenantID, &s.TableID, &s.Status,
			&s.OpenedAt, &s.ClosedAt, &s.CreatedAt, &s.UpdatedAt,
		)
		if err == nil {
			return nil
		}
		if !errors.Is(err, pgx.ErrNoRows) {
			return err
		}

		const iq = `
			INSERT INTO table_sessions (tenant_id, table_id, status)
			VALUES ($1, $2, 'open')
			RETURNING id, tenant_id, table_id, status, opened_at, closed_at, created_at, updated_at
		`
		return tx.QueryRow(ctx, iq, tenantID, tableID).Scan(
			&s.ID, &s.TenantID, &s.TableID, &s.Status,
			&s.OpenedAt, &s.ClosedAt, &s.CreatedAt, &s.UpdatedAt,
		)
	})
	if err != nil {
		return nil, fmt.Errorf("get or create session: %w", err)
	}
	return &s, nil
}

func (r *Repository) GetOpenSessionByTable(ctx context.Context, tenantID, tableID uuid.UUID) (*Session, error) {
	var s Session
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, table_id, status, opened_at, closed_at, created_at, updated_at
			FROM table_sessions WHERE table_id = $1 AND status = 'open'
			LIMIT 1
		`
		return tx.QueryRow(ctx, q, tableID).Scan(
			&s.ID, &s.TenantID, &s.TableID, &s.Status,
			&s.OpenedAt, &s.ClosedAt, &s.CreatedAt, &s.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrSessionNotFound
		}
		return nil, err
	}
	return &s, nil
}

func (r *Repository) GetSession(ctx context.Context, tenantID, id uuid.UUID) (*Session, error) {
	var s Session
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, table_id, status, opened_at, closed_at, created_at, updated_at
			FROM table_sessions WHERE id = $1
		`
		return tx.QueryRow(ctx, q, id).Scan(
			&s.ID, &s.TenantID, &s.TableID, &s.Status,
			&s.OpenedAt, &s.ClosedAt, &s.CreatedAt, &s.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrSessionNotFound
		}
		return nil, err
	}
	return &s, nil
}

func (r *Repository) CloseSession(ctx context.Context, tenantID, userID, sessionID uuid.UUID) (*Session, error) {
	var s Session
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE table_sessions SET
				status = 'closed',
				closed_at = now(),
				updated_at = now()
			WHERE id = $1 AND status = 'open'
			RETURNING id, tenant_id, table_id, status, opened_at, closed_at, created_at, updated_at
		`
		err := tx.QueryRow(ctx, q, sessionID).Scan(
			&s.ID, &s.TenantID, &s.TableID, &s.Status,
			&s.OpenedAt, &s.ClosedAt, &s.CreatedAt, &s.UpdatedAt,
		)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrSessionNotOpen
		}
		return err
	})
	if err != nil {
		return nil, err
	}
	return &s, nil
}

func (r *Repository) ListOpenSessions(ctx context.Context, tenantID uuid.UUID) ([]Session, error) {
	out := make([]Session, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, tenant_id, table_id, status, opened_at, closed_at, created_at, updated_at
			FROM table_sessions WHERE tenant_id = $1 AND status = 'open'
			ORDER BY opened_at DESC
		`, tenantID)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var s Session
			if err := rows.Scan(
				&s.ID, &s.TenantID, &s.TableID, &s.Status,
				&s.OpenedAt, &s.ClosedAt, &s.CreatedAt, &s.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, s)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) ScanByQRToken(ctx context.Context, token string) (*ScanResult, error) {
	var out ScanResult
	s := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
	err := r.pg.WithTenant(ctx, s, func(tx pgx.Tx) error {
		const q = `
			SELECT t.tenant_id, tn.slug, t.id, t.number, t.qr_token
			FROM tables t
			JOIN tenants tn ON tn.id = t.tenant_id
			WHERE t.qr_token = $1 AND t.active = true
			  AND tn.status = 'active'
		`
		return tx.QueryRow(ctx, q, token).Scan(
			&out.TenantID, &out.TenantSlug, &out.TableID, &out.TableNo, &out.QrToken,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTableNotFound
		}
		return nil, err
	}
	return &out, nil
}

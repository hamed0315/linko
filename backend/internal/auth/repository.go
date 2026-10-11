
package auth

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
	ErrUserNotFound      = errors.New("user not found")
	ErrSessionNotFound   = errors.New("session not found")
	ErrDuplicateEmail    = errors.New("duplicate email")
)

type Repository struct {
	pg *database.Postgres
}

func NewRepository(pg *database.Postgres) *Repository {
	return &Repository{pg: pg}
}

func (r *Repository) CreateUser(ctx context.Context, u *User) error {
	// کاربر بدون tenant — با bypass=true چون RLS tenant_id اجباری می‌کنه
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
	return r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO users (tenant_id, branch_id, email, password_hash, name, role, status, is_super_admin)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
			RETURNING id, created_at, updated_at
		`
		err := tx.QueryRow(ctx, q,
			u.TenantID, u.BranchID, u.Email, u.PasswordHash,
			u.Name, u.Role, u.Status, u.IsSuperAdmin,
		).Scan(&u.ID, &u.CreatedAt, &u.UpdatedAt)
		if err != nil {
			return fmt.Errorf("create user: %w", err)
		}
		return nil
	})
}

func (r *Repository) CreateUserWithTenant(ctx context.Context, tenantID uuid.UUID, u *User) error {
	session := database.TenantSession{
		TenantID: tenantID.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
		Bypass:   true,
	}
	return r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO users (tenant_id, branch_id, email, password_hash, name, role, status, is_super_admin)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
			RETURNING id, created_at, updated_at
		`
		err := tx.QueryRow(ctx, q,
			u.TenantID, u.BranchID, u.Email, u.PasswordHash,
			u.Name, u.Role, u.Status, u.IsSuperAdmin,
		).Scan(&u.ID, &u.CreatedAt, &u.UpdatedAt)
		if err != nil {
			return fmt.Errorf("create user: %w", err)
		}
		return nil
	})
}

func (r *Repository) FindUserByEmail(ctx context.Context, tenantID *uuid.UUID, email string) (*User, error) {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
	if tenantID != nil {
		session.TenantID = tenantID.String()
	}

	var u User
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		var q string
		var args []any
		if tenantID != nil {
			q = `SELECT id, tenant_id, branch_id, email, password_hash, name, role, status, is_super_admin, last_login_at, created_at, updated_at FROM users WHERE tenant_id = $1 AND email = $2`
			args = []any{*tenantID, email}
		} else {
			q = `SELECT id, tenant_id, branch_id, email, password_hash, name, role, status, is_super_admin, last_login_at, created_at, updated_at FROM users WHERE tenant_id IS NULL AND email = $1`
			args = []any{email}
		}
		return tx.QueryRow(ctx, q, args...).Scan(
			&u.ID, &u.TenantID, &u.BranchID, &u.Email, &u.PasswordHash,
			&u.Name, &u.Role, &u.Status, &u.IsSuperAdmin,
			&u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrUserNotFound
		}
		return nil, fmt.Errorf("find user: %w", err)
	}
	return &u, nil
}


func (r *Repository) FindUserByEmailAnyTenant(ctx context.Context, email string) (*User, error) {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}

	var u User
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, branch_id, email, password_hash, name, role, status, is_super_admin, last_login_at, created_at, updated_at
			FROM users WHERE email = $1
			ORDER BY is_super_admin DESC, created_at ASC
			LIMIT 1
		`
		return tx.QueryRow(ctx, q, email).Scan(
			&u.ID, &u.TenantID, &u.BranchID, &u.Email, &u.PasswordHash,
			&u.Name, &u.Role, &u.Status, &u.IsSuperAdmin,
			&u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrUserNotFound
		}
		return nil, fmt.Errorf("find user any tenant: %w", err)
	}
	return &u, nil
}

func (r *Repository) FindUserByID(ctx context.Context, tenantID *uuid.UUID, id uuid.UUID) (*User, error) {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
	if tenantID != nil {
		session.TenantID = tenantID.String()
	}

	var u User
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `SELECT id, tenant_id, branch_id, email, password_hash, name, role, status, is_super_admin, last_login_at, created_at, updated_at FROM users WHERE id = $1`
		return tx.QueryRow(ctx, q, id).Scan(
			&u.ID, &u.TenantID, &u.BranchID, &u.Email, &u.PasswordHash,
			&u.Name, &u.Role, &u.Status, &u.IsSuperAdmin,
			&u.LastLoginAt, &u.CreatedAt, &u.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrUserNotFound
		}
		return nil, fmt.Errorf("find user: %w", err)
	}
	return &u, nil
}

func (r *Repository) UpdateLastLogin(ctx context.Context, tenantID *uuid.UUID, userID uuid.UUID) error {
	session := database.TenantSession{
		UserID: userID.String(),
		Role:   "system",
		Bypass: true,
	}
	if tenantID != nil {
		session.TenantID = tenantID.String()
	}
	return r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `UPDATE users SET last_login_at = now() WHERE id = $1`, userID)
		return err
	})
}

func (r *Repository) CreateSession(ctx context.Context, s *Session) error {
	session := database.TenantSession{
		UserID: s.UserID.String(),
		Role:   "system",
		Bypass: true,
	}
	if s.TenantID != nil {
		session.TenantID = s.TenantID.String()
	}
	return r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO sessions (user_id, tenant_id, refresh_token_hash, user_agent, ip, expires_at)
			VALUES ($1, $2, $3, $4, $5, $6)
			RETURNING id, created_at
		`
		err := tx.QueryRow(ctx, q,
			s.UserID, s.TenantID, s.RefreshTokenHash,
			s.UserAgent, s.IP, s.ExpiresAt,
		).Scan(&s.ID, &s.CreatedAt)
		if err != nil {
			return fmt.Errorf("create session: %w", err)
		}
		return nil
	})
}

func (r *Repository) FindSessionByHash(ctx context.Context, hash string) (*Session, error) {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
	var s Session
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `SELECT id, user_id, tenant_id, refresh_token_hash, COALESCE(user_agent,''), COALESCE(host(ip),''), expires_at, revoked_at, created_at FROM sessions WHERE refresh_token_hash = $1`
		return tx.QueryRow(ctx, q, hash).Scan(
			&s.ID, &s.UserID, &s.TenantID, &s.RefreshTokenHash,
			&s.UserAgent, &s.IP, &s.ExpiresAt, &s.RevokedAt, &s.CreatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrSessionNotFound
		}
		return nil, fmt.Errorf("find session: %w", err)
	}
	return &s, nil
}

func (r *Repository) RevokeSession(ctx context.Context, id uuid.UUID) error {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
	return r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `UPDATE sessions SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL`, id)
		return err
	})
}

func (r *Repository) RevokeAllUserSessions(ctx context.Context, userID uuid.UUID) error {
	session := database.TenantSession{
		UserID: userID.String(),
		Role:   "system",
		Bypass: true,
	}
	return r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL`, userID)
		return err
	})
}

func (r *Repository) PurgeExpiredSessions(ctx context.Context) (int64, error) {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
	var n int64
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `DELETE FROM sessions WHERE expires_at < $1 OR revoked_at IS NOT NULL`, time.Now())
		if err != nil {
			return err
		}
		n = tag.RowsAffected()
		return nil
	})
	return n, err
}


func (r *Repository) UpdatePassword(ctx context.Context, tenantID *uuid.UUID, userID uuid.UUID, hash string) error {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
	if tenantID != nil {
		session.TenantID = tenantID.String()
	}
	return r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1`, userID, hash)
		return err
	})
}

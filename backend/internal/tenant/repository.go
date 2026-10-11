
package tenant

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

var (
	ErrTenantNotFound = errors.New("tenant not found")
	ErrSlugTaken      = errors.New("slug already taken")
	ErrBranchNotFound = errors.New("branch not found")
)

type Repository struct {
	pg *database.Postgres
}

func NewRepository(pg *database.Postgres) *Repository {
	return &Repository{pg: pg}
}

func (r *Repository) CreateTenant(ctx context.Context, t *Tenant, branchName string) error {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}

	return r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO tenants (name, slug, type, plan, status, owner_email)
			VALUES ($1, $2, $3, $4, $5, $6)
			RETURNING id, created_at, updated_at
		`
		if err := tx.QueryRow(ctx, q,
			t.Name, t.Slug, t.Type, t.Plan, t.Status, t.OwnerEmail,
		).Scan(&t.ID, &t.CreatedAt, &t.UpdatedAt); err != nil {
			if isUniqueViolation(err) {
				return ErrSlugTaken
			}
			return fmt.Errorf("create tenant: %w", err)
		}

		if branchName == "" {
			branchName = "Main"
		}

		const bq = `
			INSERT INTO branches (tenant_id, name, is_default)
			VALUES ($1, $2, true)
			RETURNING id
		`
		var branchID uuid.UUID
		if err := tx.QueryRow(ctx, bq, t.ID, branchName).Scan(&branchID); err != nil {
			return fmt.Errorf("create default branch: %w", err)
		}

		return nil
	})
}

func (r *Repository) GetByID(ctx context.Context, id uuid.UUID) (*Tenant, error) {
	session := database.TenantSession{
		TenantID: id.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
	}

	var t Tenant
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			SELECT id, name, slug, type, plan, status, owner_email, created_at, updated_at
			FROM tenants WHERE id = $1
		`
		return tx.QueryRow(ctx, q, id).Scan(
			&t.ID, &t.Name, &t.Slug, &t.Type, &t.Plan,
			&t.Status, &t.OwnerEmail, &t.CreatedAt, &t.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTenantNotFound
		}
		return nil, fmt.Errorf("get tenant: %w", err)
	}
	return &t, nil
}

func (r *Repository) GetBySlug(ctx context.Context, slug string) (*Tenant, error) {
	session := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}

	var t Tenant
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			SELECT id, name, slug, type, plan, status, owner_email, created_at, updated_at
			FROM tenants WHERE slug = $1
		`
		return tx.QueryRow(ctx, q, slug).Scan(
			&t.ID, &t.Name, &t.Slug, &t.Type, &t.Plan,
			&t.Status, &t.OwnerEmail, &t.CreatedAt, &t.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTenantNotFound
		}
		return nil, fmt.Errorf("get tenant by slug: %w", err)
	}
	return &t, nil
}

func (r *Repository) UpdateTenant(ctx context.Context, id uuid.UUID, in UpdateTenantInput) (*Tenant, error) {
	session := database.TenantSession{
		TenantID: id.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
		Bypass:   true,
	}

	var t Tenant
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			UPDATE tenants SET
				name            = COALESCE($2,  name),
				name_en         = COALESCE($3,  name_en),
				slug            = COALESCE($4,  slug),
				tagline         = COALESCE($5,  tagline),
				plan            = COALESCE($6,  plan),
				status          = COALESCE($7,  status),
				accent_color    = COALESCE($8,  accent_color),
				font_family     = COALESCE($9,  font_family),
				logo_url        = COALESCE($10, logo_url),
				name_style      = COALESCE($11, name_style),
				phone_public    = COALESCE($12, phone_public),
				address_public  = COALESCE($13, address_public),
				latitude        = COALESCE($14, latitude),
				longitude       = COALESCE($15, longitude),
				instagram_url   = COALESCE($16, instagram_url),
				telegram_url    = COALESCE($17, telegram_url),
				whatsapp_url    = COALESCE($18, whatsapp_url),
				bale_url        = COALESCE($19, bale_url),
				x_url           = COALESCE($20, x_url),
				updated_at = now()
			WHERE id = $1 AND deleted_at IS NULL
			RETURNING id, name, slug, type, plan, status, owner_email, created_at, updated_at
		`
		return tx.QueryRow(ctx, q, id,
			in.Name, in.NameEn, in.Slug, in.Tagline,
			in.Plan, in.Status,
			in.AccentColor, in.FontFamily, in.LogoUrl, in.NameStyle,
			in.PhonePublic, in.AddressPublic, in.Latitude, in.Longitude,
			in.InstagramUrl, in.TelegramUrl, in.WhatsappUrl, in.BaleUrl, in.XUrl,
		).Scan(
			&t.ID, &t.Name, &t.Slug, &t.Type, &t.Plan,
			&t.Status, &t.OwnerEmail, &t.CreatedAt, &t.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTenantNotFound
		}
		return nil, fmt.Errorf("update tenant: %w", err)
	}
	return &t, nil
}

func (r *Repository) ListBranches(ctx context.Context, tenantID uuid.UUID) ([]Branch, error) {
	session := database.TenantSession{
		TenantID: tenantID.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
	}

	out := make([]Branch, 0)
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, tenant_id, name, COALESCE(address,''), COALESCE(phone,''), timezone, is_default, created_at, updated_at
			FROM branches WHERE tenant_id = $1 ORDER BY created_at ASC
		`, tenantID)
		if err != nil {
			return err
		}
		defer rows.Close()

		for rows.Next() {
			var b Branch
			if err := rows.Scan(
				&b.ID, &b.TenantID, &b.Name, &b.Address, &b.Phone,
				&b.Timezone, &b.IsDefault, &b.CreatedAt, &b.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, b)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) CreateBranch(ctx context.Context, tenantID uuid.UUID, in CreateBranchInput) (*Branch, error) {
	session := database.TenantSession{
		TenantID: tenantID.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
		Bypass:   true,
	}

	var b Branch
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO branches (tenant_id, name, address, phone, is_default)
			VALUES ($1, $2, $3, $4, $5)
			RETURNING id, tenant_id, name, COALESCE(address,''), COALESCE(phone,''), timezone, is_default, created_at, updated_at
		`
		return tx.QueryRow(ctx, q,
			tenantID, in.Name, in.Address, in.Phone, in.IsDefault,
		).Scan(
			&b.ID, &b.TenantID, &b.Name, &b.Address, &b.Phone,
			&b.Timezone, &b.IsDefault, &b.CreatedAt, &b.UpdatedAt,
		)
	})
	if err != nil {
		return nil, fmt.Errorf("create branch: %w", err)
	}
	return &b, nil
}


func (r *Repository) UpdateBranch(ctx context.Context, tenantID, branchID uuid.UUID, in CreateBranchInput) (*Branch, error) {
	session := database.TenantSession{
		TenantID: tenantID.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
		Bypass:   true,
	}

	var b Branch
	err := r.pg.WithTenant(ctx, session, func(tx pgx.Tx) error {
		const q = `
			UPDATE branches SET
				name = COALESCE(NULLIF($2, ''), name),
				address = COALESCE(NULLIF($3, ''), address),
				phone = COALESCE(NULLIF($4, ''), phone),
				updated_at = now()
			WHERE id = $1 AND tenant_id = $5
			RETURNING id, tenant_id, name, COALESCE(address,''), COALESCE(phone,''), timezone, is_default, created_at, updated_at
		`
		return tx.QueryRow(ctx, q, branchID, in.Name, in.Address, in.Phone, tenantID).Scan(
			&b.ID, &b.TenantID, &b.Name, &b.Address, &b.Phone,
			&b.Timezone, &b.IsDefault, &b.CreatedAt, &b.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBranchNotFound
		}
		return nil, fmt.Errorf("update branch: %w", err)
	}
	return &b, nil
}

func isUniqueViolation(err error) bool {
	if err == nil {
		return false
	}
	return contains(err.Error(), "23505") || contains(err.Error(), "duplicate key")
}

func contains(s, sub string) bool {
	return len(s) >= len(sub) && (indexOf(s, sub) >= 0)
}

func indexOf(s, sub string) int {
	for i := 0; i+len(sub) <= len(s); i++ {
		if s[i:i+len(sub)] == sub {
			return i
		}
	}
	return -1
}

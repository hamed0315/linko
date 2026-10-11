
package business

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

var (
	ErrTypeNotFound     = errors.New("business type not found")
	ErrBusinessNotFound = errors.New("business not found")
	ErrSlugTaken        = errors.New("slug already taken")
	ErrNotOwner         = errors.New("not owner of this business")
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

func (r *Repository) ListTypes(ctx context.Context, onlyEnabled bool) ([]BusinessType, error) {
	out := make([]BusinessType, 0)
	err := r.tx(ctx, uuid.Nil, uuid.Nil, true, func(tx pgx.Tx) error {
		q := `SELECT id, slug, name, icon, COALESCE(description,''), enabled, sort_order FROM business_types`
		if onlyEnabled {
			q += " WHERE enabled = true"
		}
		q += " ORDER BY sort_order ASC"

		rows, err := tx.Query(ctx, q)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var t BusinessType
			if err := rows.Scan(&t.ID, &t.Slug, &t.Name, &t.Icon, &t.Description, &t.Enabled, &t.SortOrder); err != nil {
				return err
			}
			out = append(out, t)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) CreateBusiness(ctx context.Context, ownerUserID, businessTypeID uuid.UUID, name, slug, ownerEmail string) (*Business, error) {
	var b Business
	err := r.tx(ctx, uuid.Nil, ownerUserID, true, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO tenants (owner_user_id, business_type_id, name, slug, owner_email, status, plan, type)
			VALUES ($1, $2, $3, $4, $5, 'pending_payment', 'pro', 'business')
			RETURNING id, name, slug, status, plan, owner_email, created_at, updated_at
		`
		err := tx.QueryRow(ctx, q, ownerUserID, businessTypeID, name, slug, ownerEmail).Scan(
			&b.ID, &b.Name, &b.Slug, &b.Status, &b.Plan, &b.OwnerEmail, &b.CreatedAt, &b.UpdatedAt,
		)
		if err != nil {
			if isUniqueViolation(err) {
				return ErrSlugTaken
			}
			return fmt.Errorf("create business: %w", err)
		}
		b.OwnerUserID = &ownerUserID
		b.BusinessTypeID = businessTypeID

		const bq = `INSERT INTO branches (tenant_id, name, is_default) VALUES ($1, 'شعبه اصلی', true)`
		if _, err := tx.Exec(ctx, bq, b.ID); err != nil {
			return fmt.Errorf("create branch: %w", err)
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &b, nil
}

func (r *Repository) ListByOwner(ctx context.Context, ownerUserID uuid.UUID) ([]Business, error) {
	out := make([]Business, 0)
	err := r.tx(ctx, uuid.Nil, ownerUserID, true, func(tx pgx.Tx) error {
		const q = `
			SELECT t.id, t.owner_user_id, t.business_type_id, 
				bt.slug, bt.name, bt.icon,
				t.name, COALESCE(t.name_en,''), t.slug, COALESCE(t.tagline,''),
				t.status, t.plan, COALESCE(t.owner_email,''),
				COALESCE(t.accent_color,'#E27442'),
				COALESCE(t.font_family,'vazirmatn'),
				COALESCE(t.logo_url,''),
				COALESCE(t.name_style,'wide'),
				COALESCE(t.phone_public,''),
				COALESCE(t.address_public,''),
				t.latitude, t.longitude,
				COALESCE(t.instagram_url,''),
				COALESCE(t.telegram_url,''),
				COALESCE(t.whatsapp_url,''),
				COALESCE(t.bale_url,''),
				COALESCE(t.x_url,''),
				t.created_at, t.updated_at
			FROM tenants t
			JOIN business_types bt ON bt.id = t.business_type_id
			WHERE t.owner_user_id = $1 AND t.deleted_at IS NULL
			ORDER BY t.created_at ASC
		`
		rows, err := tx.Query(ctx, q, ownerUserID)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var b Business
			if err := rows.Scan(
				&b.ID, &b.OwnerUserID, &b.BusinessTypeID,
				&b.TypeSlug, &b.TypeName, &b.TypeIcon,
				&b.Name, &b.NameEn, &b.Slug, &b.Tagline,
				&b.Status, &b.Plan, &b.OwnerEmail,
				&b.AccentColor, &b.FontFamily, &b.LogoUrl, &b.NameStyle,
				&b.PhonePublic, &b.AddressPublic, &b.Latitude, &b.Longitude,
				&b.InstagramUrl, &b.TelegramUrl, &b.WhatsappUrl, &b.BaleUrl, &b.XUrl,
				&b.CreatedAt, &b.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, b)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) GetByID(ctx context.Context, id uuid.UUID) (*Business, error) {
	var b Business
	err := r.tx(ctx, id, uuid.Nil, true, func(tx pgx.Tx) error {
		const q = `
			SELECT t.id, t.owner_user_id, t.business_type_id,
				bt.slug, bt.name, bt.icon,
				t.name, COALESCE(t.name_en,''), t.slug, COALESCE(t.tagline,''),
				t.status, t.plan, COALESCE(t.owner_email,''),
				COALESCE(t.accent_color,'#E27442'),
				COALESCE(t.font_family,'vazirmatn'),
				COALESCE(t.logo_url,''),
				COALESCE(t.name_style,'wide'),
				COALESCE(t.phone_public,''),
				COALESCE(t.address_public,''),
				t.latitude, t.longitude,
				COALESCE(t.instagram_url,''),
				COALESCE(t.telegram_url,''),
				COALESCE(t.whatsapp_url,''),
				COALESCE(t.bale_url,''),
				COALESCE(t.x_url,''),
				t.created_at, t.updated_at
			FROM tenants t
			JOIN business_types bt ON bt.id = t.business_type_id
			WHERE t.id = $1 AND t.deleted_at IS NULL
		`
		return tx.QueryRow(ctx, q, id).Scan(
			&b.ID, &b.OwnerUserID, &b.BusinessTypeID,
			&b.TypeSlug, &b.TypeName, &b.TypeIcon,
			&b.Name, &b.NameEn, &b.Slug, &b.Tagline,
			&b.Status, &b.Plan, &b.OwnerEmail,
			&b.AccentColor, &b.FontFamily, &b.LogoUrl, &b.NameStyle,
			&b.PhonePublic, &b.AddressPublic, &b.Latitude, &b.Longitude,
			&b.InstagramUrl, &b.TelegramUrl, &b.WhatsappUrl, &b.BaleUrl, &b.XUrl,
			&b.CreatedAt, &b.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBusinessNotFound
		}
		return nil, err
	}
	return &b, nil
}

func (r *Repository) DeleteBusiness(ctx context.Context, id, ownerUserID uuid.UUID) error {
	return r.tx(ctx, id, ownerUserID, true, func(tx pgx.Tx) error {
		const q = `UPDATE tenants SET deleted_at = now(), updated_at = now() WHERE id = $1 AND owner_user_id = $2`
		tag, err := tx.Exec(ctx, q, id, ownerUserID)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrNotOwner
		}
		return nil
	})
}

func isUniqueViolation(err error) bool {
	if err == nil {
		return false
	}
	s := err.Error()
	return contains(s, "23505") || contains(s, "duplicate key")
}

func contains(s, sub string) bool {
	for i := 0; i+len(sub) <= len(s); i++ {
		if s[i:i+len(sub)] == sub {
			return true
		}
	}
	return false
}

func (r *Repository) GetBranding(ctx context.Context, tenantID uuid.UUID) (*Branding, error) {
	var b Branding
	err := r.tx(ctx, uuid.Nil, uuid.Nil, true, func(tx pgx.Tx) error {
		q := `
			SELECT
				t.id, t.name, t.name_en, t.slug,
				COALESCE(bt.slug, 'cafe'),
				t.logo_url, t.cover_url, t.tagline,
				COALESCE(t.accent_color, '#E27442'),
				COALESCE(t.name_style, 'wide'),
				COALESCE(t.loading_type, 'typographic'),
				t.address_public, t.phone_public,
				t.instagram_url, t.telegram_url, t.whatsapp_url,
				COALESCE(t.show_footer_brand, true)
			FROM tenants t
			LEFT JOIN business_types bt ON bt.id = t.business_type_id
			WHERE t.id = $1
		`
		return tx.QueryRow(ctx, q, tenantID).Scan(
			&b.ID, &b.Name, &b.NameEn, &b.Slug, &b.BusinessType,
			&b.LogoURL, &b.CoverURL, &b.Tagline,
			&b.AccentColor, &b.NameStyle, &b.LoadingType,
			&b.AddressPublic, &b.PhonePublic,
			&b.InstagramURL, &b.TelegramURL, &b.WhatsappURL,
			&b.ShowFooterBrand,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBusinessNotFound
		}
		return nil, fmt.Errorf("get branding: %w", err)
	}
	return &b, nil
}

func (r *Repository) GetBrandingBySlug(ctx context.Context, slug string) (*Branding, error) {
	var b Branding
	err := r.tx(ctx, uuid.Nil, uuid.Nil, true, func(tx pgx.Tx) error {
		q := `
			SELECT
				t.id, t.name, t.name_en, t.slug,
				COALESCE(bt.slug, 'cafe'),
				t.logo_url, t.cover_url, t.tagline,
				COALESCE(t.accent_color, '#E27442'),
				COALESCE(t.font_family, 'vazirmatn'),
				COALESCE(t.name_style, 'wide'),
				COALESCE(t.loading_type, 'typographic'),
				t.address_public, t.phone_public,
				t.latitude, t.longitude,
				t.instagram_url, t.telegram_url, t.whatsapp_url,
				t.bale_url, t.x_url,
				COALESCE(t.show_footer_brand, true)
			FROM tenants t
			LEFT JOIN business_types bt ON bt.id = t.business_type_id
			WHERE t.slug = $1 AND t.status = 'active'
		`
		return tx.QueryRow(ctx, q, slug).Scan(
			&b.ID, &b.Name, &b.NameEn, &b.Slug, &b.BusinessType,
			&b.LogoURL, &b.CoverURL, &b.Tagline,
			&b.AccentColor, &b.FontFamily, &b.NameStyle, &b.LoadingType,
			&b.AddressPublic, &b.PhonePublic, &b.Latitude, &b.Longitude,
			&b.InstagramURL, &b.TelegramURL, &b.WhatsappURL,
			&b.BaleURL, &b.XURL,
			&b.ShowFooterBrand,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBusinessNotFound
		}
		return nil, fmt.Errorf("get branding by slug: %w", err)
	}
	return &b, nil
}

func (r *Repository) GetFullMenu(ctx context.Context, tenantID string) ([]MenuCategory, []MenuItem, error) {
	cats := make([]MenuCategory, 0)
	items := make([]MenuItem, 0)

	err := r.tx(ctx, uuid.Nil, uuid.Nil, true, func(tx pgx.Tx) error {
		// Categories
		rows, err := tx.Query(ctx, `
			SELECT id, name, COALESCE(description,''), sort_order,
			       icon_emoji, icon_3d_url, COALESCE(icon_type, 'emoji')
			FROM categories
			WHERE tenant_id = $1 AND active = true
			ORDER BY sort_order ASC, created_at ASC
		`, tenantID)
		if err != nil {
			return err
		}
		for rows.Next() {
			var c MenuCategory
			if err := rows.Scan(&c.ID, &c.Name, &c.Description, &c.SortOrder,
				&c.IconEmoji, &c.Icon3DURL, &c.IconType); err != nil {
				rows.Close()
				return err
			}
			cats = append(cats, c)
		}
		rows.Close()

		// Items
		rows2, err := tx.Query(ctx, `
			SELECT id, category_id, name, COALESCE(description,''), price,
			       image_url, COALESCE(available, true)
			FROM items
			WHERE tenant_id = $1 
			ORDER BY sort_order ASC, created_at ASC
		`, tenantID)
		if err != nil {
			return err
		}
		defer rows2.Close()
		for rows2.Next() {
			var it MenuItem
			if err := rows2.Scan(&it.ID, &it.CategoryID, &it.Name, &it.Description,
				&it.Price, &it.ImageURL, &it.Available); err != nil {
				return err
			}
			it.Tags = []string{}
			items = append(items, it)
		}

		// Count items per category
		counts := map[string]int{}
		for _, it := range items {
			counts[it.CategoryID]++
		}
		for i := range cats {
			cats[i].ItemCount = counts[cats[i].ID]
		}

		return nil
	})
	if err != nil {
		return nil, nil, err
	}
	return cats, items, nil
}


func (r *Repository) IsOwner(ctx context.Context, businessID, userID uuid.UUID) (bool, error) {
	var exists bool
	err := r.tx(ctx, uuid.Nil, uuid.Nil, true, func(tx pgx.Tx) error {
		const q = `
			SELECT EXISTS(
				SELECT 1 FROM tenants
				WHERE id = $1
				  AND owner_user_id = $2
				  AND deleted_at IS NULL
			)
		`
		return tx.QueryRow(ctx, q, businessID, userID).Scan(&exists)
	})
	return exists, err
}

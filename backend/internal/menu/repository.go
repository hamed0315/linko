
package menu

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

var (
	ErrCategoryNotFound = errors.New("category not found")
	ErrItemNotFound     = errors.New("item not found")
	ErrGroupNotFound    = errors.New("modifier group not found")
	ErrModifierNotFound = errors.New("modifier not found")
)

type Repository struct {
	pg *database.Postgres
}

func NewRepository(pg *database.Postgres) *Repository {
	return &Repository{pg: pg}
}

func (r *Repository) tx(ctx context.Context, tenantID uuid.UUID, userID uuid.UUID, bypass bool, fn func(pgx.Tx) error) error {
	s := database.TenantSession{
		TenantID: tenantID.String(),
		UserID:   userID.String(),
		Role:     "user",
		Bypass:   bypass,
	}
	if userID == uuid.Nil {
		s.UserID = "00000000-0000-0000-0000-000000000000"
		s.Role = "system"
	}
	return r.pg.WithTenant(ctx, s, fn)
}

func (r *Repository) CreateCategory(ctx context.Context, tenantID, userID uuid.UUID, in CreateCategoryInput) (*Category, error) {
	var c Category
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO categories (tenant_id, parent_id, name, description, sort_order, icon_emoji, icon_3d_url, icon_type)
			VALUES ($1, $2, $3, $4, $5, NULLIF($6, ''), NULLIF($7, ''), COALESCE(NULLIF($8, ''), 'emoji'))
			RETURNING id, tenant_id, parent_id, name, COALESCE(description,''), sort_order, active,
			          icon_emoji, icon_3d_url, COALESCE(icon_type, 'emoji'),
			          created_at, updated_at
		`
		return tx.QueryRow(ctx, q, tenantID, in.ParentID, in.Name, in.Description, in.SortOrder,
			in.IconEmoji, in.Icon3dUrl, in.IconType).Scan(
			&c.ID, &c.TenantID, &c.ParentID, &c.Name, &c.Description,
			&c.SortOrder, &c.Active,
			&c.IconEmoji, &c.Icon3DURL, &c.IconType,
			&c.CreatedAt, &c.UpdatedAt,
		)
	})
	if err != nil {
		return nil, fmt.Errorf("create category: %w", err)
	}
	return &c, nil
}

func (r *Repository) ListCategories(ctx context.Context, tenantID uuid.UUID) ([]Category, error) {
	out := make([]Category, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, tenant_id, parent_id, name, COALESCE(description,''),
			       sort_order, active,
			       icon_emoji, icon_3d_url, COALESCE(icon_type, 'emoji'),
			       created_at, updated_at
			FROM categories WHERE tenant_id = $1 ORDER BY sort_order ASC, created_at ASC
		`, tenantID)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var c Category
			if err := rows.Scan(
				&c.ID, &c.TenantID, &c.ParentID, &c.Name, &c.Description,
				&c.SortOrder, &c.Active,
				&c.IconEmoji, &c.Icon3DURL, &c.IconType,
				&c.CreatedAt, &c.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, c)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) GetCategory(ctx context.Context, tenantID, id uuid.UUID) (*Category, error) {
	var c Category
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, parent_id, name, COALESCE(description,''),
			       sort_order, active,
			       icon_emoji, icon_3d_url, COALESCE(icon_type, 'emoji'),
			       created_at, updated_at
			FROM categories WHERE id = $1
		`
		return tx.QueryRow(ctx, q, id).Scan(
			&c.ID, &c.TenantID, &c.ParentID, &c.Name, &c.Description,
			&c.SortOrder, &c.Active,
			&c.IconEmoji, &c.Icon3DURL, &c.IconType,
			&c.CreatedAt, &c.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrCategoryNotFound
		}
		return nil, err
	}
	return &c, nil
}

func (r *Repository) UpdateCategory(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateCategoryInput) (*Category, error) {
	var c Category
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE categories SET
				name = COALESCE($2, name),
				description = COALESCE($3, description),
				sort_order = COALESCE($4, sort_order),
				active = COALESCE($5, active),
				icon_emoji = COALESCE($6, icon_emoji),
				icon_3d_url = COALESCE($7, icon_3d_url),
				icon_type = COALESCE($8, icon_type),
				updated_at = now()
			WHERE id = $1
			RETURNING id, tenant_id, parent_id, name, COALESCE(description,''), sort_order, active,
			          icon_emoji, icon_3d_url, COALESCE(icon_type, 'emoji'),
			          created_at, updated_at
		`
		return tx.QueryRow(ctx, q, id, in.Name, in.Description, in.SortOrder, in.Active,
			in.IconEmoji, in.Icon3dUrl, in.IconType).Scan(
			&c.ID, &c.TenantID, &c.ParentID, &c.Name, &c.Description,
			&c.SortOrder, &c.Active,
			&c.IconEmoji, &c.Icon3DURL, &c.IconType,
			&c.CreatedAt, &c.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrCategoryNotFound
		}
		return nil, err
	}
	return &c, nil
}

func (r *Repository) DeleteCategory(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `DELETE FROM categories WHERE id = $1`, id)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrCategoryNotFound
		}
		return nil
	})
}

func (r *Repository) CreateItem(ctx context.Context, tenantID, userID uuid.UUID, in CreateItemInput) (*Item, error) {
	if in.Tags == nil {
		in.Tags = []string{}
	}
	var it Item
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO items (tenant_id, category_id, name, description, price, image_url, sort_order, calories, prep_minutes, tags)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
			RETURNING id, tenant_id, category_id, name, COALESCE(description,''), price, COALESCE(image_url,''), available, sort_order, calories, prep_minutes, tags, created_at, updated_at
		`
		return tx.QueryRow(ctx, q,
			tenantID, in.CategoryID, in.Name, in.Description, in.Price, in.ImageURL,
			in.SortOrder, in.Calories, in.PrepMinutes, in.Tags,
		).Scan(
			&it.ID, &it.TenantID, &it.CategoryID, &it.Name, &it.Description,
			&it.Price, &it.ImageURL, &it.Available, &it.SortOrder,
			&it.Calories, &it.PrepMinutes, &it.Tags, &it.CreatedAt, &it.UpdatedAt,
		)
	})
	if err != nil {
		return nil, fmt.Errorf("create item: %w", err)
	}
	return &it, nil
}

func (r *Repository) ListItems(ctx context.Context, tenantID uuid.UUID, categoryID *uuid.UUID, availableOnly bool) ([]Item, error) {
	out := make([]Item, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		query := `
			SELECT id, tenant_id, category_id, name, COALESCE(description,''), price, COALESCE(image_url,''), available, sort_order, calories, prep_minutes, tags, created_at, updated_at
			FROM items WHERE tenant_id = $1
		`
		args := []any{tenantID}
		if categoryID != nil {
			query += " AND category_id = $2"
			args = append(args, *categoryID)
		}
		if availableOnly {
			query += " AND available = true"
		}
		query += " ORDER BY sort_order ASC, created_at ASC"

		rows, err := tx.Query(ctx, query, args...)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var it Item
			if err := rows.Scan(
				&it.ID, &it.TenantID, &it.CategoryID, &it.Name, &it.Description,
				&it.Price, &it.ImageURL, &it.Available, &it.SortOrder,
				&it.Calories, &it.PrepMinutes, &it.Tags, &it.CreatedAt, &it.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, it)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) GetItem(ctx context.Context, tenantID, id uuid.UUID) (*Item, error) {
	var it Item
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, category_id, name, COALESCE(description,''), price, COALESCE(image_url,''), available, sort_order, calories, prep_minutes, tags, created_at, updated_at
			FROM items WHERE id = $1
		`
		return tx.QueryRow(ctx, q, id).Scan(
			&it.ID, &it.TenantID, &it.CategoryID, &it.Name, &it.Description,
			&it.Price, &it.ImageURL, &it.Available, &it.SortOrder,
			&it.Calories, &it.PrepMinutes, &it.Tags, &it.CreatedAt, &it.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrItemNotFound
		}
		return nil, err
	}
	return &it, nil
}

func (r *Repository) GetItemWithModifiers(ctx context.Context, tenantID, id uuid.UUID) (*ItemWithModifiers, error) {
	item, err := r.GetItem(ctx, tenantID, id)
	if err != nil {
		return nil, err
	}
	groups, err := r.ListModifierGroups(ctx, tenantID, id)
	if err != nil {
		return nil, err
	}
	return &ItemWithModifiers{Item: *item, ModifierGroups: groups}, nil
}

func (r *Repository) UpdateItem(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateItemInput) (*Item, error) {
	var it Item
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE items SET
				category_id = COALESCE($2, category_id),
				name = COALESCE($3, name),
				description = COALESCE($4, description),
				price = COALESCE($5, price),
				image_url = COALESCE($6, image_url),
				available = COALESCE($7, available),
				sort_order = COALESCE($8, sort_order),
				calories = COALESCE($9, calories),
				prep_minutes = COALESCE($10, prep_minutes),
				tags = COALESCE($11, tags),
				updated_at = now()
			WHERE id = $1
			RETURNING id, tenant_id, category_id, name, COALESCE(description,''), price, COALESCE(image_url,''), available, sort_order, calories, prep_minutes, tags, created_at, updated_at
		`
		return tx.QueryRow(ctx, q,
			id, in.CategoryID, in.Name, in.Description, in.Price, in.ImageURL,
			in.Available, in.SortOrder, in.Calories, in.PrepMinutes, in.Tags,
		).Scan(
			&it.ID, &it.TenantID, &it.CategoryID, &it.Name, &it.Description,
			&it.Price, &it.ImageURL, &it.Available, &it.SortOrder,
			&it.Calories, &it.PrepMinutes, &it.Tags, &it.CreatedAt, &it.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrItemNotFound
		}
		return nil, err
	}
	return &it, nil
}

func (r *Repository) DeleteItem(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `DELETE FROM items WHERE id = $1`, id)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrItemNotFound
		}
		return nil
	})
}

func (r *Repository) CreateModifierGroup(ctx context.Context, tenantID, userID uuid.UUID, in CreateModifierGroupInput) (*ModifierGroup, error) {
	var g ModifierGroup
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO modifier_groups (tenant_id, item_id, name, min_select, max_select, required, sort_order)
			VALUES ($1, $2, $3, $4, $5, $6, $7)
			RETURNING id, tenant_id, item_id, name, min_select, max_select, required, sort_order, created_at
		`
		return tx.QueryRow(ctx, q,
			tenantID, in.ItemID, in.Name, in.MinSelect, in.MaxSelect, in.Required, in.SortOrder,
		).Scan(&g.ID, &g.TenantID, &g.ItemID, &g.Name, &g.MinSelect, &g.MaxSelect, &g.Required, &g.SortOrder, &g.CreatedAt)
	})
	if err != nil {
		return nil, fmt.Errorf("create modifier group: %w", err)
	}
	return &g, nil
}

func (r *Repository) ListModifierGroups(ctx context.Context, tenantID, itemID uuid.UUID) ([]ModifierGroup, error) {
	out := make([]ModifierGroup, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, tenant_id, item_id, name, min_select, max_select, required, sort_order, created_at
			FROM modifier_groups WHERE item_id = $1 ORDER BY sort_order ASC
		`, itemID)
		if err != nil {
			return err
		}
		defer rows.Close()

		groups := make([]ModifierGroup, 0)
		for rows.Next() {
			var g ModifierGroup
			if err := rows.Scan(&g.ID, &g.TenantID, &g.ItemID, &g.Name, &g.MinSelect, &g.MaxSelect, &g.Required, &g.SortOrder, &g.CreatedAt); err != nil {
				return err
			}
			groups = append(groups, g)
		}
		if err := rows.Err(); err != nil {
			return err
		}

		for i := range groups {
			mods, err := r.listModifiersTx(ctx, tx, groups[i].ID)
			if err != nil {
				return err
			}
			groups[i].Modifiers = mods
		}
		out = groups
		return nil
	})
	return out, err
}

func (r *Repository) listModifiersTx(ctx context.Context, tx pgx.Tx, groupID uuid.UUID) ([]Modifier, error) {
	rows, err := tx.Query(ctx, `
		SELECT id, tenant_id, group_id, name, price_delta, available, sort_order, created_at
		FROM modifiers WHERE group_id = $1 ORDER BY sort_order ASC
	`, groupID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]Modifier, 0)
	for rows.Next() {
		var m Modifier
		if err := rows.Scan(&m.ID, &m.TenantID, &m.GroupID, &m.Name, &m.PriceDelta, &m.Available, &m.SortOrder, &m.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}

func (r *Repository) CreateModifier(ctx context.Context, tenantID, userID uuid.UUID, in CreateModifierInput) (*Modifier, error) {
	var m Modifier
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO modifiers (tenant_id, group_id, name, price_delta, sort_order)
			VALUES ($1, $2, $3, $4, $5)
			RETURNING id, tenant_id, group_id, name, price_delta, available, sort_order, created_at
		`
		return tx.QueryRow(ctx, q,
			tenantID, in.GroupID, in.Name, in.PriceDelta, in.SortOrder,
		).Scan(&m.ID, &m.TenantID, &m.GroupID, &m.Name, &m.PriceDelta, &m.Available, &m.SortOrder, &m.CreatedAt)
	})
	if err != nil {
		return nil, fmt.Errorf("create modifier: %w", err)
	}
	return &m, nil
}

func (r *Repository) DeleteModifierGroup(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `DELETE FROM modifier_groups WHERE id = $1`, id)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrGroupNotFound
		}
		return nil
	})
}

func (r *Repository) DeleteModifier(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `DELETE FROM modifiers WHERE id = $1`, id)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrModifierNotFound
		}
		return nil
	})
}

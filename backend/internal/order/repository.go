
package order

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

var (
	ErrOrderNotFound   = errors.New("order not found")
	ErrItemNotFound    = errors.New("order item not found")
	ErrSessionRequired = errors.New("session required")
	ErrEmptyOrder      = errors.New("order has no items")
	ErrItemUnavailable = errors.New("item unavailable")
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

func (r *Repository) nextOrderNumber(ctx context.Context, tx pgx.Tx, tenantID uuid.UUID) (int, error) {
	const q = `
		INSERT INTO order_counters (tenant_id, next_number)
		VALUES ($1, 1)
		ON CONFLICT (tenant_id) DO UPDATE SET next_number = order_counters.next_number + 1
		RETURNING next_number
	`
	var n int
	if err := tx.QueryRow(ctx, q, tenantID).Scan(&n); err != nil {
		return 0, err
	}
	return n, nil
}

func (r *Repository) Create(ctx context.Context, tenantID, userID uuid.UUID, in CreateOrderInput) (*Order, error) {
	if in.SessionID == uuid.Nil {
		return nil, ErrSessionRequired
	}
	if len(in.Items) == 0 {
		return nil, ErrEmptyOrder
	}

	var out Order

	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		num, err := r.nextOrderNumber(ctx, tx, tenantID)
		if err != nil {
			return fmt.Errorf("next order number: %w", err)
		}

		type lineData struct {
			in          CreateItemIn
			name        string
			unitPrice   int64
			modsPrice   int64
			modsJSON    []byte
			lineTotal   int64
			available   bool
		}

		lines := make([]lineData, 0, len(in.Items))
		var subtotal int64

		for _, li := range in.Items {
			if li.Quantity <= 0 {
				li.Quantity = 1
			}

			var name string
			var price int64
			var available bool
			const iq = `SELECT name, price, available FROM items WHERE id = $1`
			if err := tx.QueryRow(ctx, iq, li.ItemID).Scan(&name, &price, &available); err != nil {
				if errors.Is(err, pgx.ErrNoRows) {
					return fmt.Errorf("item not found: %s", li.ItemID)
				}
				return err
			}
			if !available {
				return ErrItemUnavailable
			}

			modsJSON, _ := json.Marshal(li.Modifiers)
			if li.Modifiers == nil {
				modsJSON = []byte("[]")
			}
			var modsPrice int64 = 0
			lineTotal := (price + modsPrice) * int64(li.Quantity)
			subtotal += lineTotal

			lines = append(lines, lineData{
				in:        li,
				name:      name,
				unitPrice: price,
				modsPrice: modsPrice,
				modsJSON:  modsJSON,
				lineTotal: lineTotal,
				available: available,
			})
		}

		const oq = `
			INSERT INTO orders (tenant_id, session_id, order_number, status, subtotal, total, notes)
			VALUES ($1, $2, $3, 'pending', $4, $4, $5)
			RETURNING id, placed_at, created_at, updated_at
		`
		if err := tx.QueryRow(ctx, oq,
			tenantID, in.SessionID, num, subtotal, in.Notes,
		).Scan(&out.ID, &out.PlacedAt, &out.CreatedAt, &out.UpdatedAt); err != nil {
			return fmt.Errorf("insert order: %w", err)
		}

		out.TenantID = tenantID
		out.SessionID = in.SessionID
		out.OrderNumber = num
		out.Status = "pending"
		out.Subtotal = subtotal
		out.Total = subtotal
		out.Notes = in.Notes
		out.Items = make([]Item, 0, len(lines))

		const liq = `
			INSERT INTO order_items (tenant_id, order_id, item_id, item_name, quantity, unit_price, modifiers, modifiers_price, line_total, status, notes)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', $10)
			RETURNING id, created_at, updated_at
		`
		for _, l := range lines {
			var it Item
			if err := tx.QueryRow(ctx, liq,
				tenantID, out.ID, l.in.ItemID, l.name, l.in.Quantity,
				l.unitPrice, l.modsJSON, l.modsPrice, l.lineTotal, l.in.Notes,
			).Scan(&it.ID, &it.CreatedAt, &it.UpdatedAt); err != nil {
				return fmt.Errorf("insert order item: %w", err)
			}
			it.TenantID = tenantID
			it.OrderID = out.ID
			it.ItemID = l.in.ItemID
			it.ItemName = l.name
			it.Quantity = l.in.Quantity
			it.UnitPrice = l.unitPrice
			it.Modifiers = l.in.Modifiers
			it.ModifiersPrice = l.modsPrice
			it.LineTotal = l.lineTotal
			it.Status = "pending"
			it.Notes = l.in.Notes
			out.Items = append(out.Items, it)
		}

		return nil
	})
	if err != nil {
		return nil, err
	}
	return &out, nil
}

func (r *Repository) Get(ctx context.Context, tenantID, id uuid.UUID) (*Order, error) {
	var o Order
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, session_id, order_number, status, subtotal, total,
				customer_id, COALESCE(notes,''), placed_at, confirmed_at, served_at, cancelled_at, created_at, updated_at
			FROM orders WHERE id = $1
		`
		if err := tx.QueryRow(ctx, q, id).Scan(
			&o.ID, &o.TenantID, &o.SessionID, &o.OrderNumber, &o.Status,
			&o.Subtotal, &o.Total, &o.CustomerID, &o.Notes,
			&o.PlacedAt, &o.ConfirmedAt, &o.ServedAt, &o.CancelledAt,
			&o.CreatedAt, &o.UpdatedAt,
		); err != nil {
			return err
		}

		items, err := r.listItemsTx(ctx, tx, id)
		if err != nil {
			return err
		}
		o.Items = items
		return nil
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrOrderNotFound
		}
		return nil, err
	}
	return &o, nil
}

func (r *Repository) listItemsTx(ctx context.Context, tx pgx.Tx, orderID uuid.UUID) ([]Item, error) {
	rows, err := tx.Query(ctx, `
		SELECT id, tenant_id, order_id, item_id, item_name, quantity, unit_price,
			modifiers, modifiers_price, line_total, status, COALESCE(notes,''), created_at, updated_at
		FROM order_items WHERE order_id = $1 ORDER BY created_at ASC
	`, orderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]Item, 0)
	for rows.Next() {
		var it Item
		var modsRaw []byte
		if err := rows.Scan(
			&it.ID, &it.TenantID, &it.OrderID, &it.ItemID, &it.ItemName,
			&it.Quantity, &it.UnitPrice, &modsRaw, &it.ModifiersPrice,
			&it.LineTotal, &it.Status, &it.Notes, &it.CreatedAt, &it.UpdatedAt,
		); err != nil {
			return nil, err
		}
		if len(modsRaw) > 0 {
			_ = json.Unmarshal(modsRaw, &it.Modifiers)
		}
		if it.Modifiers == nil {
			it.Modifiers = []any{}
		}
		out = append(out, it)
	}
	return out, rows.Err()
}

func (r *Repository) ListBySession(ctx context.Context, tenantID, sessionID uuid.UUID) ([]Order, error) {
	out := make([]Order, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, tenant_id, session_id, order_number, status, subtotal, total,
				customer_id, COALESCE(notes,''), placed_at, confirmed_at, served_at, cancelled_at, created_at, updated_at
			FROM orders WHERE session_id = $1 ORDER BY placed_at ASC
		`, sessionID)
		if err != nil {
			return err
		}
		defer rows.Close()

		for rows.Next() {
			var o Order
			if err := rows.Scan(
				&o.ID, &o.TenantID, &o.SessionID, &o.OrderNumber, &o.Status,
				&o.Subtotal, &o.Total, &o.CustomerID, &o.Notes,
				&o.PlacedAt, &o.ConfirmedAt, &o.ServedAt, &o.CancelledAt,
				&o.CreatedAt, &o.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, o)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) ListByStatus(ctx context.Context, tenantID uuid.UUID, statuses []string) ([]Order, error) {
	out := make([]Order, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, tenant_id, session_id, order_number, status, subtotal, total,
				customer_id, COALESCE(notes,''), placed_at, confirmed_at, served_at, cancelled_at, created_at, updated_at
			FROM orders WHERE tenant_id = $1 AND status = ANY($2)
			ORDER BY placed_at ASC
		`, tenantID, statuses)
		if err != nil {
			return err
		}
		defer rows.Close()

		for rows.Next() {
			var o Order
			if err := rows.Scan(
				&o.ID, &o.TenantID, &o.SessionID, &o.OrderNumber, &o.Status,
				&o.Subtotal, &o.Total, &o.CustomerID, &o.Notes,
				&o.PlacedAt, &o.ConfirmedAt, &o.ServedAt, &o.CancelledAt,
				&o.CreatedAt, &o.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, o)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) UpdateStatus(ctx context.Context, tenantID, userID, id uuid.UUID, status string) (*Order, error) {
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE orders SET
				status = $2,
				confirmed_at = CASE WHEN $2 = 'confirmed' AND confirmed_at IS NULL THEN now() ELSE confirmed_at END,
				served_at = CASE WHEN $2 = 'served' AND served_at IS NULL THEN now() ELSE served_at END,
				cancelled_at = CASE WHEN $2 = 'cancelled' AND cancelled_at IS NULL THEN now() ELSE cancelled_at END,
				updated_at = now()
			WHERE id = $1
		`
		tag, err := tx.Exec(ctx, q, id, status)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrOrderNotFound
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return r.Get(ctx, tenantID, id)
}

func (r *Repository) UpdateItemStatus(ctx context.Context, tenantID, userID, orderID, itemID uuid.UUID, status string) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE order_items SET status = $3, updated_at = now()
			WHERE id = $1 AND order_id = $2
		`
		tag, err := tx.Exec(ctx, q, itemID, orderID, status)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrItemNotFound
		}
		return nil
	})
}

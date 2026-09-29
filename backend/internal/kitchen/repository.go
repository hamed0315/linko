
package kitchen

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
	ErrStationNotFound = errors.New("station not found")
	ErrTicketNotFound  = errors.New("ticket not found")
	ErrInvalidStatus   = errors.New("invalid status")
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

func (r *Repository) CreateStation(ctx context.Context, tenantID, userID uuid.UUID, in CreateStationInput) (*Station, error) {
	var s Station
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO kitchen_stations (tenant_id, branch_id, name, code, sort_order)
			VALUES ($1, $2, $3, $4, $5)
			RETURNING id, tenant_id, branch_id, name, code, sort_order, active, created_at, updated_at
		`
		return tx.QueryRow(ctx, q, tenantID, in.BranchID, in.Name, in.Code, in.SortOrder).Scan(
			&s.ID, &s.TenantID, &s.BranchID, &s.Name, &s.Code,
			&s.SortOrder, &s.Active, &s.CreatedAt, &s.UpdatedAt,
		)
	})
	if err != nil {
		return nil, fmt.Errorf("create station: %w", err)
	}
	return &s, nil
}

func (r *Repository) ListStations(ctx context.Context, tenantID uuid.UUID, onlyActive bool) ([]Station, error) {
	out := make([]Station, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		q := `SELECT id, tenant_id, branch_id, name, code, sort_order, active, created_at, updated_at FROM kitchen_stations WHERE tenant_id = $1`
		if onlyActive {
			q += " AND active = true"
		}
		q += " ORDER BY sort_order ASC, name ASC"

		rows, err := tx.Query(ctx, q, tenantID)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var s Station
			if err := rows.Scan(&s.ID, &s.TenantID, &s.BranchID, &s.Name, &s.Code,
				&s.SortOrder, &s.Active, &s.CreatedAt, &s.UpdatedAt); err != nil {
				return err
			}
			out = append(out, s)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) GetStation(ctx context.Context, tenantID, id uuid.UUID) (*Station, error) {
	var s Station
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `SELECT id, tenant_id, branch_id, name, code, sort_order, active, created_at, updated_at FROM kitchen_stations WHERE id = $1`
		return tx.QueryRow(ctx, q, id).Scan(&s.ID, &s.TenantID, &s.BranchID, &s.Name, &s.Code,
			&s.SortOrder, &s.Active, &s.CreatedAt, &s.UpdatedAt)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrStationNotFound
		}
		return nil, err
	}
	return &s, nil
}

func (r *Repository) UpdateStation(ctx context.Context, tenantID, userID, id uuid.UUID, in UpdateStationInput) (*Station, error) {
	var s Station
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE kitchen_stations SET
				name = COALESCE($2, name),
				code = COALESCE($3, code),
				sort_order = COALESCE($4, sort_order),
				active = COALESCE($5, active),
				updated_at = now()
			WHERE id = $1
			RETURNING id, tenant_id, branch_id, name, code, sort_order, active, created_at, updated_at
		`
		return tx.QueryRow(ctx, q, id, in.Name, in.Code, in.SortOrder, in.Active).Scan(
			&s.ID, &s.TenantID, &s.BranchID, &s.Name, &s.Code,
			&s.SortOrder, &s.Active, &s.CreatedAt, &s.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrStationNotFound
		}
		return nil, err
	}
	return &s, nil
}

func (r *Repository) DeleteStation(ctx context.Context, tenantID, userID, id uuid.UUID) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `DELETE FROM kitchen_stations WHERE id = $1`, id)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrStationNotFound
		}
		return nil
	})
}

func (r *Repository) AssignItem(ctx context.Context, tenantID, userID uuid.UUID, in AssignItemInput) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO item_stations (tenant_id, item_id, station_id)
			VALUES ($1, $2, $3)
			ON CONFLICT (item_id, station_id) DO NOTHING
		`
		_, err := tx.Exec(ctx, q, tenantID, in.ItemID, in.StationID)
		return err
	})
}

func (r *Repository) UnassignItem(ctx context.Context, tenantID, userID, itemID, stationID uuid.UUID) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		_, err := tx.Exec(ctx, `DELETE FROM item_stations WHERE item_id = $1 AND station_id = $2`, itemID, stationID)
		return err
	})
}

func (r *Repository) ListItemStations(ctx context.Context, tenantID, itemID uuid.UUID) ([]ItemStation, error) {
	out := make([]ItemStation, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `SELECT id, tenant_id, item_id, station_id, created_at FROM item_stations WHERE item_id = $1`, itemID)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var is ItemStation
			if err := rows.Scan(&is.ID, &is.TenantID, &is.ItemID, &is.StationID, &is.CreatedAt); err != nil {
				return err
			}
			out = append(out, is)
		}
		return rows.Err()
	})
	return out, err
}

type EnqueueItem struct {
	OrderItemID uuid.UUID
	ItemID      uuid.UUID
	ItemName    string
	Quantity    int
	Modifiers   []any
	Notes       string
}

func (r *Repository) EnqueueOrder(ctx context.Context, tenantID, orderID, sessionID uuid.UUID, branchID *uuid.UUID, tableNumber string, items []EnqueueItem) error {
	return r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		type grouped struct {
			stationID uuid.UUID
			items     []EnqueueItem
		}

		byStation := map[uuid.UUID][]EnqueueItem{}

		for _, it := range items {
			rows, err := tx.Query(ctx, `SELECT station_id FROM item_stations WHERE item_id = $1`, it.ItemID)
			if err != nil {
				return err
			}
			found := false
			for rows.Next() {
				var sid uuid.UUID
				if err := rows.Scan(&sid); err != nil {
					rows.Close()
					return err
				}
				found = true
				byStation[sid] = append(byStation[sid], it)
			}
			rows.Close()
			if !found {
				_ = found
			}
		}

		for stationID, stItems := range byStation {
			var ticketID uuid.UUID
			const tq = `
				INSERT INTO kitchen_tickets (tenant_id, branch_id, order_id, session_id, station_id, table_number, status)
				VALUES ($1, $2, $3, $4, $5, $6, 'queued')
				RETURNING id
			`
			if err := tx.QueryRow(ctx, tq, tenantID, branchID, orderID, sessionID, stationID, tableNumber).Scan(&ticketID); err != nil {
				return fmt.Errorf("insert ticket: %w", err)
			}

			const tiq = `
				INSERT INTO kitchen_ticket_items (tenant_id, ticket_id, order_item_id, item_name, quantity, modifiers, notes, status)
				VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
			`
			for _, si := range stItems {
				mods, _ := json.Marshal(si.Modifiers)
				if si.Modifiers == nil {
					mods = []byte("[]")
				}
				if _, err := tx.Exec(ctx, tiq, tenantID, ticketID, si.OrderItemID, si.ItemName, si.Quantity, mods, si.Notes); err != nil {
					return fmt.Errorf("insert ticket item: %w", err)
				}
			}
		}

		_ = grouped{}
		return nil
	})
}

func (r *Repository) ListTickets(ctx context.Context, tenantID uuid.UUID, stationID *uuid.UUID, statuses []string) ([]Ticket, error) {
	out := make([]Ticket, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		q := `
			SELECT id, tenant_id, branch_id, order_id, session_id, station_id, COALESCE(table_number,''),
				status, priority, COALESCE(notes,''), queued_at, started_at, ready_at, served_at, created_at, updated_at
			FROM kitchen_tickets
			WHERE tenant_id = $1
		`
		args := []any{tenantID}
		if stationID != nil {
			q += " AND station_id = $2"
			args = append(args, *stationID)
		}
		if len(statuses) > 0 {
			q += fmt.Sprintf(" AND status = ANY($%d)", len(args)+1)
			args = append(args, statuses)
		}
		q += " ORDER BY priority DESC, queued_at ASC"

		rows, err := tx.Query(ctx, q, args...)
		if err != nil {
			return err
		}

		tickets := make([]Ticket, 0)
		for rows.Next() {
			var t Ticket
			if err := rows.Scan(
				&t.ID, &t.TenantID, &t.BranchID, &t.OrderID, &t.SessionID, &t.StationID,
				&t.TableNumber, &t.Status, &t.Priority, &t.Notes,
				&t.QueuedAt, &t.StartedAt, &t.ReadyAt, &t.ServedAt, &t.CreatedAt, &t.UpdatedAt,
			); err != nil {
				rows.Close()
				return err
			}
			tickets = append(tickets, t)
		}
		rows.Close()
		if err := rows.Err(); err != nil {
			return err
		}

		for i := range tickets {
			items, err := r.listTicketItemsTx(ctx, tx, tickets[i].ID)
			if err != nil {
				return err
			}
			tickets[i].Items = items
		}

		out = append(out, tickets...)
		return nil
	})
	return out, err
}

func (r *Repository) listTicketItemsTx(ctx context.Context, tx pgx.Tx, ticketID uuid.UUID) ([]TicketItem, error) {
	rows, err := tx.Query(ctx, `
		SELECT id, tenant_id, ticket_id, order_item_id, item_name, quantity, modifiers, COALESCE(notes,''), status, created_at, updated_at
		FROM kitchen_ticket_items WHERE ticket_id = $1 ORDER BY created_at ASC
	`, ticketID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := make([]TicketItem, 0)
	for rows.Next() {
		var ti TicketItem
		var modsRaw []byte
		if err := rows.Scan(&ti.ID, &ti.TenantID, &ti.TicketID, &ti.OrderItemID, &ti.ItemName,
			&ti.Quantity, &modsRaw, &ti.Notes, &ti.Status, &ti.CreatedAt, &ti.UpdatedAt); err != nil {
			return nil, err
		}
		if len(modsRaw) > 0 {
			_ = json.Unmarshal(modsRaw, &ti.Modifiers)
		}
		if ti.Modifiers == nil {
			ti.Modifiers = []any{}
		}
		out = append(out, ti)
	}
	return out, rows.Err()
}

func (r *Repository) GetTicket(ctx context.Context, tenantID, id uuid.UUID) (*Ticket, error) {
	var t Ticket
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, branch_id, order_id, session_id, station_id, COALESCE(table_number,''),
				status, priority, COALESCE(notes,''), queued_at, started_at, ready_at, served_at, created_at, updated_at
			FROM kitchen_tickets WHERE id = $1
		`
		if err := tx.QueryRow(ctx, q, id).Scan(
			&t.ID, &t.TenantID, &t.BranchID, &t.OrderID, &t.SessionID, &t.StationID,
			&t.TableNumber, &t.Status, &t.Priority, &t.Notes,
			&t.QueuedAt, &t.StartedAt, &t.ReadyAt, &t.ServedAt, &t.CreatedAt, &t.UpdatedAt,
		); err != nil {
			return err
		}
		items, err := r.listTicketItemsTx(ctx, tx, id)
		if err != nil {
			return err
		}
		t.Items = items
		return nil
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrTicketNotFound
		}
		return nil, err
	}
	return &t, nil
}

func (r *Repository) UpdateTicketStatus(ctx context.Context, tenantID, userID, id uuid.UUID, status string) (*Ticket, error) {
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `
			UPDATE kitchen_tickets SET
				status = $2,
				started_at = CASE WHEN $2 = 'preparing' AND started_at IS NULL THEN now() ELSE started_at END,
				ready_at = CASE WHEN $2 = 'ready' AND ready_at IS NULL THEN now() ELSE ready_at END,
				served_at = CASE WHEN $2 = 'served' AND served_at IS NULL THEN now() ELSE served_at END,
				updated_at = now()
			WHERE id = $1
		`
		tag, err := tx.Exec(ctx, q, id, status)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrTicketNotFound
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return r.GetTicket(ctx, tenantID, id)
}

func (r *Repository) UpdateTicketItemStatus(ctx context.Context, tenantID, userID, ticketID, itemID uuid.UUID, status string) error {
	return r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const q = `UPDATE kitchen_ticket_items SET status = $3, updated_at = now() WHERE id = $1 AND ticket_id = $2`
		tag, err := tx.Exec(ctx, q, itemID, ticketID, status)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrTicketNotFound
		}
		return nil
	})
}

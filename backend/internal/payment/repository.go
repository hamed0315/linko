
package payment

import (
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

var (
	ErrBillNotFound   = errors.New("bill not found")
	ErrPaymentFailed  = errors.New("payment failed")
	ErrInvalidMethod  = errors.New("invalid method")
	ErrBillClosed     = errors.New("bill already closed")
	ErrAmountMismatch = errors.New("amount mismatch")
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

func (r *Repository) upsertBill(ctx context.Context, tx pgx.Tx, tenantID, sessionID uuid.UUID, subtotal, discount, tax, service, total int64) (*Bill, error) {
	const q = `
		INSERT INTO session_bills (tenant_id, session_id, subtotal, discount, tax_amount, service_charge, total, status)
		VALUES ($1, $2, $3, $4, $5, $6, $7, 'open')
		ON CONFLICT (session_id) DO UPDATE SET
			subtotal = EXCLUDED.subtotal,
			discount = EXCLUDED.discount,
			tax_amount = EXCLUDED.tax_amount,
			service_charge = EXCLUDED.service_charge,
			total = EXCLUDED.total,
			updated_at = now()
		RETURNING id, tenant_id, session_id, subtotal, discount, tax_amount, service_charge, total, paid_amount, status, closed_at, created_at, updated_at
	`
	var b Bill
	err := tx.QueryRow(ctx, q, tenantID, sessionID, subtotal, discount, tax, service, total).Scan(
		&b.ID, &b.TenantID, &b.SessionID, &b.Subtotal, &b.Discount,
		&b.TaxAmount, &b.ServiceCharge, &b.Total, &b.PaidAmount,
		&b.Status, &b.ClosedAt, &b.CreatedAt, &b.UpdatedAt,
	)
	if err != nil {
		return nil, err
	}
	return &b, nil
}

func (r *Repository) GetBillBySession(ctx context.Context, tenantID, sessionID uuid.UUID) (*Bill, error) {
	var b Bill
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, session_id, subtotal, discount, tax_amount, service_charge, total, paid_amount, status, closed_at, created_at, updated_at
			FROM session_bills WHERE session_id = $1
		`
		return tx.QueryRow(ctx, q, sessionID).Scan(
			&b.ID, &b.TenantID, &b.SessionID, &b.Subtotal, &b.Discount,
			&b.TaxAmount, &b.ServiceCharge, &b.Total, &b.PaidAmount,
			&b.Status, &b.ClosedAt, &b.CreatedAt, &b.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrBillNotFound
		}
		return nil, err
	}
	return &b, nil
}

func (r *Repository) ListPaymentsBySession(ctx context.Context, tenantID, sessionID uuid.UUID) ([]Payment, error) {
	out := make([]Payment, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, tenant_id, session_id, order_id, amount, method, status,
				COALESCE(reference,''), COALESCE(notes,''), COALESCE(paid_by,''),
				paid_at, created_at, updated_at
			FROM payments WHERE session_id = $1 ORDER BY paid_at ASC
		`, sessionID)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var p Payment
			if err := rows.Scan(
				&p.ID, &p.TenantID, &p.SessionID, &p.OrderID, &p.Amount,
				&p.Method, &p.Status, &p.Reference, &p.Notes, &p.PaidBy,
				&p.PaidAt, &p.CreatedAt, &p.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, p)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) SumOrdersForSession(ctx context.Context, tx pgx.Tx, sessionID uuid.UUID) (int64, error) {
	const q = `
		SELECT COALESCE(SUM(total), 0)
		FROM orders
		WHERE session_id = $1 AND status != 'cancelled'
	`
	var sum int64
	if err := tx.QueryRow(ctx, q, sessionID).Scan(&sum); err != nil {
		return 0, err
	}
	return sum, nil
}

func (r *Repository) CalculateBill(ctx context.Context, tenantID, userID, sessionID uuid.UUID, discount int64, taxBps, serviceBps int) (*Bill, error) {
	var b Bill
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		subtotal, err := r.SumOrdersForSession(ctx, tx, sessionID)
		if err != nil {
			return err
		}
		if discount > subtotal {
			discount = subtotal
		}
		base := subtotal - discount
		tax := base * int64(taxBps) / 10000
		service := base * int64(serviceBps) / 10000
		total := base + tax + service

		bill, err := r.upsertBill(ctx, tx, tenantID, sessionID, subtotal, discount, tax, service, total)
		if err != nil {
			return err
		}
		b = *bill
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &b, nil
}

func (r *Repository) AddPayment(ctx context.Context, tenantID, userID uuid.UUID, in CreatePaymentInput) (*Bill, error) {
	var b Bill
	err := r.tx(ctx, tenantID, userID, false, func(tx pgx.Tx) error {
		const ins = `
			INSERT INTO payments (tenant_id, session_id, order_id, amount, method, status, reference, notes, paid_by)
			VALUES ($1, $2, $3, $4, $5, 'completed', NULLIF($6,''), NULLIF($7,''), NULLIF($8,''))
		`
		if _, err := tx.Exec(ctx, ins,
			tenantID, in.SessionID, in.OrderID, in.Amount, in.Method,
			in.Reference, in.Notes, in.PaidBy,
		); err != nil {
			return fmt.Errorf("insert payment: %w", err)
		}

		const upd = `
			UPDATE session_bills SET
				paid_amount = paid_amount + $2,
				status = CASE WHEN paid_amount + $2 >= total THEN 'paid' ELSE status END,
				closed_at = CASE WHEN paid_amount + $2 >= total AND closed_at IS NULL THEN now() ELSE closed_at END,
				updated_at = now()
			WHERE session_id = $1
			RETURNING id, tenant_id, session_id, subtotal, discount, tax_amount, service_charge, total, paid_amount, status, closed_at, created_at, updated_at
		`
		if err := tx.QueryRow(ctx, upd, in.SessionID, in.Amount).Scan(
			&b.ID, &b.TenantID, &b.SessionID, &b.Subtotal, &b.Discount,
			&b.TaxAmount, &b.ServiceCharge, &b.Total, &b.PaidAmount,
			&b.Status, &b.ClosedAt, &b.CreatedAt, &b.UpdatedAt,
		); err != nil {
			return fmt.Errorf("update bill: %w", err)
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return &b, nil
}

func (r *Repository) ListBills(ctx context.Context, tenantID uuid.UUID, status string) ([]Bill, error) {
	out := make([]Bill, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		q := `
			SELECT id, tenant_id, session_id, subtotal, discount, tax_amount, service_charge, total, paid_amount, status, closed_at, created_at, updated_at
			FROM session_bills WHERE tenant_id = $1
		`
		args := []any{tenantID}
		if status != "" {
			q += " AND status = $2"
			args = append(args, status)
		}
		q += " ORDER BY created_at DESC LIMIT 200"

		rows, err := tx.Query(ctx, q, args...)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var b Bill
			if err := rows.Scan(
				&b.ID, &b.TenantID, &b.SessionID, &b.Subtotal, &b.Discount,
				&b.TaxAmount, &b.ServiceCharge, &b.Total, &b.PaidAmount,
				&b.Status, &b.ClosedAt, &b.CreatedAt, &b.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, b)
		}
		return rows.Err()
	})
	return out, err
}

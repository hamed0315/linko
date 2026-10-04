
package subscription

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

var (
	ErrPlanNotFound      = errors.New("plan not found")
	ErrSubscriptionNone  = errors.New("no active subscription")
	ErrPaymentNotFound   = errors.New("payment not found")
	ErrPaymentNotPending = errors.New("payment is not pending")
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

func (r *Repository) ListPlans(ctx context.Context) ([]Plan, error) {
	out := make([]Plan, 0)
	err := r.tx(ctx, uuid.Nil, uuid.Nil, true, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, name, slug, COALESCE(description,''), price, vat_rate_bps, months,
				max_tables, max_items, max_branches, features, sort_order, active, created_at, updated_at
			FROM subscription_plans
			WHERE active = true
			ORDER BY sort_order ASC
		`)
		if err != nil {
			return err
		}
		defer rows.Close()

		for rows.Next() {
			var p Plan
			var featRaw []byte
			if err := rows.Scan(
				&p.ID, &p.Name, &p.Slug, &p.Description, &p.Price,
				&p.VatRateBps, &p.Months, &p.MaxTables, &p.MaxItems,
				&p.MaxBranches, &featRaw, &p.SortOrder, &p.Active,
				&p.CreatedAt, &p.UpdatedAt,
			); err != nil {
				return err
			}
			if len(featRaw) > 0 {
				_ = json.Unmarshal(featRaw, &p.Features)
			}
			if p.Features == nil {
				p.Features = []string{}
			}
			out = append(out, p)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) GetPlan(ctx context.Context, id uuid.UUID) (*Plan, error) {
	var p Plan
	err := r.tx(ctx, uuid.Nil, uuid.Nil, true, func(tx pgx.Tx) error {
		const q = `
			SELECT id, name, slug, COALESCE(description,''), price, vat_rate_bps, months,
				max_tables, max_items, max_branches, features, sort_order, active, created_at, updated_at
			FROM subscription_plans WHERE id = $1
		`
		var featRaw []byte
		if err := tx.QueryRow(ctx, q, id).Scan(
			&p.ID, &p.Name, &p.Slug, &p.Description, &p.Price,
			&p.VatRateBps, &p.Months, &p.MaxTables, &p.MaxItems,
			&p.MaxBranches, &featRaw, &p.SortOrder, &p.Active,
			&p.CreatedAt, &p.UpdatedAt,
		); err != nil {
			return err
		}
		if len(featRaw) > 0 {
			_ = json.Unmarshal(featRaw, &p.Features)
		}
		if p.Features == nil {
			p.Features = []string{}
		}
		return nil
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrPlanNotFound
		}
		return nil, err
	}
	return &p, nil
}

func (r *Repository) GetActiveSubscription(ctx context.Context, tenantID uuid.UUID) (*Subscription, error) {
	var s Subscription
	err := r.tx(ctx, tenantID, uuid.Nil, true, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, plan_id, plan_name, plan_price, months,
				started_at, expires_at, status, cancelled_at, created_at, updated_at
			FROM tenant_subscriptions
			WHERE tenant_id = $1 AND status = 'active' AND expires_at > now()
			ORDER BY expires_at DESC
			LIMIT 1
		`
		return tx.QueryRow(ctx, q, tenantID).Scan(
			&s.ID, &s.TenantID, &s.PlanID, &s.PlanName, &s.PlanPrice,
			&s.Months, &s.StartedAt, &s.ExpiresAt, &s.Status,
			&s.CancelledAt, &s.CreatedAt, &s.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrSubscriptionNone
		}
		return nil, err
	}
	return &s, nil
}

func (r *Repository) CreatePayment(ctx context.Context, tenantID uuid.UUID, p *ManualPayment) error {
	return r.tx(ctx, tenantID, uuid.Nil, false, func(tx pgx.Tx) error {
		const q = `
			INSERT INTO manual_payments (
				tenant_id, plan_id, plan_name, months,
				amount, vat_amount, total_amount,
				tracking_code, receipt_url, note, status
			) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending')
			RETURNING id, created_at, updated_at
		`
		return tx.QueryRow(ctx, q,
			p.TenantID, p.PlanID, p.PlanName, p.Months,
			p.Amount, p.VatAmount, p.TotalAmount,
			p.TrackingCode, p.ReceiptURL, p.Note,
		).Scan(&p.ID, &p.CreatedAt, &p.UpdatedAt)
	})
}

func (r *Repository) GetPayment(ctx context.Context, tenantID, id uuid.UUID) (*ManualPayment, error) {
	var p ManualPayment
	err := r.tx(ctx, tenantID, uuid.Nil, true, func(tx pgx.Tx) error {
		const q = `
			SELECT id, tenant_id, plan_id, plan_name, months,
				amount, vat_amount, total_amount,
				COALESCE(tracking_code,''), COALESCE(card_number,''),
				COALESCE(receipt_url,''), COALESCE(note,''),
				status, approved_by, approved_at,
				COALESCE(rejection_reason,''), subscription_id,
				created_at, updated_at
			FROM manual_payments WHERE id = $1
		`
		return tx.QueryRow(ctx, q, id).Scan(
			&p.ID, &p.TenantID, &p.PlanID, &p.PlanName, &p.Months,
			&p.Amount, &p.VatAmount, &p.TotalAmount,
			&p.TrackingCode, &p.CardNumber,
			&p.ReceiptURL, &p.Note,
			&p.Status, &p.ApprovedBy, &p.ApprovedAt,
			&p.RejectionReason, &p.SubscriptionID,
			&p.CreatedAt, &p.UpdatedAt,
		)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrPaymentNotFound
		}
		return nil, err
	}
	return &p, nil
}

func (r *Repository) ListPendingPayments(ctx context.Context) ([]ManualPayment, error) {
	out := make([]ManualPayment, 0)
	err := r.tx(ctx, uuid.Nil, uuid.Nil, true, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, tenant_id, plan_id, plan_name, months,
				amount, vat_amount, total_amount,
				COALESCE(tracking_code,''), COALESCE(card_number,''),
				COALESCE(receipt_url,''), COALESCE(note,''),
				status, approved_by, approved_at,
				COALESCE(rejection_reason,''), subscription_id,
				created_at, updated_at
			FROM manual_payments
			WHERE status = 'pending'
			ORDER BY created_at ASC
		`)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var p ManualPayment
			if err := rows.Scan(
				&p.ID, &p.TenantID, &p.PlanID, &p.PlanName, &p.Months,
				&p.Amount, &p.VatAmount, &p.TotalAmount,
				&p.TrackingCode, &p.CardNumber,
				&p.ReceiptURL, &p.Note,
				&p.Status, &p.ApprovedBy, &p.ApprovedAt,
				&p.RejectionReason, &p.SubscriptionID,
				&p.CreatedAt, &p.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, p)
		}
		return rows.Err()
	})
	return out, err
}

func (r *Repository) ApprovePayment(ctx context.Context, paymentID, adminID uuid.UUID, cardNumber string) (*Subscription, error) {
	var sub Subscription
	err := r.tx(ctx, uuid.Nil, adminID, true, func(tx pgx.Tx) error {
		var p ManualPayment
		const pq = `
			SELECT id, tenant_id, plan_id, plan_name, months,
				amount, vat_amount, total_amount, status
			FROM manual_payments WHERE id = $1 FOR UPDATE
		`
		if err := tx.QueryRow(ctx, pq, paymentID).Scan(
			&p.ID, &p.TenantID, &p.PlanID, &p.PlanName, &p.Months,
			&p.Amount, &p.VatAmount, &p.TotalAmount, &p.Status,
		); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrPaymentNotFound
			}
			return err
		}
		if p.Status != "pending" {
			return ErrPaymentNotPending
		}

		var startFrom time.Time
		const lastQ = `
			SELECT expires_at FROM tenant_subscriptions
			WHERE tenant_id = $1 AND status = 'active' AND expires_at > now()
			ORDER BY expires_at DESC LIMIT 1
		`
		var lastExp time.Time
		err := tx.QueryRow(ctx, lastQ, p.TenantID).Scan(&lastExp)
		if err == nil {
			startFrom = lastExp
		} else if errors.Is(err, pgx.ErrNoRows) {
			startFrom = time.Now()
		} else {
			return err
		}

		expiresAt := startFrom.AddDate(0, p.Months, 0)

		const sq = `
			INSERT INTO tenant_subscriptions (
				tenant_id, plan_id, plan_name, plan_price, months,
				started_at, expires_at, status
			) VALUES ($1, $2, $3, $4, $5, $6, $7, 'active')
			RETURNING id, tenant_id, plan_id, plan_name, plan_price, months,
				started_at, expires_at, status, cancelled_at, created_at, updated_at
		`
		if err := tx.QueryRow(ctx, sq,
			p.TenantID, p.PlanID, p.PlanName, p.Amount,
			p.Months, startFrom, expiresAt,
		).Scan(
			&sub.ID, &sub.TenantID, &sub.PlanID, &sub.PlanName, &sub.PlanPrice,
			&sub.Months, &sub.StartedAt, &sub.ExpiresAt, &sub.Status,
			&sub.CancelledAt, &sub.CreatedAt, &sub.UpdatedAt,
		); err != nil {
			return fmt.Errorf("create subscription: %w", err)
		}

		const uq = `
			UPDATE manual_payments SET
				status = 'approved',
				approved_by = $2,
				approved_at = now(),
				card_number = $3,
				subscription_id = $4,
				updated_at = now()
			WHERE id = $1
		`
		if _, err := tx.Exec(ctx, uq, paymentID, adminID, cardNumber, sub.ID); err != nil {
			return err
		}

		const tuq = `
			UPDATE tenants SET status = 'active', updated_at = now()
			WHERE id = $1 AND status != 'active'
		`
		if _, err := tx.Exec(ctx, tuq, p.TenantID); err != nil {
			return err
		}

		return nil
	})
	if err != nil {
		return nil, err
	}
	return &sub, nil
}

func (r *Repository) RejectPayment(ctx context.Context, paymentID, adminID uuid.UUID, reason string) error {
	return r.tx(ctx, uuid.Nil, adminID, true, func(tx pgx.Tx) error {
		const q = `
			UPDATE manual_payments SET
				status = 'rejected',
				approved_by = $2,
				approved_at = now(),
				rejection_reason = $3,
				updated_at = now()
			WHERE id = $1 AND status = 'pending'
		`
		tag, err := tx.Exec(ctx, q, paymentID, adminID, reason)
		if err != nil {
			return err
		}
		if tag.RowsAffected() == 0 {
			return ErrPaymentNotPending
		}
		return nil
	})
}

func (r *Repository) ListMyPayments(ctx context.Context, tenantID uuid.UUID) ([]ManualPayment, error) {
	out := make([]ManualPayment, 0)
	err := r.tx(ctx, tenantID, uuid.Nil, true, func(tx pgx.Tx) error {
		rows, err := tx.Query(ctx, `
			SELECT id, tenant_id, plan_id, plan_name, months,
				amount, vat_amount, total_amount,
				COALESCE(tracking_code,''), COALESCE(card_number,''),
				COALESCE(receipt_url,''), COALESCE(note,''),
				status, approved_by, approved_at,
				COALESCE(rejection_reason,''), subscription_id,
				created_at, updated_at
			FROM manual_payments
			WHERE tenant_id = $1
			ORDER BY created_at DESC
			LIMIT 50
		`, tenantID)
		if err != nil {
			return err
		}
		defer rows.Close()
		for rows.Next() {
			var p ManualPayment
			if err := rows.Scan(
				&p.ID, &p.TenantID, &p.PlanID, &p.PlanName, &p.Months,
				&p.Amount, &p.VatAmount, &p.TotalAmount,
				&p.TrackingCode, &p.CardNumber,
				&p.ReceiptURL, &p.Note,
				&p.Status, &p.ApprovedBy, &p.ApprovedAt,
				&p.RejectionReason, &p.SubscriptionID,
				&p.CreatedAt, &p.UpdatedAt,
			); err != nil {
				return err
			}
			out = append(out, p)
		}
		return rows.Err()
	})
	return out, err
}

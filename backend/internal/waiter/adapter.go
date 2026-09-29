
package waiter

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

var ErrTableNotFound = errors.New("table not found")

type tableResolver interface {
	ResolveQR(ctx context.Context, qr string) (tenantID, tableID uuid.UUID, tableNumber string, branchID, sessionID *uuid.UUID, err error)
}

func (s *Service) PublicCallByQR(ctx context.Context, qr string, in CreateCallInput) (*Call, error) {
	tenantID, tableID, tableNumber, branchID, sessionID, err := resolveQR(ctx, s.repo.pg, qr)
	if err != nil {
		return nil, err
	}
	return s.Create(ctx, tenantID, tableID, tableNumber, branchID, sessionID, in)
}

func resolveQR(ctx context.Context, pg *database.Postgres, qr string) (uuid.UUID, uuid.UUID, string, *uuid.UUID, *uuid.UUID, error) {
	s := database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}

	var (
		tenantID    uuid.UUID
		tableID     uuid.UUID
		tableNumber string
		branchID    uuid.UUID
		sessionID   *uuid.UUID
	)

	err := pg.WithTenant(ctx, s, func(tx pgx.Tx) error {
		const q = `
			SELECT t.tenant_id, t.id, t.number, t.branch_id, s.id
			FROM tables t
			LEFT JOIN table_sessions s ON s.table_id = t.id AND s.status = 'open'
			WHERE t.qr_token = $1 AND t.active = true
			LIMIT 1
		`
		return tx.QueryRow(ctx, q, qr).Scan(&tenantID, &tableID, &tableNumber, &branchID, &sessionID)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return uuid.Nil, uuid.Nil, "", nil, nil, ErrTableNotFound
		}
		return uuid.Nil, uuid.Nil, "", nil, nil, err
	}

	bid := branchID
	return tenantID, tableID, tableNumber, &bid, sessionID, nil
}

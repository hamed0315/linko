
package table

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
)

type Lookup struct {
	pg *database.Postgres
}

func NewLookup(pg *database.Postgres) *Lookup {
	return &Lookup{pg: pg}
}

func (l *Lookup) GetTableNumberForSession(ctx context.Context, tenantID, sessionID uuid.UUID) (string, *uuid.UUID, error) {
	s := database.TenantSession{
		TenantID: tenantID.String(),
		UserID:   "00000000-0000-0000-0000-000000000000",
		Role:     "system",
	}

	var tableNumber string
	var branchID uuid.UUID

	err := l.pg.WithTenant(ctx, s, func(tx pgx.Tx) error {
		const q = `
			SELECT t.number, t.branch_id
			FROM table_sessions s
			JOIN tables t ON t.id = s.table_id
			WHERE s.id = $1
		`
		return tx.QueryRow(ctx, q, sessionID).Scan(&tableNumber, &branchID)
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return "", nil, nil
		}
		return "", nil, err
	}
	return tableNumber, &branchID, nil
}

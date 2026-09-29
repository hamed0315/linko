
package waiter

import (
	"time"

	"github.com/google/uuid"
)

type Call struct {
	ID             uuid.UUID  `json:"id"`
	TenantID       uuid.UUID  `json:"tenant_id"`
	BranchID       *uuid.UUID `json:"branch_id"`
	TableID        uuid.UUID  `json:"table_id"`
	SessionID      *uuid.UUID `json:"session_id"`
	TableNumber    string     `json:"table_number"`
	Reason         string     `json:"reason"`
	Note           string     `json:"note"`
	Status         string     `json:"status"`
	Priority       int        `json:"priority"`
	CreatedAt      time.Time  `json:"created_at"`
	AcknowledgedAt *time.Time `json:"acknowledged_at"`
	AcknowledgedBy *uuid.UUID `json:"acknowledged_by"`
	ResolvedAt     *time.Time `json:"resolved_at"`
	ResolvedBy     *uuid.UUID `json:"resolved_by"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type CreateCallInput struct {
	Reason string `json:"reason"`
	Note   string `json:"note"`
}

type UpdateCallInput struct {
	Status string `json:"status"`
}

type CallStats struct {
	Pending      int `json:"pending"`
	Acknowledged int `json:"acknowledged"`
	ResolvedToday int `json:"resolved_today"`
}

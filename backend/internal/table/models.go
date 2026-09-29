

package table

import (
	"time"

	"github.com/google/uuid"
)

type Table struct {
	ID        uuid.UUID `json:"id"`
	TenantID  uuid.UUID `json:"tenant_id"`
	BranchID  uuid.UUID `json:"branch_id"`
	Number    string    `json:"number"`
	Capacity  int       `json:"capacity"`
	QRToken   string    `json:"qr_token"`
	Location  string    `json:"location"`
	Active    bool      `json:"active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type Session struct {
	ID        uuid.UUID  `json:"id"`
	TenantID  uuid.UUID  `json:"tenant_id"`
	TableID   uuid.UUID  `json:"table_id"`
	Status    string     `json:"status"`
	OpenedAt  time.Time  `json:"opened_at"`
	ClosedAt  *time.Time `json:"closed_at"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
}

type CreateTableInput struct {
	BranchID uuid.UUID `json:"branch_id"`
	Number   string    `json:"number"`
	Capacity int       `json:"capacity"`
	Location string    `json:"location"`
}

type UpdateTableInput struct {
	Number   *string `json:"number,omitempty"`
	Capacity *int    `json:"capacity,omitempty"`
	Location *string `json:"location,omitempty"`
	Active   *bool   `json:"active,omitempty"`
}

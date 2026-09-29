
package kitchen

import (
	"time"

	"github.com/google/uuid"
)

type Station struct {
	ID        uuid.UUID `json:"id"`
	TenantID  uuid.UUID `json:"tenant_id"`
	BranchID  *uuid.UUID `json:"branch_id"`
	Name      string    `json:"name"`
	Code      string    `json:"code"`
	SortOrder int       `json:"sort_order"`
	Active    bool      `json:"active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type ItemStation struct {
	ID        uuid.UUID `json:"id"`
	TenantID  uuid.UUID `json:"tenant_id"`
	ItemID    uuid.UUID `json:"item_id"`
	StationID uuid.UUID `json:"station_id"`
	CreatedAt time.Time `json:"created_at"`
}

type Ticket struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	BranchID    *uuid.UUID `json:"branch_id"`
	OrderID     uuid.UUID  `json:"order_id"`
	SessionID   uuid.UUID  `json:"session_id"`
	StationID   uuid.UUID  `json:"station_id"`
	TableNumber string     `json:"table_number"`
	Status      string     `json:"status"`
	Priority    int        `json:"priority"`
	Notes       string     `json:"notes"`
	QueuedAt    time.Time  `json:"queued_at"`
	StartedAt   *time.Time `json:"started_at"`
	ReadyAt     *time.Time `json:"ready_at"`
	ServedAt    *time.Time `json:"served_at"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
	Items       []TicketItem `json:"items,omitempty"`
}

type TicketItem struct {
	ID          uuid.UUID `json:"id"`
	TenantID    uuid.UUID `json:"tenant_id"`
	TicketID    uuid.UUID `json:"ticket_id"`
	OrderItemID uuid.UUID `json:"order_item_id"`
	ItemName    string    `json:"item_name"`
	Quantity    int       `json:"quantity"`
	Modifiers   []any     `json:"modifiers"`
	Notes       string    `json:"notes"`
	Status      string    `json:"status"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type CreateStationInput struct {
	BranchID  *uuid.UUID `json:"branch_id"`
	Name      string     `json:"name"`
	Code      string     `json:"code"`
	SortOrder int        `json:"sort_order"`
}

type UpdateStationInput struct {
	Name      *string `json:"name,omitempty"`
	Code      *string `json:"code,omitempty"`
	SortOrder *int    `json:"sort_order,omitempty"`
	Active    *bool   `json:"active,omitempty"`
}

type AssignItemInput struct {
	ItemID    uuid.UUID `json:"item_id"`
	StationID uuid.UUID `json:"station_id"`
}

type UpdateTicketStatusInput struct {
	Status string `json:"status"`
}

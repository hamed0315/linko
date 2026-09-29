
package order

import (
	"time"

	"github.com/google/uuid"
)

type Order struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	SessionID   uuid.UUID  `json:"session_id"`
	OrderNumber int        `json:"order_number"`
	Status      string     `json:"status"`
	Subtotal    int64      `json:"subtotal"`
	Total       int64      `json:"total"`
	CustomerID  *uuid.UUID `json:"customer_id"`
	Notes       string     `json:"notes"`
	PlacedAt    time.Time  `json:"placed_at"`
	ConfirmedAt *time.Time `json:"confirmed_at"`
	ServedAt    *time.Time `json:"served_at"`
	CancelledAt *time.Time `json:"cancelled_at"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
	Items       []Item     `json:"items,omitempty"`
}

type Item struct {
	ID             uuid.UUID `json:"id"`
	TenantID       uuid.UUID `json:"tenant_id"`
	OrderID        uuid.UUID `json:"order_id"`
	ItemID         uuid.UUID `json:"item_id"`
	ItemName       string    `json:"item_name"`
	Quantity       int       `json:"quantity"`
	UnitPrice      int64     `json:"unit_price"`
	Modifiers      []any     `json:"modifiers"`
	ModifiersPrice int64     `json:"modifiers_price"`
	LineTotal      int64     `json:"line_total"`
	Status         string    `json:"status"`
	Notes          string    `json:"notes"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type CreateOrderInput struct {
	SessionID uuid.UUID       `json:"session_id"`
	Notes     string          `json:"notes"`
	Items     []CreateItemIn  `json:"items"`
}

type CreateItemIn struct {
	ItemID    uuid.UUID `json:"item_id"`
	Quantity  int       `json:"quantity"`
	Modifiers []any     `json:"modifiers"`
	Notes     string    `json:"notes"`
}

type UpdateOrderStatusInput struct {
	Status string `json:"status"`
}

type UpdateItemStatusInput struct {
	Status string `json:"status"`
}

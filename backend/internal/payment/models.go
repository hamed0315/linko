
package payment

import (
	"time"

	"github.com/google/uuid"
)

type Payment struct {
	ID        uuid.UUID  `json:"id"`
	TenantID  uuid.UUID  `json:"tenant_id"`
	SessionID uuid.UUID  `json:"session_id"`
	OrderID   *uuid.UUID `json:"order_id"`
	Amount    int64      `json:"amount"`
	Method    string     `json:"method"`
	Status    string     `json:"status"`
	Reference string     `json:"reference"`
	Notes     string     `json:"notes"`
	PaidBy    string     `json:"paid_by"`
	PaidAt    time.Time  `json:"paid_at"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
}

type Bill struct {
	ID            uuid.UUID  `json:"id"`
	TenantID      uuid.UUID  `json:"tenant_id"`
	SessionID     uuid.UUID  `json:"session_id"`
	Subtotal      int64      `json:"subtotal"`
	Discount      int64      `json:"discount"`
	TaxAmount     int64      `json:"tax_amount"`
	ServiceCharge int64      `json:"service_charge"`
	Total         int64      `json:"total"`
	PaidAmount    int64      `json:"paid_amount"`
	Status        string     `json:"status"`
	ClosedAt      *time.Time `json:"closed_at"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

type BillView struct {
	Bill
	Payments []Payment `json:"payments"`
	Orders   []any     `json:"orders"`
}

type CreatePaymentInput struct {
	SessionID uuid.UUID  `json:"session_id"`
	OrderID   *uuid.UUID `json:"order_id"`
	Amount    int64      `json:"amount"`
	Method    string     `json:"method"`
	Reference string     `json:"reference"`
	Notes     string     `json:"notes"`
	PaidBy    string     `json:"paid_by"`
}

type CalculateBillInput struct {
	SessionID     uuid.UUID `json:"session_id"`
	Discount      int64     `json:"discount"`
	TaxRateBps    int       `json:"tax_rate_bps"`
	ServiceRateBps int      `json:"service_rate_bps"`
}

type SplitBillInput struct {
	SessionID uuid.UUID        `json:"session_id"`
	Method    string           `json:"method"`
	Splits    []SplitPart      `json:"splits"`
}

type SplitPart struct {
	Amount    int64  `json:"amount"`
	PaidBy    string `json:"paid_by"`
	Reference string `json:"reference"`
	Notes     string `json:"notes"`
}

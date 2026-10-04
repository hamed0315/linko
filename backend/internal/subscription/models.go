
package subscription

import (
	"time"

	"github.com/google/uuid"
)

type Plan struct {
	ID          uuid.UUID `json:"id"`
	Name        string    `json:"name"`
	Slug        string    `json:"slug"`
	Description string    `json:"description"`
	Price       int64     `json:"price"`
	VatRateBps  int       `json:"vat_rate_bps"`
	Months      int       `json:"months"`
	MaxTables   int       `json:"max_tables"`
	MaxItems    int       `json:"max_items"`
	MaxBranches int       `json:"max_branches"`
	Features    []string  `json:"features"`
	SortOrder   int       `json:"sort_order"`
	Active      bool      `json:"active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type Subscription struct {
	ID         uuid.UUID  `json:"id"`
	TenantID   uuid.UUID  `json:"tenant_id"`
	PlanID     uuid.UUID  `json:"plan_id"`
	PlanName   string     `json:"plan_name"`
	PlanPrice  int64      `json:"plan_price"`
	Months     int        `json:"months"`
	StartedAt  time.Time  `json:"started_at"`
	ExpiresAt  time.Time  `json:"expires_at"`
	Status     string     `json:"status"`
	CancelledAt *time.Time `json:"cancelled_at"`
	CreatedAt  time.Time  `json:"created_at"`
	UpdatedAt  time.Time  `json:"updated_at"`
}

type ManualPayment struct {
	ID              uuid.UUID  `json:"id"`
	TenantID        uuid.UUID  `json:"tenant_id"`
	PlanID          uuid.UUID  `json:"plan_id"`
	PlanName        string     `json:"plan_name"`
	Months          int        `json:"months"`
	Amount          int64      `json:"amount"`
	VatAmount       int64      `json:"vat_amount"`
	TotalAmount     int64      `json:"total_amount"`
	TrackingCode    string     `json:"tracking_code"`
	CardNumber      string     `json:"card_number"`
	ReceiptURL      string     `json:"receipt_url"`
	Note            string     `json:"note"`
	Status          string     `json:"status"`
	ApprovedBy      *uuid.UUID `json:"approved_by"`
	ApprovedAt      *time.Time `json:"approved_at"`
	RejectionReason string     `json:"rejection_reason"`
	SubscriptionID  *uuid.UUID `json:"subscription_id"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

type SubmitPaymentInput struct {
	PlanID       uuid.UUID `json:"plan_id"`
	TrackingCode string    `json:"tracking_code"`
	ReceiptURL   string    `json:"receipt_url"`
	Note         string    `json:"note"`
}

type ApprovePaymentInput struct {
	AdminNote string `json:"admin_note"`
}

type RejectPaymentInput struct {
	Reason string `json:"reason"`
}

type StatusResponse struct {
	Active       bool          `json:"active"`
	Subscription *Subscription `json:"subscription,omitempty"`
	DaysLeft     int           `json:"days_left"`
	Plan         *Plan         `json:"plan,omitempty"`
}

type PendingPaymentInfo struct {
	CardNumber   string `json:"card_number"`
	CardHolder   string `json:"card_holder"`
	BankName     string `json:"bank_name"`
	TrackingCode string `json:"tracking_code"`
}

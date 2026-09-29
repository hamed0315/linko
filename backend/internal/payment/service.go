
package payment

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/audit"
)

var validMethods = map[string]bool{
	"cash":   true,
	"card":   true,
	"online": true,
	"wallet": true,
	"crypto": true,
	"other":  true,
}

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) CalculateBill(ctx context.Context, tenantID, userID uuid.UUID, in CalculateBillInput) (*Bill, error) {
	if in.SessionID == uuid.Nil {
		return nil, errors.New("session_id required")
	}
	if in.Discount < 0 {
		in.Discount = 0
	}
	if in.TaxRateBps < 0 {
		in.TaxRateBps = 0
	}
	if in.ServiceRateBps < 0 {
		in.ServiceRateBps = 0
	}
	b, err := s.repo.CalculateBill(ctx, tenantID, userID, in.SessionID, in.Discount, in.TaxRateBps, in.ServiceRateBps)
	if err != nil {
		return nil, err
	}
	return b, nil
}

func (s *Service) GetBill(ctx context.Context, tenantID, sessionID uuid.UUID) (*BillView, error) {
	b, err := s.repo.GetBillBySession(ctx, tenantID, sessionID)
	if err != nil {
		return nil, err
	}
	pays, err := s.repo.ListPaymentsBySession(ctx, tenantID, sessionID)
	if err != nil {
		return nil, err
	}
	return &BillView{Bill: *b, Payments: pays, Orders: []any{}}, nil
}

func (s *Service) AddPayment(ctx context.Context, tenantID, userID uuid.UUID, in CreatePaymentInput) (*Bill, error) {
	if in.SessionID == uuid.Nil {
		return nil, errors.New("session_id required")
	}
	if in.Amount <= 0 {
		return nil, errors.New("amount must be positive")
	}
	method := strings.ToLower(strings.TrimSpace(in.Method))
	if !validMethods[method] {
		return nil, ErrInvalidMethod
	}
	in.Method = method

	b, err := s.repo.AddPayment(ctx, tenantID, userID, in)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, tenantID, userID, "payment.add", "session", in.SessionID)
	return b, nil
}

func (s *Service) SplitBill(ctx context.Context, tenantID, userID uuid.UUID, in SplitBillInput) (*Bill, error) {
	if in.SessionID == uuid.Nil {
		return nil, errors.New("session_id required")
	}
	if len(in.Splits) == 0 {
		return nil, errors.New("splits required")
	}

	method := strings.ToLower(strings.TrimSpace(in.Method))
	if !validMethods[method] {
		return nil, ErrInvalidMethod
	}

	bill, err := s.repo.GetBillBySession(ctx, tenantID, in.SessionID)
	if err != nil {
		return nil, err
	}
	if bill.Status == "paid" {
		return nil, ErrBillClosed
	}

	var total int64
	for _, sp := range in.Splits {
		if sp.Amount <= 0 {
			return nil, errors.New("each split must be positive")
		}
		total += sp.Amount
	}

	remaining := bill.Total - bill.PaidAmount
	if total > remaining {
		return nil, ErrAmountMismatch
	}

	var last *Bill
	for _, sp := range in.Splits {
		b, err := s.repo.AddPayment(ctx, tenantID, userID, CreatePaymentInput{
			SessionID: in.SessionID,
			Amount:    sp.Amount,
			Method:    method,
			Reference: sp.Reference,
			Notes:     sp.Notes,
			PaidBy:    sp.PaidBy,
		})
		if err != nil {
			return nil, err
		}
		last = b
	}
	s.logAudit(ctx, tenantID, userID, "bill.split", "session", in.SessionID)
	return last, nil
}

func (s *Service) ListBills(ctx context.Context, tenantID uuid.UUID, status string) ([]Bill, error) {
	return s.repo.ListBills(ctx, tenantID, status)
}

func (s *Service) logAudit(ctx context.Context, tenantID, userID uuid.UUID, action, resource string, resourceID uuid.UUID) {
	if s.audit == nil {
		return
	}
	_ = s.audit.Log(ctx, tenantID, audit.Entry{
		ActorType:    "user",
		ActorID:      &userID,
		Action:       action,
		ResourceType: resource,
		ResourceID:   &resourceID,
	})
}

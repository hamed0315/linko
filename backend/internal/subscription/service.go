
package subscription

import (
	"context"
	"errors"
	"fmt"
	"math/rand"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/audit"
)

const (
	DefaultCardNumber = "6037-XXXX-XXXX-XXXX"
	DefaultCardHolder = "حامد ..."
	DefaultBankName   = "بانک ملی"
)

type Service struct {
	repo  *Repository
	audit *audit.Service
}

func NewService(repo *Repository, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, audit: auditSvc}
}

func (s *Service) ListPlans(ctx context.Context) ([]Plan, error) {
	return s.repo.ListPlans(ctx)
}

func (s *Service) GetPlan(ctx context.Context, id uuid.UUID) (*Plan, error) {
	return s.repo.GetPlan(ctx, id)
}

func (s *Service) GetStatus(ctx context.Context, tenantID uuid.UUID) (*StatusResponse, error) {
	sub, err := s.repo.GetActiveSubscription(ctx, tenantID)
	if err != nil {
		if errors.Is(err, ErrSubscriptionNone) {
			return &StatusResponse{Active: false, DaysLeft: 0}, nil
		}
		return nil, err
	}

	days := int(time.Until(sub.ExpiresAt).Hours() / 24)
	if days < 0 {
		days = 0
	}

	plan, _ := s.repo.GetPlan(ctx, sub.PlanID)

	return &StatusResponse{
		Active:       true,
		Subscription: sub,
		DaysLeft:     days,
		Plan:         plan,
	}, nil
}

func (s *Service) SubmitPayment(ctx context.Context, tenantID uuid.UUID, in SubmitPaymentInput) (*ManualPayment, error) {
	if in.PlanID == uuid.Nil {
		return nil, errors.New("plan_id required")
	}
	if strings.TrimSpace(in.TrackingCode) == "" {
		return nil, errors.New("کد پیگیری الزامی است")
	}

	plan, err := s.repo.GetPlan(ctx, in.PlanID)
	if err != nil {
		return nil, err
	}

	amount := plan.Price * int64(plan.Months)
	vatAmount := amount * int64(plan.VatRateBps) / 10000
	total := amount + vatAmount

	p := &ManualPayment{
		TenantID:     tenantID,
		PlanID:       plan.ID,
		PlanName:     plan.Name,
		Months:       plan.Months,
		Amount:       amount,
		VatAmount:    vatAmount,
		TotalAmount:  total,
		TrackingCode: strings.TrimSpace(in.TrackingCode),
		ReceiptURL:   in.ReceiptURL,
		Note:         in.Note,
	}

	if err := s.repo.CreatePayment(ctx, tenantID, p); err != nil {
		return nil, err
	}

	s.logAudit(ctx, tenantID, "payment.submit", p.ID)
	return p, nil
}

func (s *Service) GetPayment(ctx context.Context, tenantID, id uuid.UUID) (*ManualPayment, error) {
	return s.repo.GetPayment(ctx, tenantID, id)
}

func (s *Service) ListMyPayments(ctx context.Context, tenantID uuid.UUID) ([]ManualPayment, error) {
	return s.repo.ListMyPayments(ctx, tenantID)
}

func (s *Service) ListPendingPayments(ctx context.Context) ([]ManualPayment, error) {
	return s.repo.ListPendingPayments(ctx)
}

func (s *Service) ApprovePayment(ctx context.Context, paymentID, adminID uuid.UUID) (*Subscription, error) {
	sub, err := s.repo.ApprovePayment(ctx, paymentID, adminID, DefaultCardNumber)
	if err != nil {
		return nil, err
	}
	s.logAudit(ctx, sub.TenantID, "payment.approve", paymentID)
	return sub, nil
}

func (s *Service) RejectPayment(ctx context.Context, paymentID, adminID uuid.UUID, reason string) error {
	if strings.TrimSpace(reason) == "" {
		return errors.New("دلیل رد الزامی است")
	}
	if err := s.repo.RejectPayment(ctx, paymentID, adminID, reason); err != nil {
		return err
	}
	s.logAudit(ctx, uuid.Nil, "payment.reject", paymentID)
	return nil
}

func (s *Service) GetPaymentInfo() *PendingPaymentInfo {
	return &PendingPaymentInfo{
		CardNumber: DefaultCardNumber,
		CardHolder: DefaultCardHolder,
		BankName:   DefaultBankName,
	}
}

func (s *Service) GenerateTrackingCode() string {
	now := time.Now()
	return fmt.Sprintf("LNK-%d%02d%02d-%d",
		now.Year(), now.Month(), now.Day(),
		rand.Intn(9000)+1000,
	)
}

func (s *Service) logAudit(ctx context.Context, tenantID uuid.UUID, action string, resourceID uuid.UUID) {
	if s.audit == nil || tenantID == uuid.Nil {
		return
	}
	_ = s.audit.Log(ctx, tenantID, audit.Entry{
		ActorType:    "user",
		Action:       action,
		ResourceType: "payment",
		ResourceID:   &resourceID,
	})
}

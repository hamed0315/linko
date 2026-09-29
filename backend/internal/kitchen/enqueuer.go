
package kitchen

import (
	"context"

	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/order"
)

type Enqueuer struct {
	svc *Service
}

func NewEnqueuer(svc *Service) *Enqueuer {
	return &Enqueuer{svc: svc}
}

func (e *Enqueuer) EnqueueOrder(ctx context.Context, tenantID, orderID, sessionID uuid.UUID, branchID *uuid.UUID, tableNumber string, items []order.KitchenEnqueueItem) error {
	kItems := make([]EnqueueItem, 0, len(items))
	for _, it := range items {
		kItems = append(kItems, EnqueueItem{
			OrderItemID: it.OrderItemID,
			ItemID:      it.ItemID,
			ItemName:    it.ItemName,
			Quantity:    it.Quantity,
			Modifiers:   it.Modifiers,
			Notes:       it.Notes,
		})
	}
	return e.svc.EnqueueOrder(ctx, tenantID, orderID, sessionID, branchID, tableNumber, kItems)
}

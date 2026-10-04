
package business

import (
	"time"

	"github.com/google/uuid"
)

type BusinessType struct {
	ID          uuid.UUID `json:"id"`
	Slug        string    `json:"slug"`
	Name        string    `json:"name"`
	Icon        string    `json:"icon"`
	Description string    `json:"description"`
	Enabled     bool      `json:"enabled"`
	SortOrder   int       `json:"sort_order"`
}

type Business struct {
	ID             uuid.UUID  `json:"id"`
	OwnerUserID    *uuid.UUID `json:"owner_user_id"`
	BusinessTypeID uuid.UUID  `json:"business_type_id"`
	TypeSlug       string     `json:"type_slug"`
	TypeName       string     `json:"type_name"`
	TypeIcon       string     `json:"type_icon"`
	Name           string     `json:"name"`
	Slug           string     `json:"slug"`
	Status         string     `json:"status"`
	Plan           string     `json:"plan"`
	OwnerEmail     string     `json:"owner_email"`
	CreatedAt      time.Time  `json:"created_at"`
	UpdatedAt      time.Time  `json:"updated_at"`
}

type CreateBusinessInput struct {
	BusinessTypeID uuid.UUID `json:"business_type_id"`
	Name           string    `json:"name"`
	Slug           string    `json:"slug"`
}

type UpdateBusinessInput struct {
	Name *string `json:"name,omitempty"`
}

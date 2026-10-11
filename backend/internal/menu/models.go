
package menu

import (
	"time"

	"github.com/google/uuid"
)

type Category struct {
	ID          uuid.UUID  `json:"id"`
	TenantID    uuid.UUID  `json:"tenant_id"`
	ParentID    *uuid.UUID `json:"parent_id"`
	Name        string     `json:"name"`
	Description string     `json:"description"`
	SortOrder   int        `json:"sort_order"`
	Active      bool       `json:"active"`
	IconEmoji   *string    `json:"icon_emoji"`
	Icon3DURL   *string    `json:"icon_3d_url"`
	IconType    string     `json:"icon_type"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type Item struct {
	ID          uuid.UUID `json:"id"`
	TenantID    uuid.UUID `json:"tenant_id"`
	CategoryID  uuid.UUID `json:"category_id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Price       int64     `json:"price"`
	ImageURL    string    `json:"image_url"`
	Available   bool      `json:"available"`
	SortOrder   int       `json:"sort_order"`
	Calories    *int      `json:"calories"`
	PrepMinutes *int      `json:"prep_minutes"`
	Tags        []string  `json:"tags"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type ModifierGroup struct {
	ID        uuid.UUID  `json:"id"`
	TenantID  uuid.UUID  `json:"tenant_id"`
	ItemID    uuid.UUID  `json:"item_id"`
	Name      string     `json:"name"`
	MinSelect int        `json:"min_select"`
	MaxSelect int        `json:"max_select"`
	Required  bool       `json:"required"`
	SortOrder int        `json:"sort_order"`
	Modifiers []Modifier `json:"modifiers,omitempty"`
	CreatedAt time.Time  `json:"created_at"`
}

type Modifier struct {
	ID         uuid.UUID `json:"id"`
	TenantID   uuid.UUID `json:"tenant_id"`
	GroupID    uuid.UUID `json:"group_id"`
	Name       string    `json:"name"`
	PriceDelta int64     `json:"price_delta"`
	Available  bool      `json:"available"`
	SortOrder  int       `json:"sort_order"`
	CreatedAt  time.Time `json:"created_at"`
}

type ItemWithModifiers struct {
	Item
	ModifierGroups []ModifierGroup `json:"modifier_groups"`
}

type CreateCategoryInput struct {
	ParentID    *uuid.UUID `json:"parent_id"`
	Name        string     `json:"name"`
	Description string     `json:"description"`
	SortOrder   int        `json:"sort_order"`
	IconEmoji   string     `json:"icon_emoji,omitempty"`
	Icon3dUrl   string     `json:"icon_3d_url,omitempty"`
	IconType    string     `json:"icon_type,omitempty"`
}

type UpdateCategoryInput struct {
	Name        *string `json:"name,omitempty"`
	Description *string `json:"description,omitempty"`
	SortOrder   *int    `json:"sort_order,omitempty"`
	Active      *bool   `json:"active,omitempty"`
	IconEmoji   *string `json:"icon_emoji,omitempty"`
	Icon3dUrl   *string `json:"icon_3d_url,omitempty"`
	IconType    *string `json:"icon_type,omitempty"`
}

type CreateItemInput struct {
	CategoryID  uuid.UUID `json:"category_id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Price       int64     `json:"price"`
	ImageURL    string    `json:"image_url"`
	SortOrder   int       `json:"sort_order"`
	Calories    *int      `json:"calories"`
	PrepMinutes *int      `json:"prep_minutes"`
	Tags        []string  `json:"tags"`
}

type UpdateItemInput struct {
	CategoryID  *uuid.UUID `json:"category_id,omitempty"`
	Name        *string    `json:"name,omitempty"`
	Description *string    `json:"description,omitempty"`
	Price       *int64     `json:"price,omitempty"`
	ImageURL    *string    `json:"image_url,omitempty"`
	Available   *bool      `json:"available,omitempty"`
	SortOrder   *int       `json:"sort_order,omitempty"`
	Calories    *int       `json:"calories,omitempty"`
	PrepMinutes *int       `json:"prep_minutes,omitempty"`
	Tags        []string   `json:"tags,omitempty"`
}

type CreateModifierGroupInput struct {
	ItemID    uuid.UUID `json:"item_id"`
	Name      string    `json:"name"`
	MinSelect int       `json:"min_select"`
	MaxSelect int       `json:"max_select"`
	Required  bool      `json:"required"`
	SortOrder int       `json:"sort_order"`
}

type CreateModifierInput struct {
	GroupID    uuid.UUID `json:"group_id"`
	Name       string    `json:"name"`
	PriceDelta int64     `json:"price_delta"`
	SortOrder  int       `json:"sort_order"`
}

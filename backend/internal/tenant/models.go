
package tenant

import (
	"time"

	"github.com/google/uuid"
)

type Tenant struct {
	ID         uuid.UUID `json:"id"`
	Name       string    `json:"name"`
	Slug       string    `json:"slug"`
	Type       string    `json:"type"`
	Plan       string    `json:"plan"`
	Status     string    `json:"status"`
	OwnerEmail string    `json:"owner_email"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type Branch struct {
	ID        uuid.UUID `json:"id"`
	TenantID  uuid.UUID `json:"tenant_id"`
	Name      string    `json:"name"`
	Address   string    `json:"address"`
	Phone     string    `json:"phone"`
	Timezone  string    `json:"timezone"`
	IsDefault bool      `json:"is_default"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type CreateTenantInput struct {
	Name       string `json:"name"`
	Slug       string `json:"slug"`
	Type       string `json:"type"`
	OwnerEmail string `json:"owner_email"`
	BranchName string `json:"branch_name"`
}

type UpdateTenantInput struct {
	// اطلاعات پایه
	Name     *string `json:"name,omitempty"`
	NameEn   *string `json:"name_en,omitempty"`
	Slug     *string `json:"slug,omitempty"`
	Tagline  *string `json:"tagline,omitempty"`

	// پلن و وضعیت (فقط ادمین)
	Plan   *string `json:"plan,omitempty"`
	Status *string `json:"status,omitempty"`

	// ظاهر
	AccentColor *string `json:"accent_color,omitempty"`
	FontFamily  *string `json:"font_family,omitempty"`
	LogoUrl     *string `json:"logo_url,omitempty"`
	NameStyle   *string `json:"name_style,omitempty"`

	// تماس
	PhonePublic   *string `json:"phone_public,omitempty"`
	AddressPublic *string `json:"address_public,omitempty"`
	Latitude      *float64 `json:"latitude,omitempty"`
	Longitude     *float64 `json:"longitude,omitempty"`

	// شبکه‌های اجتماعی
	InstagramUrl *string `json:"instagram_url,omitempty"`
	TelegramUrl  *string `json:"telegram_url,omitempty"`
	WhatsappUrl  *string `json:"whatsapp_url,omitempty"`
	BaleUrl      *string `json:"bale_url,omitempty"`
	XUrl         *string `json:"x_url,omitempty"`
}

type CreateBranchInput struct {
	Name      string `json:"name"`
	Address   string `json:"address"`
	Phone     string `json:"phone"`
	IsDefault bool   `json:"is_default"`
}

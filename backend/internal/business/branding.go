
package business

import "github.com/google/uuid"

type Branding struct {
	ID              uuid.UUID `json:"id"`
	Name            string    `json:"name"`
	NameEn          *string   `json:"name_en"`
	Slug            string    `json:"slug"`
	BusinessType    string    `json:"business_type"`
	LogoURL         *string   `json:"logo_url"`
	CoverURL        *string   `json:"cover_url"`
	Tagline         *string   `json:"tagline"`
	AccentColor     string    `json:"accent_color"`
	FontFamily      string    `json:"font_family"`
	NameStyle       string    `json:"name_style"`
	LoadingType     string    `json:"loading_type"`

	// تماس و موقعیت
	AddressPublic   *string  `json:"address_public"`
	PhonePublic     *string  `json:"phone_public"`
	Latitude        *float64 `json:"latitude"`
	Longitude       *float64 `json:"longitude"`

	// شبکه‌های اجتماعی
	InstagramURL    *string `json:"instagram_url"`
	TelegramURL     *string `json:"telegram_url"`
	WhatsappURL     *string `json:"whatsapp_url"`
	BaleURL         *string `json:"bale_url"`
	XURL            *string `json:"x_url"`

	ShowFooterBrand bool `json:"show_footer_brand"`
}

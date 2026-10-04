
package business

import (
	"context"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/rsaas/backend/internal/httputil"
)

type FullMenuResponse struct {
	Business   Branding        `json:"business"`
	Categories []MenuCategory  `json:"categories"`
	Items      []MenuItem      `json:"items"`
}

type MenuCategory struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Slug        string  `json:"slug"`
	Description string  `json:"description"`
	SortOrder   int     `json:"sort_order"`
	ItemCount   int     `json:"item_count"`
	IconEmoji   *string `json:"icon_emoji"`
	Icon3DURL   *string `json:"icon_3d_url"`
	IconType    string  `json:"icon_type"`
}

type MenuItem struct {
	ID          string   `json:"id"`
	CategoryID  string   `json:"category_id"`
	Name        string   `json:"name"`
	Description string   `json:"description"`
	Price       int64    `json:"price"`
	ImageURL    *string  `json:"image_url"`
	Available   bool     `json:"available"`
	Tags        []string `json:"tags"`
}

func (h *Handler) fullMenu(w http.ResponseWriter, r *http.Request) {
	slug := chi.URLParam(r, "slug")
	if slug == "" {
		httputil.BadRequest(w, "invalid_slug", "slug required")
		return
	}

	branding, err := h.svc.GetBrandingBySlug(r.Context(), slug)
	if err != nil {
		if err == ErrBusinessNotFound {
			httputil.NotFound(w, "not_found", "business not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}

	cats, items, err := h.svc.GetFullMenu(r.Context(), branding.ID.String())
	if err != nil {
		httputil.Internal(w, "menu_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, FullMenuResponse{
		Business:   *branding,
		Categories: cats,
		Items:      items,
	})
}

func (s *Service) GetFullMenu(ctx context.Context, tenantID string) ([]MenuCategory, []MenuItem, error) {
	return s.repo.GetFullMenu(ctx, tenantID)
}


package blog

import (
	"context"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/database"
	"github.com/rsaas/backend/internal/httputil"
)

type Handler struct {
	pg *database.Postgres
}

func NewHandler(pg *database.Postgres) *Handler {
	return &Handler{pg: pg}
}

func (h *Handler) PublicRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/posts", h.listPosts)
	r.Get("/posts/{slug}", h.getPost)
	r.Get("/categories", h.listCategories)
	r.Get("/popular", h.popularPosts)
	return r
}

func systemSession() database.TenantSession {
	return database.TenantSession{
		UserID: "00000000-0000-0000-0000-000000000000",
		Role:   "system",
		Bypass: true,
	}
}

func (h *Handler) listPosts(w http.ResponseWriter, r *http.Request) {
	limit := 20
	if l := r.URL.Query().Get("limit"); l != "" {
		if n, err := strconv.Atoi(l); err == nil && n > 0 && n <= 100 {
			limit = n
		}
	}
	offset := 0
	if o := r.URL.Query().Get("offset"); o != "" {
		if n, err := strconv.Atoi(o); err == nil && n >= 0 {
			offset = n
		}
	}
	categorySlug := r.URL.Query().Get("category")

	var posts []Post
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		q := `
			SELECT p.id::text, p.slug, p.title, COALESCE(p.excerpt,''),
			       COALESCE(p.cover_image,''), p.category_id::text,
			       COALESCE(c.slug,''), COALESCE(c.name,''),
			       COALESCE(p.tags, '{}'), p.status, p.views, p.read_time,
			       COALESCE(p.seo_title,''), COALESCE(p.seo_description,''),
			       p.author_name,
			       COALESCE(p.published_at::text, ''),
			       p.created_at::text, p.updated_at::text
			FROM blog_posts p
			LEFT JOIN blog_categories c ON c.id = p.category_id
			WHERE p.status = 'published'
		`
		args := []any{}
		if categorySlug != "" {
			q += ` AND c.slug = $1`
			args = append(args, categorySlug)
			q += ` ORDER BY p.published_at DESC NULLS LAST LIMIT $2 OFFSET $3`
			args = append(args, limit, offset)
		} else {
			q += ` ORDER BY p.published_at DESC NULLS LAST LIMIT $1 OFFSET $2`
			args = append(args, limit, offset)
		}

		rs, err := tx.Query(context.Background(), q, args...)
		if err != nil {
			return err
		}
		defer rs.Close()

		for rs.Next() {
			var p Post
			var catID *string
			if err := rs.Scan(&p.ID, &p.Slug, &p.Title, &p.Excerpt,
				&p.CoverImage, &catID, &p.CategorySlug, &p.CategoryName,
				&p.Tags, &p.Status, &p.Views, &p.ReadTime,
				&p.SEOTitle, &p.SEODescription, &p.AuthorName,
				&p.PublishedAt, &p.CreatedAt, &p.UpdatedAt); err != nil {
				return err
			}
			p.CategoryID = catID
			posts = append(posts, p)
		}
		return nil
	})
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	if posts == nil {
		posts = []Post{}
	}
	httputil.JSON(w, http.StatusOK, posts)
}

func (h *Handler) getPost(w http.ResponseWriter, r *http.Request) {
	slug := chi.URLParam(r, "slug")
	if slug == "" {
		httputil.BadRequest(w, "slug_required", "slug لازم است")
		return
	}

	var p Post
	var catID *string
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			SELECT p.id::text, p.slug, p.title, COALESCE(p.excerpt,''),
			       p.content, COALESCE(p.cover_image,''), p.category_id::text,
			       COALESCE(c.slug,''), COALESCE(c.name,''),
			       COALESCE(p.tags, '{}'), p.status, p.views, p.read_time,
			       COALESCE(p.seo_title,''), COALESCE(p.seo_description,''),
			       p.author_name,
			       COALESCE(p.published_at::text, ''),
			       p.created_at::text, p.updated_at::text
			FROM blog_posts p
			LEFT JOIN blog_categories c ON c.id = p.category_id
			WHERE p.slug = $1 AND p.status = 'published'
		`
		return tx.QueryRow(context.Background(), q, slug).Scan(
			&p.ID, &p.Slug, &p.Title, &p.Excerpt, &p.Content,
			&p.CoverImage, &catID, &p.CategorySlug, &p.CategoryName,
			&p.Tags, &p.Status, &p.Views, &p.ReadTime,
			&p.SEOTitle, &p.SEODescription, &p.AuthorName,
			&p.PublishedAt, &p.CreatedAt, &p.UpdatedAt,
		)
	})
	if err != nil {
		if err == pgx.ErrNoRows {
			httputil.NotFound(w, "post_not_found", "مقاله پیدا نشد")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	p.CategoryID = catID

	// Increment views (async, ignore errors)
	_ = h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		_, _ = tx.Exec(context.Background(),
			"UPDATE blog_posts SET views = views + 1 WHERE slug = $1", slug)
		return nil
	})

	httputil.JSON(w, http.StatusOK, p)
}

func (h *Handler) listCategories(w http.ResponseWriter, r *http.Request) {
	var cats []Category
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			SELECT id::text, slug, name, COALESCE(description,''), sort_order
			FROM blog_categories
			ORDER BY sort_order ASC
		`
		rs, err := tx.Query(context.Background(), q)
		if err != nil {
			return err
		}
		defer rs.Close()
		for rs.Next() {
			var c Category
			if err := rs.Scan(&c.ID, &c.Slug, &c.Name, &c.Description, &c.SortOrder); err != nil {
				return err
			}
			cats = append(cats, c)
		}
		return nil
	})
	if err != nil {
		httputil.Internal(w, "list_categories_failed", err.Error())
		return
	}
	if cats == nil {
		cats = []Category{}
	}
	httputil.JSON(w, http.StatusOK, cats)
}

func (h *Handler) popularPosts(w http.ResponseWriter, r *http.Request) {
	var posts []Post
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			SELECT p.id::text, p.slug, p.title, COALESCE(p.excerpt,''),
			       COALESCE(p.cover_image,''), p.category_id::text,
			       COALESCE(c.slug,''), COALESCE(c.name,''),
			       COALESCE(p.tags, '{}'), p.status, p.views, p.read_time,
			       COALESCE(p.seo_title,''), COALESCE(p.seo_description,''),
			       p.author_name,
			       COALESCE(p.published_at::text, ''),
			       p.created_at::text, p.updated_at::text
			FROM blog_posts p
			LEFT JOIN blog_categories c ON c.id = p.category_id
			WHERE p.status = 'published'
			ORDER BY p.views DESC
			LIMIT 5
		`
		rs, err := tx.Query(context.Background(), q)
		if err != nil {
			return err
		}
		defer rs.Close()
		for rs.Next() {
			var p Post
			var catID *string
			if err := rs.Scan(&p.ID, &p.Slug, &p.Title, &p.Excerpt,
				&p.CoverImage, &catID, &p.CategorySlug, &p.CategoryName,
				&p.Tags, &p.Status, &p.Views, &p.ReadTime,
				&p.SEOTitle, &p.SEODescription, &p.AuthorName,
				&p.PublishedAt, &p.CreatedAt, &p.UpdatedAt); err != nil {
				return err
			}
			p.CategoryID = catID
			posts = append(posts, p)
		}
		return nil
	})
	if err != nil {
		httputil.Internal(w, "popular_failed", err.Error())
		return
	}
	if posts == nil {
		posts = []Post{}
	}
	httputil.JSON(w, http.StatusOK, posts)
}

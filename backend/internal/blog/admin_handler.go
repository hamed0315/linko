
package blog

import (
	"context"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/httputil"
)

func (h *Handler) AdminRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/posts", h.adminListPosts)
	r.Post("/posts", h.createPost)
	r.Get("/posts/{id}", h.adminGetPost)
	r.Patch("/posts/{id}", h.updatePost)
	r.Delete("/posts/{id}", h.deletePost)
	r.Get("/categories", h.listCategories)
	return r
}

type PostInput struct {
	Slug           string   `json:"slug"`
	Title          string   `json:"title"`
	Excerpt        string   `json:"excerpt"`
	Content        string   `json:"content"`
	CoverImage     string   `json:"cover_image"`
	CategoryID     string   `json:"category_id"`
	Tags           []string `json:"tags"`
	Status         string   `json:"status"`
	ReadTime       int      `json:"read_time"`
	SEOTitle       string   `json:"seo_title"`
	SEODescription string   `json:"seo_description"`
	AuthorName     string   `json:"author_name"`
}

func (h *Handler) adminListPosts(w http.ResponseWriter, r *http.Request) {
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
			ORDER BY p.created_at DESC
			LIMIT 200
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
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	if posts == nil {
		posts = []Post{}
	}
	httputil.JSON(w, http.StatusOK, posts)
}

func (h *Handler) adminGetPost(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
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
			WHERE p.id::text = $1
		`
		return tx.QueryRow(context.Background(), q, id).Scan(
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
	httputil.JSON(w, http.StatusOK, p)
}

func (h *Handler) createPost(w http.ResponseWriter, r *http.Request) {
	var in PostInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	in.Title = strings.TrimSpace(in.Title)
	in.Slug = strings.TrimSpace(in.Slug)
	in.Content = strings.TrimSpace(in.Content)

	if in.Title == "" {
		httputil.BadRequest(w, "title_required", "عنوان لازم است")
		return
	}
	if in.Slug == "" {
		httputil.BadRequest(w, "slug_required", "slug لازم است")
		return
	}
	if in.Content == "" {
		httputil.BadRequest(w, "content_required", "محتوا لازم است")
		return
	}
	if in.Status == "" {
		in.Status = "draft"
	}
	if in.ReadTime == 0 {
		in.ReadTime = 5
	}
	if in.AuthorName == "" {
		in.AuthorName = "تیم QRMenu"
	}

	var catID *string
	if in.CategoryID != "" {
		catID = &in.CategoryID
	}

	var publishedAt *time.Time
	if in.Status == "published" {
		now := time.Now()
		publishedAt = &now
	}

	var newID string
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			INSERT INTO blog_posts (
				slug, title, excerpt, content, cover_image, category_id,
				tags, status, read_time, seo_title, seo_description,
				author_name, published_at
			) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
			RETURNING id::text
		`
		return tx.QueryRow(context.Background(), q,
			in.Slug, in.Title, in.Excerpt, in.Content, in.CoverImage, catID,
			in.Tags, in.Status, in.ReadTime, in.SEOTitle, in.SEODescription,
			in.AuthorName, publishedAt,
		).Scan(&newID)
	})
	if err != nil {
		httputil.Internal(w, "create_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusCreated, map[string]any{
		"id":      newID,
		"success": true,
	})
}

func (h *Handler) updatePost(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	var in PostInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	var catID *string
	if in.CategoryID != "" {
		catID = &in.CategoryID
	}

	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			UPDATE blog_posts SET
				slug = $1, title = $2, excerpt = $3, content = $4,
				cover_image = $5, category_id = $6, tags = $7,
				status = $8::text, read_time = $9, seo_title = $10,
				seo_description = $11, author_name = $12,
				updated_at = NOW(),
				published_at = CASE
					WHEN $8::text = 'published' AND published_at IS NULL THEN NOW()
					ELSE published_at
				END
			WHERE id::text = $13
		`
		_, err := tx.Exec(context.Background(), q,
			in.Slug, in.Title, in.Excerpt, in.Content, in.CoverImage, catID,
			in.Tags, in.Status, in.ReadTime, in.SEOTitle, in.SEODescription,
			in.AuthorName, id,
		)
		return err
	})
	if err != nil {
		httputil.Internal(w, "update_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{"success": true})
}

func (h *Handler) deletePost(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		_, err := tx.Exec(context.Background(),
			"DELETE FROM blog_posts WHERE id::text = $1", id)
		return err
	})
	if err != nil {
		httputil.Internal(w, "delete_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, map[string]any{"success": true})
}

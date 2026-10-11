
package upload

import (
	"context"
	"net/http"
	"path/filepath"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/rsaas/backend/internal/auth"
	"github.com/rsaas/backend/internal/httputil"
	"github.com/rsaas/backend/internal/storage"
)

const maxUploadSize = 5 << 20

var allowedExts = map[string]bool{
	".jpg":  true,
	".jpeg": true,
	".png":  true,
	".webp": true,
	".gif":  true,
}

type Handler struct {
	storage *storage.Storage
}

func NewHandler(st *storage.Storage) *Handler {
	return &Handler{storage: st}
}

func (h *Handler) Routes() http.Handler {
	r := chi.NewRouter()
	r.Post("/image", h.uploadImage)
	return r
}

func (h *Handler) uploadImage(w http.ResponseWriter, r *http.Request) {
	claims, ok := auth.ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "login required")
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxUploadSize)
	if err := r.ParseMultipartForm(maxUploadSize); err != nil {
		httputil.BadRequest(w, "too_large", "حجم عکس حداکثر ۵ مگابایت")
		return
	}

	file, header, err := r.FormFile("file")
	if err != nil {
		httputil.BadRequest(w, "no_file", "فایل ارسال نشد")
		return
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(header.Filename))
	if !allowedExts[ext] {
		httputil.BadRequest(w, "invalid_type", "فقط JPG، PNG، WEBP، GIF")
		return
	}

	kind := r.FormValue("kind")
	if kind == "" {
		kind = "misc"
	}

	userID := claims.UserID.String()
	name := storage.RandomName(ext)
	key := storage.BuildKey("users", userID, kind, name)
	contentType := storage.ContentTypeFromExt(header.Filename)

	ctx, cancel := context.WithTimeout(r.Context(), 30_000_000_000)
	defer cancel()

	url, err := h.storage.PutMultipart(ctx, key, file, contentType)
	if err != nil {
		httputil.Internal(w, "upload_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"url":      url,
		"key":      key,
		"filename": name,
		"size":     header.Size,
	})
}

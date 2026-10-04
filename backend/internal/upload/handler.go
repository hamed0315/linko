
package upload

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/rsaas/backend/internal/auth"
	"github.com/rsaas/backend/internal/httputil"
)

const maxUploadSize = 5 << 20
const uploadDir = "uploads"

var allowedExts = map[string]bool{
	".jpg":  true,
	".jpeg": true,
	".png":  true,
	".webp": true,
	".gif":  true,
}

type Handler struct {
	baseURL string
}

func NewHandler(baseURL string) *Handler {
	if baseURL == "" {
		baseURL = "http://localhost:8080"
	}
	return &Handler{baseURL: baseURL}
}

func (h *Handler) Routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/image", h.uploadImage)
	return mux
}

func (h *Handler) uploadImage(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		httputil.BadRequest(w, "method", "POST only")
		return
	}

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

	userDir := filepath.Join(uploadDir, "users", claims.UserID.String())
	if err := os.MkdirAll(userDir, 0755); err != nil {
		httputil.Internal(w, "mkdir", err.Error())
		return
	}

	name := randomName() + ext
	dst := filepath.Join(userDir, name)

	out, err := os.Create(dst)
	if err != nil {
		httputil.Internal(w, "create", err.Error())
		return
	}
	defer out.Close()

	if _, err := io.Copy(out, file); err != nil {
		httputil.Internal(w, "copy", err.Error())
		return
	}

	url := fmt.Sprintf("%s/uploads/users/%s/%s", h.baseURL, claims.UserID.String(), name)

	httputil.JSON(w, http.StatusOK, map[string]any{
		"url":      url,
		"filename": name,
		"size":     header.Size,
	})
}

func randomName() string {
	b := make([]byte, 12)
	_, _ = rand.Read(b)
	return fmt.Sprintf("%d-%s", time.Now().Unix(), hex.EncodeToString(b))
}

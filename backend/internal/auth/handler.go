
package auth

import (
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/httputil"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler {
	return &Handler{svc: svc}
}

func (h *Handler) Routes() chi.Router {
	r := chi.NewRouter()
	r.Post("/register", h.register)
	r.Post("/login", h.login)
	r.Post("/login/{tenantID}", h.loginTenant)
	r.Post("/refresh", h.refresh)
	r.Post("/logout", h.logout)
	return r
}

func (h *Handler) ProtectedRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/me", h.me)
	r.Post("/logout-all", h.logoutAll)
	r.Post("/change-password", h.changePassword)
	return r
}

type ChangePasswordInput struct {
	CurrentPassword string `json:"current_password"`
	NewPassword     string `json:"new_password"`
}

func (h *Handler) changePassword(w http.ResponseWriter, r *http.Request) {
	c, ok := ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "missing claims")
		return
	}

	var in ChangePasswordInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	if len(in.NewPassword) < 8 {
		httputil.BadRequest(w, "weak_password", "رمز جدید حداقل ۸ کاراکتر")
		return
	}

	if err := h.svc.ChangePassword(r.Context(), c.UserID, c.TenantID, in.CurrentPassword, in.NewPassword); err != nil {
		switch {
		case err.Error() == "invalid_current_password":
			httputil.BadRequest(w, "invalid_current_password", "رمز فعلی اشتباه است")
		default:
			httputil.Internal(w, "change_failed", err.Error())
		}
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{"ok": true})
}

func (h *Handler) register(w http.ResponseWriter, r *http.Request) {
	var tenantID *uuid.UUID
	if s := r.Header.Get("X-Tenant-ID"); s != "" {
		tid, err := uuid.Parse(s)
		if err != nil {
			httputil.BadRequest(w, "invalid_tenant", "invalid tenant id")
			return
		}
		tenantID = &tid
	}

	var in RegisterInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	u, tokens, err := h.svc.Register(r.Context(), tenantID, in, httputil.UserAgent(r), httputil.ClientIP(r))
	if err != nil {
		switch {
		case errors.Is(err, ErrPasswordTooShort):
			httputil.BadRequest(w, "weak_password", "password must be at least 8 chars")
		case errors.Is(err, ErrDuplicateEmail):
			httputil.Conflict(w, "email_taken", "email already registered")
		case errors.Is(err, ErrEmailRequired):
			httputil.BadRequest(w, "email_required", "email required")
		default:
			httputil.Internal(w, "register_failed", err.Error())
		}
		return
	}

	httputil.JSON(w, http.StatusCreated, map[string]any{
		"user":   u,
		"tokens": tokens,
	})
}

func (h *Handler) login(w http.ResponseWriter, r *http.Request) {
	var in LoginInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	u, tokens, err := h.svc.Login(r.Context(), in, httputil.UserAgent(r), httputil.ClientIP(r))
	if err != nil {
		h.writeAuthError(w, err)
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"user":   u,
		"tokens": tokens,
	})
}

func (h *Handler) loginTenant(w http.ResponseWriter, r *http.Request) {
	tenantID, err := uuid.Parse(chi.URLParam(r, "tenantID"))
	if err != nil {
		httputil.BadRequest(w, "invalid_tenant", "invalid tenant id")
		return
	}

	var in LoginInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	u, tokens, err := h.svc.LoginTenant(r.Context(), tenantID, in, httputil.UserAgent(r), httputil.ClientIP(r))
	if err != nil {
		h.writeAuthError(w, err)
		return
	}

	httputil.JSON(w, http.StatusOK, map[string]any{
		"user":   u,
		"tokens": tokens,
	})
}

func (h *Handler) refresh(w http.ResponseWriter, r *http.Request) {
	var in RefreshInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}

	tokens, err := h.svc.Refresh(r.Context(), in.RefreshToken, httputil.UserAgent(r), httputil.ClientIP(r))
	if err != nil {
		h.writeAuthError(w, err)
		return
	}

	httputil.JSON(w, http.StatusOK, tokens)
}

func (h *Handler) logout(w http.ResponseWriter, r *http.Request) {
	var in RefreshInput
	_ = httputil.DecodeJSON(r, &in)
	_ = h.svc.Logout(r.Context(), in.RefreshToken)
	httputil.NoContent(w)
}

func (h *Handler) logoutAll(w http.ResponseWriter, r *http.Request) {
	c, ok := ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "missing claims")
		return
	}
	if err := h.svc.LogoutAll(r.Context(), c.UserID); err != nil {
		httputil.Internal(w, "logout_failed", "logout failed")
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) me(w http.ResponseWriter, r *http.Request) {
	c, ok := ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "missing claims")
		return
	}

	u, err := h.svc.Me(r.Context(), c.TenantID, c.UserID)
	if err != nil {
		if errors.Is(err, ErrUserNotFound) {
			httputil.NotFound(w, "user_not_found", "user not found")
			return
		}
		httputil.Internal(w, "me_failed", "could not load user")
		return
	}

	httputil.JSON(w, http.StatusOK, u)
}

func (h *Handler) writeAuthError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, ErrInvalidCredentials):
		httputil.Unauthorized(w, "invalid_credentials", "invalid email or password")
	case errors.Is(err, ErrUserInactive):
		httputil.Forbidden(w, "user_inactive", "user account is not active")
	case errors.Is(err, ErrInvalidToken):
		httputil.Unauthorized(w, "invalid_token", "invalid token")
	case errors.Is(err, ErrExpiredToken):
		httputil.Unauthorized(w, "expired_token", "token expired")
	case errors.Is(err, ErrTokenRevoked):
		httputil.Unauthorized(w, "revoked_token", "token revoked")
	default:
		httputil.Internal(w, "auth_failed", "authentication failed")
	}
}

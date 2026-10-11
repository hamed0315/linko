
package auth

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/audit"
)

var (
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrUserInactive       = errors.New("user inactive")
	ErrTokenRevoked       = errors.New("token revoked")
	ErrEmailRequired      = errors.New("email required")
)

type Service struct {
	repo   *Repository
	tokens *TokenManager
	audit  *audit.Service
}

func NewService(repo *Repository, tokens *TokenManager, auditSvc *audit.Service) *Service {
	return &Service{repo: repo, tokens: tokens, audit: auditSvc}
}

func (s *Service) Register(ctx context.Context, tenantID *uuid.UUID, in RegisterInput, userAgent, ip string) (*User, *TokenPair, error) {
	in.Email = strings.ToLower(strings.TrimSpace(in.Email))
	if in.Email == "" {
		return nil, nil, ErrEmailRequired
	}
	if len(in.Password) < 8 {
		return nil, nil, ErrPasswordTooShort
	}

	hash, err := HashPassword(in.Password)
	if err != nil {
		return nil, nil, err
	}

	u := &User{
		TenantID:     tenantID,
		Email:        in.Email,
		PasswordHash: hash,
		Name:         in.Name,
		Role:         "owner",
		Status:       "active",
	}

	if tenantID != nil {
		if err := s.repo.CreateUserWithTenant(ctx, *tenantID, u); err != nil {
			return nil, nil, err
		}
	} else {
		if err := s.repo.CreateUser(ctx, u); err != nil {
			return nil, nil, err
		}
	}

	tokens, err := s.issueAndStore(ctx, u, userAgent, ip)
	if err != nil {
		return nil, nil, err
	}

	if s.audit != nil && tenantID != nil {
		_ = s.audit.Log(ctx, *tenantID, audit.Entry{
			ActorType:    "user",
			ActorID:      &u.ID,
			Action:       "user.register",
			ResourceType: "user",
			ResourceID:   &u.ID,
		})
	}

	return u, tokens, nil
}

func (s *Service) Login(ctx context.Context, in LoginInput, userAgent, ip string) (*User, *TokenPair, error) {
	in.Email = strings.ToLower(strings.TrimSpace(in.Email))

	u, err := s.repo.FindUserByEmailAnyTenant(ctx, in.Email)
	if err != nil {
		if errors.Is(err, ErrUserNotFound) {
			return nil, nil, ErrInvalidCredentials
		}
		return nil, nil, err
	}

	if err := VerifyPassword(u.PasswordHash, in.Password); err != nil {
		return nil, nil, ErrInvalidCredentials
	}

	if u.Status != "active" {
		return nil, nil, ErrUserInactive
	}

	tokens, err := s.issueAndStore(ctx, u, userAgent, ip)
	if err != nil {
		return nil, nil, err
	}

	_ = s.repo.UpdateLastLogin(ctx, u.TenantID, u.ID)

	if s.audit != nil && u.TenantID != nil {
		_ = s.audit.Log(ctx, *u.TenantID, audit.Entry{
			ActorType:    "user",
			ActorID:      &u.ID,
			Action:       "user.login",
			ResourceType: "user",
			ResourceID:   &u.ID,
		})
	}

	return u, tokens, nil
}

func (s *Service) LoginTenant(ctx context.Context, tenantID uuid.UUID, in LoginInput, userAgent, ip string) (*User, *TokenPair, error) {
	in.Email = strings.ToLower(strings.TrimSpace(in.Email))

	u, err := s.repo.FindUserByEmail(ctx, &tenantID, in.Email)
	if err != nil {
		if errors.Is(err, ErrUserNotFound) {
			return nil, nil, ErrInvalidCredentials
		}
		return nil, nil, err
	}

	if err := VerifyPassword(u.PasswordHash, in.Password); err != nil {
		return nil, nil, ErrInvalidCredentials
	}

	if u.Status != "active" {
		return nil, nil, ErrUserInactive
	}

	tokens, err := s.issueAndStore(ctx, u, userAgent, ip)
	if err != nil {
		return nil, nil, err
	}

	_ = s.repo.UpdateLastLogin(ctx, u.TenantID, u.ID)

	if s.audit != nil {
		_ = s.audit.Log(ctx, tenantID, audit.Entry{
			ActorType:    "user",
			ActorID:      &u.ID,
			Action:       "user.login",
			ResourceType: "user",
			ResourceID:   &u.ID,
		})
	}

	return u, tokens, nil
}

func (s *Service) Refresh(ctx context.Context, refreshToken, userAgent, ip string) (*TokenPair, error) {
	if refreshToken == "" {
		return nil, ErrInvalidToken
	}

	hash := hashToken(refreshToken)
	sess, err := s.repo.FindSessionByHash(ctx, hash)
	if err != nil {
		if errors.Is(err, ErrSessionNotFound) {
			return nil, ErrInvalidToken
		}
		return nil, err
	}

	if sess.RevokedAt != nil {
		return nil, ErrTokenRevoked
	}
	if time.Now().After(sess.ExpiresAt) {
		return nil, ErrExpiredToken
	}

	u, err := s.repo.FindUserByID(ctx, sess.TenantID, sess.UserID)
	if err != nil {
		return nil, err
	}
	if u.Status != "active" {
		return nil, ErrUserInactive
	}

	_ = s.repo.RevokeSession(ctx, sess.ID)

	return s.issueAndStore(ctx, u, userAgent, ip)
}

func (s *Service) Logout(ctx context.Context, refreshToken string) error {
	if refreshToken == "" {
		return nil
	}
	hash := hashToken(refreshToken)
	sess, err := s.repo.FindSessionByHash(ctx, hash)
	if err != nil {
		if errors.Is(err, ErrSessionNotFound) {
			return nil
		}
		return err
	}
	return s.repo.RevokeSession(ctx, sess.ID)
}

func (s *Service) LogoutAll(ctx context.Context, userID uuid.UUID) error {
	return s.repo.RevokeAllUserSessions(ctx, userID)
}

func (s *Service) Me(ctx context.Context, tenantID *uuid.UUID, userID uuid.UUID) (*User, error) {
	return s.repo.FindUserByID(ctx, tenantID, userID)
}

func (s *Service) issueAndStore(ctx context.Context, u *User, userAgent, ip string) (*TokenPair, error) {
	access, expiresIn, err := s.tokens.IssueAccess(u.ID, u.TenantID, u.Role, u.IsSuperAdmin)
	if err != nil {
		return nil, fmt.Errorf("issue access: %w", err)
	}

	refresh, err := s.tokens.GenerateRefreshToken()
	if err != nil {
		return nil, fmt.Errorf("generate refresh: %w", err)
	}

	sess := &Session{
		UserID:           u.ID,
		TenantID:         u.TenantID,
		RefreshTokenHash: hashToken(refresh),
		UserAgent:        userAgent,
		IP:               ip,
		ExpiresAt:        time.Now().Add(s.tokens.RefreshTTL()),
	}

	if err := s.repo.CreateSession(ctx, sess); err != nil {
		return nil, fmt.Errorf("store session: %w", err)
	}

	return &TokenPair{
		AccessToken:  access,
		RefreshToken: refresh,
		ExpiresIn:    expiresIn,
		TokenType:    "Bearer",
	}, nil
}

func hashToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}


func (s *Service) ChangePassword(ctx context.Context, userID uuid.UUID, tenantID *uuid.UUID, currentPwd, newPwd string) error {
	u, err := s.repo.FindUserByID(ctx, tenantID, userID)
	if err != nil {
		return err
	}

	if err := VerifyPassword(u.PasswordHash, currentPwd); err != nil {
		return errors.New("invalid_current_password")
	}

	hash, err := HashPassword(newPwd)
	if err != nil {
		return err
	}

	return s.repo.UpdatePassword(ctx, tenantID, userID, hash)
}

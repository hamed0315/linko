
package auth

import (
	"crypto/rand"
	"encoding/base64"
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

var (
	ErrInvalidToken = errors.New("invalid token")
	ErrExpiredToken = errors.New("expired token")
)

type TokenManager struct {
	secret     []byte
	accessTTL  time.Duration
	refreshTTL time.Duration
	issuer     string
}

func NewTokenManager(secret string, accessTTL, refreshTTL time.Duration, issuer string) *TokenManager {
	return &TokenManager{
		secret:     []byte(secret),
		accessTTL:  accessTTL,
		refreshTTL: refreshTTL,
		issuer:     issuer,
	}
}

func (m *TokenManager) IssueAccess(userID uuid.UUID, tenantID *uuid.UUID, role string, isSuper bool) (string, int64, error) {
	now := time.Now()
	exp := now.Add(m.accessTTL)

	claims := jwt.MapClaims{
		"uid": userID.String(),
		"role": role,
		"sa":   isSuper,
		"iss":  m.issuer,
		"iat":  now.Unix(),
		"exp":  exp.Unix(),
		"nbf":  now.Unix(),
	}
	if tenantID != nil {
		claims["tid"] = tenantID.String()
	}

	t := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	signed, err := t.SignedString(m.secret)
	if err != nil {
		return "", 0, err
	}
	return signed, int64(m.accessTTL.Seconds()), nil
}

func (m *TokenManager) ParseAccess(tokenStr string) (*Claims, error) {
	t, err := jwt.Parse(tokenStr, func(t *jwt.Token) (any, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, ErrInvalidToken
		}
		return m.secret, nil
	})
	if err != nil {
		if errors.Is(err, jwt.ErrTokenExpired) {
			return nil, ErrExpiredToken
		}
		return nil, ErrInvalidToken
	}

	mapClaims, ok := t.Claims.(jwt.MapClaims)
	if !ok || !t.Valid {
		return nil, ErrInvalidToken
	}

	uidStr, _ := mapClaims["uid"].(string)
	uid, err := uuid.Parse(uidStr)
	if err != nil {
		return nil, ErrInvalidToken
	}

	c := &Claims{
		UserID: uid,
		Role:   stringFromClaim(mapClaims, "role"),
		IsSuperAdmin: boolFromClaim(mapClaims, "sa"),
	}

	if tidStr := stringFromClaim(mapClaims, "tid"); tidStr != "" {
		tid, err := uuid.Parse(tidStr)
		if err != nil {
			return nil, ErrInvalidToken
		}
		c.TenantID = &tid
	}

	return c, nil
}

func (m *TokenManager) GenerateRefreshToken() (string, error) {
	b := make([]byte, 48)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(b), nil
}

func (m *TokenManager) AccessTTL() time.Duration  { return m.accessTTL }
func (m *TokenManager) RefreshTTL() time.Duration { return m.refreshTTL }

func stringFromClaim(m jwt.MapClaims, k string) string {
	v, _ := m[k].(string)
	return v
}

func boolFromClaim(m jwt.MapClaims, k string) bool {
	v, _ := m[k].(bool)
	return v
}

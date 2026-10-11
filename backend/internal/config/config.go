package config

import (
	"errors"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/joho/godotenv"
)

type Config struct {
	Env         string
	HTTPAddr    string
	LogLevel    string
	DatabaseURL string
	RedisURL    string
	JWT         JWT
	RateLimit   RateLimit
	CORS        CORS
	SuperAdmin  SuperAdmin
	Storage     Storage
}

type JWT struct {
	Secret     string
	AccessTTL  time.Duration
	RefreshTTL time.Duration
	Issuer     string
}

type RateLimit struct {
	RPS   int
	Burst int
}

type CORS struct {
	AllowedOrigins []string
}

type SuperAdmin struct {
	Email    string
	Password string
}

type Storage struct {
	AccessKey string
	SecretKey string
	Endpoint  string
	Bucket    string
	Region    string
	PublicURL string
}

func Load() (*Config, error) {
	_ = godotenv.Load()

	cfg := &Config{
		Env:         getString("APP_ENV", "development"),
		HTTPAddr:    getString("HTTP_ADDR", ":8080"),
		LogLevel:    getString("LOG_LEVEL", "info"),
		DatabaseURL: os.Getenv("DATABASE_URL"),
		RedisURL:    getString("REDIS_URL", "redis://localhost:6379/0"),
		JWT: JWT{
			Secret:     os.Getenv("JWT_SECRET"),
			AccessTTL:  getDuration("JWT_ACCESS_TTL", 15*time.Minute),
			RefreshTTL: getDuration("JWT_REFRESH_TTL", 720*time.Hour),
			Issuer:     getString("JWT_ISSUER", "rsaas"),
		},
		RateLimit: RateLimit{
			RPS:   getInt("RATE_LIMIT_RPS", 100),
			Burst: getInt("RATE_LIMIT_BURST", 200),
		},
		CORS: CORS{
			AllowedOrigins: getSlice("CORS_ALLOWED_ORIGINS", []string{"http://localhost:3000"}),
		},
		SuperAdmin: SuperAdmin{
			Email:    os.Getenv("SUPER_ADMIN_EMAIL"),
			Password: os.Getenv("SUPER_ADMIN_PASSWORD"),
		},
		Storage: Storage{
			AccessKey: os.Getenv("ARVAN_ACCESS_KEY"),
			SecretKey: os.Getenv("ARVAN_SECRET_KEY"),
			Endpoint:  getString("ARVAN_ENDPOINT", "s3.ir-thr-at1.arvanstorage.ir"),
			Bucket:    os.Getenv("ARVAN_BUCKET"),
			Region:    getString("ARVAN_REGION", "ir-thr-at1"),
			PublicURL: os.Getenv("ARVAN_PUBLIC_URL"),
		},
	}

	if err := cfg.validate(); err != nil {
		return nil, err
	}

	return cfg, nil
}

func (c *Config) validate() error {
	if c.DatabaseURL == "" {
		return errors.New("DATABASE_URL is required")
	}
	if c.JWT.Secret == "" {
		return errors.New("JWT_SECRET is required")
	}
	if len(c.JWT.Secret) < 32 {
		return errors.New("JWT_SECRET must be at least 32 characters")
	}
	if c.JWT.AccessTTL <= 0 {
		return errors.New("JWT_ACCESS_TTL must be positive")
	}
	if c.JWT.RefreshTTL <= 0 {
		return errors.New("JWT_REFRESH_TTL must be positive")
	}
	return nil
}

func (c *Config) IsProduction() bool {
	return strings.EqualFold(c.Env, "production")
}

func (c *Config) IsDevelopment() bool {
	return strings.EqualFold(c.Env, "development")
}

func getString(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

func getInt(key string, def int) int {
	v := os.Getenv(key)
	if v == "" {
		return def
	}
	i, err := strconv.Atoi(v)
	if err != nil {
		return def
	}
	return i
}

func getDuration(key string, def time.Duration) time.Duration {
	v := os.Getenv(key)
	if v == "" {
		return def
	}
	d, err := time.ParseDuration(v)
	if err != nil {
		return def
	}
	return d
}

func getSlice(key string, def []string) []string {
	v := os.Getenv(key)
	if v == "" {
		return def
	}
	parts := strings.Split(v, ",")
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		p = strings.TrimSpace(p)
		if p != "" {
			out = append(out, p)
		}
	}
	if len(out) == 0 {
		return def
	}
	return out
}

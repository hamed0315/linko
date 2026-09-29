
# Phase 1 - Foundation Checklist

## 1.1 Project Skeleton
- [ ] go.mod
- [ ] .gitignore
- [ ] .env.example
- [ ] README.md

## 1.2 Local Infra
- [ ] deploy/docker-compose.yml
- [ ] deploy/postgres/init.sql
- [ ] scripts/dev-up.sh
- [ ] scripts/dev-down.sh

## 1.3 Config
- [ ] backend/internal/config/config.go

## 1.4 Database
- [ ] backend/internal/database/postgres.go
- [ ] backend/internal/database/redis.go
- [ ] backend/internal/database/migrator.go

## 1.5 Migrations
- [ ] 000001_init.up.sql
- [ ] 000001_init.down.sql
- [ ] 000002_rls.up.sql
- [ ] 000002_rls.down.sql
- [ ] 000003_audit.up.sql
- [ ] 000003_audit.down.sql

## 1.6 Observability
- [ ] observability/logger.go
- [ ] observability/metrics.go

## 1.7 HTTP Utils
- [ ] httputil/response.go
- [ ] httputil/errors.go

## 1.8 Auth
- [ ] auth/models.go
- [ ] auth/password.go
- [ ] auth/jwt.go
- [ ] auth/repository.go
- [ ] auth/service.go
- [ ] auth/handler.go

## 1.9 Tenant
- [ ] tenant/models.go
- [ ] tenant/repository.go
- [ ] tenant/service.go
- [ ] tenant/handler.go

## 1.10 Middleware
- [ ] middleware/recovery.go
- [ ] middleware/logger.go
- [ ] middleware/requestid.go
- [ ] middleware/cors.go
- [ ] middleware/ratelimit.go
- [ ] middleware/auth.go
- [ ] middleware/tenant.go

## 1.11 Audit
- [ ] audit/repository.go
- [ ] audit/service.go

## 1.12 Router + Main
- [ ] router/router.go
- [ ] cmd/api/main.go
- [ ] cmd/migrate/main.go
- [ ] cmd/seed/main.go

## 1.13 Tests
- [ ] auth/service_test.go
- [ ] tenant/isolation_test.go
- [ ] scripts/test.sh

## 1.14 CI/CD
- [ ] .gitlab-ci.yml
- [ ] deploy/Dockerfile.api

## 1.15 Frontend Skeleton
- [ ] frontend/package.json
- [ ] frontend/src/app/layout.tsx
- [ ] frontend/src/app/page.tsx
- [ ] frontend/src/app/login/page.tsx
- [ ] frontend/src/app/register/page.tsx
- [ ] frontend/src/app/dashboard/page.tsx

## 1.16 Super Admin
- [ ] admin/handler.go
- [ ] admin/service.go

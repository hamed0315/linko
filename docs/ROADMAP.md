
# Restaurant SaaS - Master Roadmap

## Phases

| Phase | Name | Duration | Goal |
|---|---|---|---|
| 0 | Discovery | 2w | Research, printer test, pilot selection |
| 1 | Foundation | 4w | Auth, Tenant, RLS, CI/CD |
| 2 | MVP | 8w | Menu, QR, Order, KDS, Print |
| 2.5 | Hardening | 2w | Security, Load Test |
| 3 | Core | 8w | Split Bill, Staff, Subscription |
| 4 | Local-First | 8w | Agent, Sync, Conflict |
| 5 | Growth | 10w | Loyalty, Theme, Domain, Crypto |
| 6 | Scale | 12w | Sharding, ML, Marketplace |

## Stack

| Layer | Tech |
|---|---|
| Backend | Go 1.22 |
| Framework | Chi |
| DB | PostgreSQL 16 |
| Cache | Redis 7 |
| Frontend | Next.js 14 |
| Agent | Go single binary |
| Local DB | SQLite WAL |
| Monitoring | Prometheus + Grafana |
| CI | GitLab CI |

## Rules

1. No comments in code
2. No Persian characters in code
3. Pure code only
4. Phase by phase
5. Test before next phase

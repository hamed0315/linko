
#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
	cp .env.example .env
fi

docker compose -f deploy/docker-compose.yml up -d

echo "waiting for postgres"
until docker exec rsaas-postgres pg_isready -U rsaas -d rsaas >/dev/null 2>&1; do
	sleep 1
done

echo "waiting for redis"
until docker exec rsaas-redis redis-cli ping >/dev/null 2>&1; do
	sleep 1
done

echo "infra is up"

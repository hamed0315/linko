
#!/bin/bash
pkill -f /tmp/rsaas-api 2>/dev/null || true
pkill -f "next dev" 2>/dev/null || true
docker compose -f ~/restaurant-saas/deploy/docker-compose.yml down
echo "✓ همه چیز خاموش شد"

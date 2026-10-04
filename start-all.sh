
#!/bin/bash

echo "▶ راه‌اندازی زیرساخت..."
cd ~/restaurant-saas
bash scripts/dev-up.sh

echo "▶ راه‌اندازی Backend..."
cd ~/restaurant-saas/backend
unset http_proxy https_proxy
pkill -f /tmp/rsaas-api 2>/dev/null || true
sleep 1
go build -o /tmp/rsaas-api ./cmd/api
nohup /tmp/rsaas-api > /tmp/rsaas-api.log 2>&1 &
sleep 2

echo "▶ راه‌اندازی Frontend..."
cd ~/restaurant-saas/frontend
pkill -f "next dev" 2>/dev/null || true
sleep 1
nohup npm run dev > /tmp/frontend.log 2>&1 &
sleep 5

echo ""
echo "✓ همه چیز روشن شد"
echo ""
echo "  Backend:  http://localhost:8080"
echo "  Frontend: http://localhost:3000"
echo ""
echo "  لاگ Backend:  tail -f /tmp/rsaas-api.log"
echo "  لاگ Frontend: tail -f /tmp/frontend.log"
echo ""

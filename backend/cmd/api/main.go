
package main

import (
	"context"
	"errors"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/joho/godotenv"
	"github.com/rsaas/backend/internal/audit"
	"github.com/rsaas/backend/internal/analytics"
	"github.com/rsaas/backend/internal/auth"
	"github.com/rsaas/backend/internal/blog"
	"github.com/rsaas/backend/internal/business"
	"github.com/rsaas/backend/internal/contact"
	"github.com/rsaas/backend/internal/config"
	"github.com/rsaas/backend/internal/database"
	"github.com/rsaas/backend/internal/kitchen"
	"github.com/rsaas/backend/internal/menu"
	"github.com/rsaas/backend/internal/observability"
	"github.com/rsaas/backend/internal/order"
	"github.com/rsaas/backend/internal/payment"
	"github.com/rsaas/backend/internal/router"
	"github.com/rsaas/backend/internal/stats"
	"github.com/rsaas/backend/internal/storage"
	"github.com/rsaas/backend/internal/subscription"
	"github.com/rsaas/backend/internal/table"
	"github.com/rsaas/backend/internal/tenant"
	"github.com/rsaas/backend/internal/upload"
	"github.com/rsaas/backend/internal/waiter"
)

func main() {
	_ = godotenv.Load("../.env")

	cfg, err := config.Load()
	if err != nil {
		_, _ = os.Stderr.WriteString("config: " + err.Error() + "\n")
		os.Exit(1)
	}

	log := observability.MustNewLogger(cfg.Env, cfg.LogLevel)
	defer log.Sync()

	metrics := observability.NewMetrics()

	rootCtx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	pg, err := database.NewPostgres(rootCtx, database.DefaultPostgresConfig(cfg.DatabaseURL))
	if err != nil {
		log.Error("postgres init failed: " + err.Error())
		os.Exit(1)
	}
	defer pg.Close()

	rdb, err := database.NewRedis(rootCtx, database.DefaultRedisConfig(cfg.RedisURL))
	if err != nil {
		log.Error("redis init failed: " + err.Error())
		os.Exit(1)
	}
	defer rdb.Close()

	tokens := auth.NewTokenManager(cfg.JWT.Secret, cfg.JWT.AccessTTL, cfg.JWT.RefreshTTL, cfg.JWT.Issuer)
	auditSvc := audit.NewService(pg)

	authRepo := auth.NewRepository(pg)
	authSvc := auth.NewService(authRepo, tokens, auditSvc)
	authH := auth.NewHandler(authSvc)
	analyticsH := analytics.NewHandler(pg)

	tenantRepo := tenant.NewRepository(pg)
	tenantSvc := tenant.NewService(tenantRepo, auditSvc)
	tenantH := tenant.NewHandler(tenantSvc)

	menuRepo := menu.NewRepository(pg)
	menuSvc := menu.NewService(menuRepo, auditSvc)
	menuH := menu.NewHandler(menuSvc)

	tableRepo := table.NewRepository(pg)
	tableSvc := table.NewService(tableRepo, auditSvc)
	tableH := table.NewHandler(tableSvc)

	kitchenRepo := kitchen.NewRepository(pg)
	kitchenSvc := kitchen.NewService(kitchenRepo, auditSvc)
	kitchenH := kitchen.NewHandler(kitchenSvc)
	kitchenEnqueuer := kitchen.NewEnqueuer(kitchenSvc)
	tableLookup := table.NewLookup(pg)

	orderRepo := order.NewRepository(pg)
	orderSvc := order.NewService(orderRepo, auditSvc).WithKitchen(kitchenEnqueuer, tableLookup)
	orderH := order.NewHandler(orderSvc)

	paymentRepo := payment.NewRepository(pg)
	paymentSvc := payment.NewService(paymentRepo, auditSvc)
	paymentH := payment.NewHandler(paymentSvc)

	waiterRepo := waiter.NewRepository(pg)
	waiterSvc := waiter.NewService(waiterRepo, auditSvc)
	waiterH := waiter.NewHandler(waiterSvc)

	storageSvc, err := storage.NewArvan(rootCtx, storage.ArvanConfig{
		AccessKey: cfg.Storage.AccessKey,
		SecretKey: cfg.Storage.SecretKey,
		Endpoint:  cfg.Storage.Endpoint,
		Bucket:    cfg.Storage.Bucket,
		Region:    cfg.Storage.Region,
		PublicURL: cfg.Storage.PublicURL,
	})
	if err != nil {
		log.Error("storage init failed: " + err.Error())
		os.Exit(1)
	}

	uploadH := upload.NewHandler(storageSvc)

	businessRepo := business.NewRepository(pg)
	businessSvc := business.NewService(businessRepo)
	businessH := business.NewHandler(businessSvc)

	statsH := stats.NewHandler(pg)

	contactH := contact.NewHandler(pg)
	blogH := blog.NewHandler(pg)

	subRepo := subscription.NewRepository(pg)
	subSvc := subscription.NewService(subRepo, auditSvc)
	subH := subscription.NewHandler(subSvc)


	handler := router.New(router.Deps{
		Logger:      log,
		Metrics:     metrics,
		Tokens:      tokens,
		AuthH:       authH,
		AnalyticsH:  analyticsH,
		BusinessH:   businessH,
		StatsH:      statsH,
		TenantH:     tenantH,
		MenuH:       menuH,
		TableH:      tableH,
		OrderH:      orderH,
		KitchenH:    kitchenH,
		PaymentH:    paymentH,
		WaiterH:     waiterH,
		UploadH:      uploadH,
		ContactH:     contactH,
		BlogH:        blogH,
		SubscriptionH: subH,
		CORSOrigins: cfg.CORS.AllowedOrigins,
		RateRPS:     cfg.RateLimit.RPS,
		RateBurst:   cfg.RateLimit.Burst,
	})

	srv := &http.Server{
		Addr:              cfg.HTTPAddr,
		Handler:           handler,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	go func() {
		log.Info("http server listening on " + cfg.HTTPAddr)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Error("http server error: " + err.Error())
			stop()
		}
	}()

	<-rootCtx.Done()
	log.Info("shutdown signal received")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Error("graceful shutdown failed: " + err.Error())
		os.Exit(1)
	}
	log.Info("server stopped cleanly")
}

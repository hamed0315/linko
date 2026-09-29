
package main

import (
	"context"
	"flag"
	"fmt"
	"os"
	"time"

	"github.com/joho/godotenv"
	"github.com/rsaas/backend/internal/config"
	"github.com/rsaas/backend/internal/database"
)

func main() {
	direction := flag.String("dir", "up", "up or down")
	flag.Parse()

	_ = godotenv.Load("../.env")

	cfg, err := config.Load()
	if err != nil {
		fmt.Fprintln(os.Stderr, "config:", err)
		os.Exit(1)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()

	pg, err := database.NewPostgres(ctx, database.DefaultPostgresConfig(cfg.DatabaseURL))
	if err != nil {
		fmt.Fprintln(os.Stderr, "postgres:", err)
		os.Exit(1)
	}
	defer pg.Close()

	mig := database.NewMigrator(pg, "migrations")

	switch *direction {
	case "up":
		if err := mig.Up(ctx); err != nil {
			fmt.Fprintln(os.Stderr, "migrate up:", err)
			os.Exit(1)
		}
		fmt.Println("migrations up: OK")
	case "down":
		if err := mig.Down(ctx); err != nil {
			fmt.Fprintln(os.Stderr, "migrate down:", err)
			os.Exit(1)
		}
		fmt.Println("migrations down: OK")
	default:
		fmt.Fprintln(os.Stderr, "invalid direction:", *direction)
		os.Exit(1)
	}
}

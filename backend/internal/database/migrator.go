package database

import (
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"github.com/jackc/pgx/v5"
)

type Migration struct {
	Version  int
	Name     string
	UpPath   string
	DownPath string
}

type Migrator struct {
	pg  *Postgres
	dir string
}

func NewMigrator(pg *Postgres, dir string) *Migrator {
	return &Migrator{pg: pg, dir: dir}
}

func (m *Migrator) EnsureTable(ctx context.Context) error {
	_, err := m.pg.Pool.Exec(ctx, `
		CREATE TABLE IF NOT EXISTS schema_migrations (
			version INT PRIMARY KEY,
			name TEXT NOT NULL,
			applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
		)
	`)
	return err
}

func (m *Migrator) Load() ([]Migration, error) {
	entries, err := os.ReadDir(m.dir)
	if err != nil {
		return nil, fmt.Errorf("read migrations dir: %w", err)
	}

	byVersion := map[int]*Migration{}

	for _, e := range entries {
		if e.IsDir() {
			continue
		}
		name := e.Name()
		if !strings.HasSuffix(name, ".sql") {
			continue
		}

		base := strings.TrimSuffix(name, ".sql")
		parts := strings.SplitN(base, "_", 2)
		if len(parts) != 2 {
			continue
		}

		version, err := parseVersion(parts[0])
		if err != nil {
			return nil, fmt.Errorf("invalid version in %s: %w", name, err)
		}

		migName := parts[1]
		kind := ""
		if strings.HasSuffix(migName, ".up") {
			migName = strings.TrimSuffix(migName, ".up")
			kind = "up"
		} else if strings.HasSuffix(migName, ".down") {
			migName = strings.TrimSuffix(migName, ".down")
			kind = "down"
		} else {
			continue
		}

		mig, ok := byVersion[version]
		if !ok {
			mig = &Migration{Version: version, Name: migName}
			byVersion[version] = mig
		}

		fullPath := filepath.Join(m.dir, name)
		if kind == "up" {
			mig.UpPath = fullPath
		} else {
			mig.DownPath = fullPath
		}
	}

	out := make([]Migration, 0, len(byVersion))
	for _, mig := range byVersion {
		if mig.UpPath == "" {
			return nil, fmt.Errorf("migration %d has no up file", mig.Version)
		}
		out = append(out, *mig)
	}

	sort.Slice(out, func(i, j int) bool {
		return out[i].Version < out[j].Version
	})

	return out, nil
}

func (m *Migrator) Up(ctx context.Context) error {
	if err := m.EnsureTable(ctx); err != nil {
		return err
	}

	applied, err := m.appliedVersions(ctx)
	if err != nil {
		return err
	}

	migrations, err := m.Load()
	if err != nil {
		return err
	}

	for _, mig := range migrations {
		if applied[mig.Version] {
			continue
		}

		if err := m.applyOne(ctx, mig); err != nil {
			return err
		}
	}

	return nil
}

func (m *Migrator) Down(ctx context.Context) error {
	if err := m.EnsureTable(ctx); err != nil {
		return err
	}

	applied, err := m.appliedVersions(ctx)
	if err != nil {
		return err
	}

	migrations, err := m.Load()
	if err != nil {
		return err
	}

	for i := len(migrations) - 1; i >= 0; i-- {
		mig := migrations[i]
		if !applied[mig.Version] {
			continue
		}
		if mig.DownPath == "" {
			return fmt.Errorf("migration %d has no down file", mig.Version)
		}
		if err := m.revertOne(ctx, mig); err != nil {
			return err
		}
		return nil
	}

	return nil
}

func (m *Migrator) applyOne(ctx context.Context, mig Migration) error {
	body, err := os.ReadFile(mig.UpPath)
	if err != nil {
		return fmt.Errorf("read up file: %w", err)
	}

	return m.pg.WithTx(ctx, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, string(body)); err != nil {
			return fmt.Errorf("exec up %d: %w", mig.Version, err)
		}
		if _, err := tx.Exec(ctx, "INSERT INTO schema_migrations (version, name) VALUES ($1, $2)", mig.Version, mig.Name); err != nil {
			return fmt.Errorf("record migration %d: %w", mig.Version, err)
		}
		return nil
	})
}

func (m *Migrator) revertOne(ctx context.Context, mig Migration) error {
	body, err := os.ReadFile(mig.DownPath)
	if err != nil {
		return fmt.Errorf("read down file: %w", err)
	}

	return m.pg.WithTx(ctx, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, string(body)); err != nil {
			return fmt.Errorf("exec down %d: %w", mig.Version, err)
		}
		if _, err := tx.Exec(ctx, "DELETE FROM schema_migrations WHERE version = $1", mig.Version); err != nil {
			return fmt.Errorf("remove migration %d: %w", mig.Version, err)
		}
		return nil
	})
}

func (m *Migrator) appliedVersions(ctx context.Context) (map[int]bool, error) {
	rows, err := m.pg.Pool.Query(ctx, "SELECT version FROM schema_migrations")
	if err != nil {
		return nil, fmt.Errorf("query migrations: %w", err)
	}
	defer rows.Close()

	out := map[int]bool{}
	for rows.Next() {
		var v int
		if err := rows.Scan(&v); err != nil {
			return nil, err
		}
		out[v] = true
	}
	return out, rows.Err()
}

func parseVersion(s string) (int, error) {
	if s == "" {
		return 0, errors.New("empty version")
	}
	n := 0
	for _, r := range s {
		if r < '0' || r > '9' {
			return 0, fmt.Errorf("non-digit in version: %s", s)
		}
		n = n*10 + int(r-'0')
	}
	return n, nil
}

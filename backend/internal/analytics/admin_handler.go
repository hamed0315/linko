
package analytics

import (
	"context"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"github.com/jackc/pgx/v5"
	"github.com/rsaas/backend/internal/httputil"
)

func (h *Handler) AdminRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/overview", h.overview)
	r.Get("/chart", h.chart)
	r.Get("/top-paths", h.topPaths)
	r.Get("/top-referrers", h.topReferrers)
	r.Get("/devices", h.devices)
	r.Get("/realtime", h.realtime)
	return r
}

func (h *Handler) overview(w http.ResponseWriter, r *http.Request) {
	var ov Overview

	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			SELECT
				COUNT(*) AS total_views,
				COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE) AS today_views,
				COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE - INTERVAL '7 days') AS week_views,
				COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE - INTERVAL '30 days') AS month_views,
				COUNT(DISTINCT ip_hash) AS unique_visitors,
				COUNT(DISTINCT session_id) FILTER (WHERE session_id IS NOT NULL) AS unique_sessions
			FROM page_views
		`
		return tx.QueryRow(context.Background(), q).Scan(
			&ov.TotalViews, &ov.TodayViews, &ov.WeekViews, &ov.MonthViews,
			&ov.UniqueVisitors, &ov.UniqueSessions,
		)
	})
	if err != nil {
		httputil.Internal(w, "overview_failed", err.Error())
		return
	}

	httputil.JSON(w, http.StatusOK, ov)
}

type ChartPoint struct {
	Date  string `json:"date"`
	Views int64  `json:"views"`
}

func (h *Handler) chart(w http.ResponseWriter, r *http.Request) {
	days := 14
	if d := r.URL.Query().Get("days"); d != "" {
		if n, err := strconv.Atoi(d); err == nil && n > 0 && n <= 90 {
			days = n
		}
	}

	var points []ChartPoint
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			SELECT TO_CHAR(d::date, 'YYYY-MM-DD') AS date,
			       COALESCE(COUNT(pv.id), 0) AS views
			FROM generate_series(
				CURRENT_DATE - ($1 - 1) * INTERVAL '1 day',
				CURRENT_DATE,
				INTERVAL '1 day'
			) d
			LEFT JOIN page_views pv ON pv.created_at::date = d::date
			GROUP BY d
			ORDER BY d ASC
		`
		rs, err := tx.Query(context.Background(), q, days)
		if err != nil {
			return err
		}
		defer rs.Close()
		for rs.Next() {
			var p ChartPoint
			if err := rs.Scan(&p.Date, &p.Views); err != nil {
				return err
			}
			points = append(points, p)
		}
		return nil
	})
	if err != nil {
		httputil.Internal(w, "chart_failed", err.Error())
		return
	}
	if points == nil {
		points = []ChartPoint{}
	}
	httputil.JSON(w, http.StatusOK, points)
}

func (h *Handler) topPaths(w http.ResponseWriter, r *http.Request) {
	limit := 10
	if l := r.URL.Query().Get("limit"); l != "" {
		if n, err := strconv.Atoi(l); err == nil && n > 0 && n <= 50 {
			limit = n
		}
	}

	var paths []TopPath
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			SELECT path, COUNT(*) AS views
			FROM page_views
			WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
			GROUP BY path
			ORDER BY views DESC
			LIMIT $1
		`
		rs, err := tx.Query(context.Background(), q, limit)
		if err != nil {
			return err
		}
		defer rs.Close()
		for rs.Next() {
			var p TopPath
			if err := rs.Scan(&p.Path, &p.Views); err != nil {
				return err
			}
			paths = append(paths, p)
		}
		return nil
	})
	if err != nil {
		httputil.Internal(w, "toppaths_failed", err.Error())
		return
	}
	if paths == nil {
		paths = []TopPath{}
	}
	httputil.JSON(w, http.StatusOK, paths)
}

type ReferrerStat struct {
	Referrer string `json:"referrer"`
	Views    int64  `json:"views"`
}

func (h *Handler) topReferrers(w http.ResponseWriter, r *http.Request) {
	var refs []ReferrerStat
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			SELECT COALESCE(NULLIF(referrer, ''), 'direct') AS referrer,
			       COUNT(*) AS views
			FROM page_views
			WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
			GROUP BY referrer
			ORDER BY views DESC
			LIMIT 10
		`
		rs, err := tx.Query(context.Background(), q)
		if err != nil {
			return err
		}
		defer rs.Close()
		for rs.Next() {
			var s ReferrerStat
			if err := rs.Scan(&s.Referrer, &s.Views); err != nil {
				return err
			}
			refs = append(refs, s)
		}
		return nil
	})
	if err != nil {
		httputil.Internal(w, "refs_failed", err.Error())
		return
	}
	if refs == nil {
		refs = []ReferrerStat{}
	}
	httputil.JSON(w, http.StatusOK, refs)
}

type DeviceStat struct {
	Device string `json:"device"`
	Views  int64  `json:"views"`
}

func (h *Handler) devices(w http.ResponseWriter, r *http.Request) {
	var stats []DeviceStat
	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const q = `
			SELECT COALESCE(device_type, 'unknown') AS device,
			       COUNT(*) AS views
			FROM page_views
			WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
			GROUP BY device_type
			ORDER BY views DESC
		`
		rs, err := tx.Query(context.Background(), q)
		if err != nil {
			return err
		}
		defer rs.Close()
		for rs.Next() {
			var d DeviceStat
			if err := rs.Scan(&d.Device, &d.Views); err != nil {
				return err
			}
			stats = append(stats, d)
		}
		return nil
	})
	if err != nil {
		httputil.Internal(w, "devices_failed", err.Error())
		return
	}
	if stats == nil {
		stats = []DeviceStat{}
	}
	httputil.JSON(w, http.StatusOK, stats)
}

func (h *Handler) realtime(w http.ResponseWriter, r *http.Request) {
	var data RealtimeData

	err := h.pg.WithTenant(r.Context(), systemSession(), func(tx pgx.Tx) error {
		const qActive = `
			SELECT COUNT(DISTINCT ip_hash)
			FROM page_views
			WHERE created_at >= NOW() - INTERVAL '5 minutes'
		`
		if err := tx.QueryRow(context.Background(), qActive).Scan(&data.ActiveUsers); err != nil {
			return err
		}

		const qTop = `
			SELECT path, COUNT(*) AS views
			FROM page_views
			WHERE created_at >= NOW() - INTERVAL '5 minutes'
			GROUP BY path
			ORDER BY views DESC
			LIMIT 10
		`
		rs, err := tx.Query(context.Background(), qTop)
		if err != nil {
			return err
		}
		defer rs.Close()
		for rs.Next() {
			var p TopPath
			if err := rs.Scan(&p.Path, &p.Views); err != nil {
				return err
			}
			data.TopPaths = append(data.TopPaths, p)
		}
		return nil
	})
	if err != nil {
		httputil.Internal(w, "realtime_failed", err.Error())
		return
	}
	if data.TopPaths == nil {
		data.TopPaths = []TopPath{}
	}
	httputil.JSON(w, http.StatusOK, data)
}

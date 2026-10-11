
package analytics

type TrackInput struct {
	Path       string `json:"path"`
	Referrer   string `json:"referrer"`
	SessionID  string `json:"session_id"`
	DeviceType string `json:"device_type"`
	ScreenW    int    `json:"screen_w"`
}

type Overview struct {
	TotalViews      int64   `json:"total_views"`
	TodayViews      int64   `json:"today_views"`
	WeekViews       int64   `json:"week_views"`
	MonthViews      int64   `json:"month_views"`
	UniqueVisitors  int64   `json:"unique_visitors"`
	UniqueSessions  int64   `json:"unique_sessions"`
	TodayVisitors   int64   `json:"today_visitors"`
	BounceRate      float64 `json:"bounce_rate"`
	AvgSessionSecs  float64 `json:"avg_session_secs"`
}

type TopPath struct {
	Path  string `json:"path"`
	Views int64  `json:"views"`
}

type RealtimeData struct {
	ActiveUsers int64     `json:"active_users"`
	TopPaths    []TopPath `json:"top_paths"`
}

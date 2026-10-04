
package table

type ScanResult struct {
	TenantID   string `json:"tenant_id"`
	TenantSlug string `json:"tenant_slug"`
	TableID    string `json:"table_id"`
	TableNo    string `json:"table_number"`
	QrToken    string `json:"qr_token"`
}

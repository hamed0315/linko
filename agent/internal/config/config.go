
package config

import (
	"os"
	"strconv"
	"time"

	"github.com/joho/godotenv"
)

type Config struct {
	HTTPAddr       string
	PrinterHost    string
	PrinterPort    int
	PrinterName    string
	CharsPerLine   int
	PrintTimeout   time.Duration
	AgentVersion   string
	DefaultCutter  bool
}

func Load() *Config {
	_ = godotenv.Load(".env")

	cfg := &Config{
		HTTPAddr:      getString("AGENT_HTTP_ADDR", ":9200"),
		PrinterHost:   getString("PRINTER_HOST", "127.0.0.1"),
		PrinterPort:   getInt("PRINTER_PORT", 9100),
		PrinterName:   getString("PRINTER_NAME", "mock"),
		CharsPerLine:  getInt("PRINTER_CHARS", 48),
		PrintTimeout:  getDuration("PRINT_TIMEOUT", 5*time.Second),
		AgentVersion:  getString("AGENT_VERSION", "0.1.0"),
		DefaultCutter: getBool("PRINT_CUTTER", true),
	}

	return cfg
}

func getString(k, d string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return d
}

func getInt(k string, d int) int {
	v := os.Getenv(k)
	if v == "" {
		return d
	}
	n, err := strconv.Atoi(v)
	if err != nil {
		return d
	}
	return n
}

func getBool(k string, d bool) bool {
	v := os.Getenv(k)
	if v == "" {
		return d
	}
	b, err := strconv.ParseBool(v)
	if err != nil {
		return d
	}
	return b
}

func getDuration(k string, d time.Duration) time.Duration {
	v := os.Getenv(k)
	if v == "" {
		return d
	}
	t, err := time.ParseDuration(v)
	if err != nil {
		return d
	}
	return t
}

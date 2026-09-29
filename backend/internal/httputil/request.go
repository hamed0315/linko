
package httputil

import (
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"strings"
)

const maxBodyBytes = 1 << 20

func DecodeJSON(r *http.Request, dst any) error {
	if r.Body == nil {
		return errors.New("empty body")
	}

	ct := r.Header.Get("Content-Type")
	if ct != "" && !strings.HasPrefix(ct, "application/json") {
		return errors.New("content-type must be application/json")
	}

	limited := io.LimitReader(r.Body, maxBodyBytes)
	dec := json.NewDecoder(limited)
	dec.DisallowUnknownFields()

	if err := dec.Decode(dst); err != nil {
		return err
	}

	if dec.More() {
		return errors.New("unexpected extra data")
	}

	return nil
}

func ClientIP(r *http.Request) string {
	var raw string

	if v := r.Header.Get("X-Forwarded-For"); v != "" {
		parts := strings.Split(v, ",")
		raw = strings.TrimSpace(parts[0])
	} else if v := r.Header.Get("X-Real-IP"); v != "" {
		raw = strings.TrimSpace(v)
	} else {
		raw = r.RemoteAddr
	}

	return normalizeIP(raw)
}

func UserAgent(r *http.Request) string {
	return r.Header.Get("User-Agent")
}

func normalizeIP(raw string) string {
	if raw == "" {
		return ""
	}

	if host, _, err := net.SplitHostPort(raw); err == nil {
		return host
	}

	return raw
}

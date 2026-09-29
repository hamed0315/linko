
package httputil

import (
	"encoding/json"
	"net/http"
)

type ErrorBody struct {
	Error   string `json:"error"`
	Message string `json:"message,omitempty"`
	Code    string `json:"code,omitempty"`
}

func JSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if v == nil {
		return
	}
	_ = json.NewEncoder(w).Encode(v)
}

func NoContent(w http.ResponseWriter) {
	w.WriteHeader(http.StatusNoContent)
}

func Error(w http.ResponseWriter, status int, code, message string) {
	JSON(w, status, ErrorBody{
		Error:   http.StatusText(status),
		Message: message,
		Code:    code,
	})
}

func BadRequest(w http.ResponseWriter, code, msg string) {
	Error(w, http.StatusBadRequest, code, msg)
}

func Unauthorized(w http.ResponseWriter, code, msg string) {
	Error(w, http.StatusUnauthorized, code, msg)
}

func Forbidden(w http.ResponseWriter, code, msg string) {
	Error(w, http.StatusForbidden, code, msg)
}

func NotFound(w http.ResponseWriter, code, msg string) {
	Error(w, http.StatusNotFound, code, msg)
}

func Conflict(w http.ResponseWriter, code, msg string) {
	Error(w, http.StatusConflict, code, msg)
}

func UnprocessableEntity(w http.ResponseWriter, code, msg string) {
	Error(w, http.StatusUnprocessableEntity, code, msg)
}

func TooManyRequests(w http.ResponseWriter, code, msg string) {
	Error(w, http.StatusTooManyRequests, code, msg)
}

func Internal(w http.ResponseWriter, code, msg string) {
	Error(w, http.StatusInternalServerError, code, msg)
}

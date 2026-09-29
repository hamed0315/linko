
package observability

import (
	"os"

	"go.uber.org/zap"
	"go.uber.org/zap/zapcore"
)

type Logger struct {
	*zap.Logger
}

func NewLogger(env, level string) (*Logger, error) {
	var cfg zap.Config

	if env == "production" {
		cfg = zap.NewProductionConfig()
		cfg.EncoderConfig.TimeKey = "ts"
		cfg.EncoderConfig.EncodeTime = zapcore.ISO8601TimeEncoder
	} else {
		cfg = zap.NewDevelopmentConfig()
		cfg.EncoderConfig.EncodeLevel = zapcore.CapitalColorLevelEncoder
	}

	lvl, err := zapcore.ParseLevel(level)
	if err != nil {
		lvl = zapcore.InfoLevel
	}
	cfg.Level = zap.NewAtomicLevelAt(lvl)

	cfg.OutputPaths = []string{"stdout"}
	cfg.ErrorOutputPaths = []string{"stderr"}

	base, err := cfg.Build()
	if err != nil {
		return nil, err
	}

	return &Logger{base}, nil
}

func MustNewLogger(env, level string) *Logger {
	l, err := NewLogger(env, level)
	if err != nil {
		_, _ = os.Stderr.WriteString("logger init failed: " + err.Error() + "\n")
		os.Exit(1)
	}
	return l
}

func (l *Logger) WithTenant(tenantID string) *Logger {
	return &Logger{l.Logger.With(zap.String("tenant_id", tenantID))}
}

func (l *Logger) WithUser(userID string) *Logger {
	return &Logger{l.Logger.With(zap.String("user_id", userID))}
}

func (l *Logger) WithRequest(requestID string) *Logger {
	return &Logger{l.Logger.With(zap.String("request_id", requestID))}
}

func (l *Logger) Sync() {
	_ = l.Logger.Sync()
}

package httpapi

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"github.com/rsaas/agent/internal/config"
	"github.com/rsaas/agent/internal/escpos"
)

type Server struct {
	cfg     *config.Config
	printer *escpos.Printer
	enc     *escpos.Encoder
	raster  *escpos.Raster
}

func NewServer(cfg *config.Config) *Server {
	return &Server{
		cfg:     cfg,
		printer: escpos.NewPrinter(cfg.PrinterHost, cfg.PrinterPort, cfg.PrintTimeout),
		enc:     escpos.NewEncoder(cfg.CharsPerLine),
		raster:  escpos.NewRaster(384),
	}
}

type healthResp struct {
	Status  string `json:"status"`
	Version string `json:"version"`
	Printer string `json:"printer"`
	Time    string `json:"time"`
}

type textLine struct {
	Text   string `json:"text"`
	Align  string `json:"align"`
	Bold   bool   `json:"bold"`
	Double bool   `json:"double"`
}

type textPrintReq struct {
	Title  string     `json:"title"`
	Lines  []textLine `json:"lines"`
	Footer string     `json:"footer"`
	Cutter bool       `json:"cutter"`
	Drawer bool       `json:"drawer"`
}

type ticketItem struct {
	Name     string `json:"name"`
	Quantity int    `json:"quantity"`
	Notes    string `json:"notes"`
}

type ticketPrintReq struct {
	Station     string       `json:"station"`
	TableNumber string       `json:"table_number"`
	OrderNumber int          `json:"order_number"`
	Items       []ticketItem `json:"items"`
	Notes       string       `json:"notes"`
	Cutter      bool         `json:"cutter"`
}

type rawPrintReq struct {
	Hex    string `json:"hex"`
	Base64 string `json:"base64"`
	Text   string `json:"text"`
	Cutter bool   `json:"cutter"`
}

func (s *Server) Routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/health", s.handleHealth)
	mux.HandleFunc("/print/text", s.handlePrintText)
	mux.HandleFunc("/print/ticket", s.handlePrintTicket)
	mux.HandleFunc("/print/raw", s.handlePrintRaw)
	mux.HandleFunc("/printer/test", s.handlePrinterTest)
	return mux
}

func (s *Server) handleHealth(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, healthResp{
		Status:  "ok",
		Version: s.cfg.AgentVersion,
		Printer: s.printer.Address(),
		Time:    time.Now().Format(time.RFC3339),
	})
}

func (s *Server) handlePrintText(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var in textPrintReq
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		writeError(w, http.StatusBadRequest, "invalid body: "+err.Error())
		return
	}

	s.enc.Reset()
	s.enc.Init()

	if in.Title != "" {
		s.enc.AlignCenter().Bold(true).DoubleSize(true)
		s.enc.Line(in.Title)
		s.enc.DoubleSize(false).Bold(false)
		s.enc.Feed(1)
	}

	for _, l := range in.Lines {
		switch l.Align {
		case "center":
			s.enc.AlignCenter()
		case "right":
			s.enc.AlignRight()
		default:
			s.enc.AlignLeft()
		}
		if l.Double {
			s.enc.DoubleSize(true)
		}
		if l.Bold {
			s.enc.Bold(true)
		}
		s.enc.Line(l.Text)
		if l.Bold {
			s.enc.Bold(false)
		}
		if l.Double {
			s.enc.DoubleSize(false)
		}
	}

	if in.Footer != "" {
		s.enc.Feed(1).AlignCenter().Line(in.Footer)
	}

	s.enc.Feed(3)
	if in.Drawer {
		s.enc.KickDrawer()
	}
	if in.Cutter {
		s.enc.Cut()
	}

	if err := s.printer.Send(s.enc.Bytes()); err != nil {
		writeError(w, http.StatusBadGateway, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "bytes": len(s.enc.Bytes())})
}

func (s *Server) handlePrintTicket(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var in ticketPrintReq
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		writeError(w, http.StatusBadRequest, "invalid body: "+err.Error())
		return
	}

	s.enc.Reset()
	s.enc.Init()

	s.enc.AlignCenter().Bold(true).DoubleSize(true)
	s.enc.Line("TICKET")
	s.enc.DoubleSize(false).Bold(false)

	s.enc.AlignLeft()
	s.enc.Line("Station: " + in.Station)
	if in.TableNumber != "" {
		s.enc.Line("Table: " + in.TableNumber)
	}
	if in.OrderNumber > 0 {
		s.enc.Line(fmtInt("Order #", in.OrderNumber))
	}
	s.enc.Line("Time: " + time.Now().Format("15:04:05"))
	s.enc.Separator()

	for _, it := range in.Items {
		s.enc.Bold(true).DoubleSize(true)
		s.enc.Line(fmt.Sprintf("%dx %s", it.Quantity, it.Name))
		s.enc.DoubleSize(false).Bold(false)
		if it.Notes != "" {
			s.enc.Line("  > " + it.Notes)
		}
	}

	if in.Notes != "" {
		s.enc.Separator()
		s.enc.Line("Notes: " + in.Notes)
	}

	s.enc.Feed(3)
	if in.Cutter {
		s.enc.Cut()
	}

	if err := s.printer.Send(s.enc.Bytes()); err != nil {
		writeError(w, http.StatusBadGateway, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "bytes": len(s.enc.Bytes())})
}

func (s *Server) handlePrintRaw(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var in rawPrintReq
	if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
		writeError(w, http.StatusBadRequest, "invalid body: "+err.Error())
		return
	}

	payload := []byte(in.Text)
	if payload == nil {
		payload = []byte{}
	}

	if err := s.printer.Send(payload); err != nil {
		writeError(w, http.StatusBadGateway, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "bytes": len(payload)})
}

func (s *Server) handlePrinterTest(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	s.enc.Reset()
	s.enc.Init()
	s.enc.AlignCenter().Bold(true).DoubleSize(true)
	s.enc.Line("PRINTER TEST")
	s.enc.DoubleSize(false).Bold(false)
	s.enc.Feed(1)
	s.enc.Line("Agent: " + s.cfg.AgentVersion)
	s.enc.Line("Printer: " + s.printer.Address())
	s.enc.Line("Time: " + time.Now().Format(time.RFC3339))
	s.enc.Separator()
	s.enc.Line("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
	s.enc.Line("0123456789")
	s.enc.Feed(3)
	s.enc.Cut()

	if err := s.printer.Send(s.enc.Bytes()); err != nil {
		writeError(w, http.StatusBadGateway, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]any{"error": msg})
}

func fmtInt(prefix string, n int) string {
	return prefix + itoa(n)
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	neg := false
	if n < 0 {
		neg = true
		n = -n
	}
	var buf [20]byte
	i := len(buf)
	for n > 0 {
		i--
		buf[i] = byte('0' + n%10)
		n /= 10
	}
	if neg {
		i--
		buf[i] = '-'
	}
	return string(buf[i:])
}

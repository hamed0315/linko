
package main

import (
	"encoding/hex"
	"fmt"
	"io"
	"net"
	"os"
	"os/signal"
	"strings"
	"sync"
	"syscall"
	"time"
)

var (
	esc = byte(0x1B)
	gs  = byte(0x1D)
	lf  = byte(0x0A)
	cr  = byte(0x0D)
)

func main() {
	addr := ":9100"
	if len(os.Args) > 1 {
		addr = os.Args[1]
	}

	ln, err := net.Listen("tcp", addr)
	if err != nil {
		fmt.Fprintln(os.Stderr, "listen:", err)
		os.Exit(1)
	}
	defer ln.Close()

	fmt.Println("mock printer listening on", addr)

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, os.Interrupt, syscall.SIGTERM)
	go func() {
		<-sigCh
		ln.Close()
		os.Exit(0)
	}()

	var wg sync.WaitGroup
	for {
		conn, err := ln.Accept()
		if err != nil {
			return
		}
		wg.Add(1)
		go func(c net.Conn) {
			defer wg.Done()
			handle(c)
		}(conn)
	}
}

func handle(conn net.Conn) {
	defer conn.Close()
	_ = conn.SetReadDeadline(time.Now().Add(60 * time.Second))

	buf, err := io.ReadAll(conn)
	if err != nil && err != io.EOF {
		fmt.Println("read error:", err)
		return
	}
	if len(buf) == 0 {
		return
	}

	fmt.Println("──────────────────────────────────────────")
	fmt.Printf("RECEIVED %d bytes from %s\n", len(buf), conn.RemoteAddr())
	fmt.Println("──────────────────────────────────────────")

	decoded := decode(buf)
	if decoded != "" {
		fmt.Println(decoded)
	} else {
		fmt.Println("(no printable text - binary only)")
	}

	fmt.Println("──────────────────────────────────────────")
	fmt.Println("HEX (first 256 bytes):")
	fmt.Println(hex.Dump(prefix(buf, 256)))
	fmt.Println("──────────────────────────────────────────")
}

func prefix(b []byte, n int) []byte {
	if len(b) <= n {
		return b
	}
	return b[:n]
}

func decode(b []byte) string {
	var sb strings.Builder
	i := 0
	inLine := true

	for i < len(b) {
		c := b[i]

		if c == esc && i+1 < len(b) {
			cmd := b[i+1]
			switch cmd {
			case '@':
				sb.WriteString("\n[INIT]")
				i += 2
				continue
			case 'a':
				if i+2 < len(b) {
					align := b[i+2]
					switch align {
					case 0:
						sb.WriteString("\n[LEFT]")
					case 1:
						sb.WriteString("\n[CENTER]")
					case 2:
						sb.WriteString("\n[RIGHT]")
					}
					i += 3
					continue
				}
			case 'E':
				if i+2 < len(b) {
					if b[i+2] == 1 {
						sb.WriteString("[BOLD]")
					} else {
						sb.WriteString("[/BOLD]")
					}
					i += 3
					continue
				}
			case 'p':
				sb.WriteString("\n[DRAWER KICK]")
				i += 5
				continue
			}
		}

		if c == gs && i+1 < len(b) {
			cmd := b[i+1]
			switch cmd {
			case '!':
				if i+2 < len(b) {
					if b[i+2] != 0 {
						sb.WriteString("[DOUBLE]")
					} else {
						sb.WriteString("[/DOUBLE]")
					}
					i += 3
					continue
				}
			case 'V':
				if i+2 < len(b) {
					if b[i+2] == 0x00 {
						sb.WriteString("\n[CUT FULL]\n")
					} else {
						sb.WriteString("\n[CUT PARTIAL]\n")
					}
					i += 3
					continue
				}
			case 'v':
				sb.WriteString("\n[RASTER IMAGE START]\n")
				if i+8 < len(b) {
					xl := int(b[i+4])
					xh := int(b[i+5])
					yl := int(b[i+6])
					yh := int(b[i+7])
					w := xl | (xh << 8)
					h := yl | (yh << 8)
					rowBytes := (w + 7) / 8
					total := rowBytes * h
					sb.WriteString(fmt.Sprintf("[RASTER %dx%d = %d bytes data]\n", w, h, total))
					i += 8 + total
					continue
				}
			}
		}

		if c == lf {
			sb.WriteByte('\n')
			inLine = true
			i++
			continue
		}
		if c == cr {
			i++
			continue
		}

		if c >= 32 && c < 127 {
			if inLine {
				sb.WriteByte(c)
			} else {
				sb.WriteByte(c)
			}
			i++
			continue
		}

		i++
	}

	return sb.String()
}

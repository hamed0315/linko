
package escpos

import (
	"errors"
	"fmt"
	"net"
	"time"
)

type Printer struct {
	Host    string
	Port    int
	Timeout time.Duration
}

func NewPrinter(host string, port int, timeout time.Duration) *Printer {
	if timeout <= 0 {
		timeout = 5 * time.Second
	}
	return &Printer{Host: host, Port: port, Timeout: timeout}
}

func (p *Printer) Address() string {
	return fmt.Sprintf("%s:%d", p.Host, p.Port)
}

func (p *Printer) Send(data []byte) error {
	if len(data) == 0 {
		return errors.New("empty payload")
	}

	conn, err := net.DialTimeout("tcp", p.Address(), p.Timeout)
	if err != nil {
		return fmt.Errorf("dial printer: %w", err)
	}
	defer conn.Close()

	_ = conn.SetWriteDeadline(time.Now().Add(p.Timeout))

	total := 0
	for total < len(data) {
		n, err := conn.Write(data[total:])
		if err != nil {
			return fmt.Errorf("write printer: %w", err)
		}
		total += n
	}
	return nil
}

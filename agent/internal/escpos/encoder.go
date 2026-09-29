
package escpos

import (
	"bytes"
	"strings"
)

const (
	Esc = 0x1B
	GS  = 0x1D
	LF  = 0x0A
	CR  = 0x0D
)

type Encoder struct {
	buf          bytes.Buffer
	charsPerLine int
}

func NewEncoder(charsPerLine int) *Encoder {
	if charsPerLine <= 0 {
		charsPerLine = 48
	}
	return &Encoder{charsPerLine: charsPerLine}
}

func (e *Encoder) Bytes() []byte {
	return e.buf.Bytes()
}

func (e *Encoder) Reset() {
	e.buf.Reset()
}

func (e *Encoder) Init() *Encoder {
	e.buf.Write([]byte{Esc, '@'})
	return e
}

func (e *Encoder) AlignLeft() *Encoder {
	e.buf.Write([]byte{Esc, 'a', 0})
	return e
}

func (e *Encoder) AlignCenter() *Encoder {
	e.buf.Write([]byte{Esc, 'a', 1})
	return e
}

func (e *Encoder) AlignRight() *Encoder {
	e.buf.Write([]byte{Esc, 'a', 2})
	return e
}

func (e *Encoder) Bold(on bool) *Encoder {
	if on {
		e.buf.Write([]byte{Esc, 'E', 1})
	} else {
		e.buf.Write([]byte{Esc, 'E', 0})
	}
	return e
}

func (e *Encoder) DoubleSize(on bool) *Encoder {
	if on {
		e.buf.Write([]byte{GS, '!', 0x11})
	} else {
		e.buf.Write([]byte{GS, '!', 0x00})
	}
	return e
}

func (e *Encoder) Text(s string) *Encoder {
	e.buf.WriteString(s)
	return e
}

func (e *Encoder) Line(s string) *Encoder {
	e.buf.WriteString(s)
	e.buf.WriteByte(LF)
	return e
}

func (e *Encoder) Feed(n int) *Encoder {
	for i := 0; i < n; i++ {
		e.buf.WriteByte(LF)
	}
	return e
}

func (e *Encoder) Separator() *Encoder {
	line := strings.Repeat("-", e.charsPerLine)
	e.buf.WriteString(line)
	e.buf.WriteByte(LF)
	return e
}

func (e *Encoder) DoubleSeparator() *Encoder {
	line := strings.Repeat("=", e.charsPerLine)
	e.buf.WriteString(line)
	e.buf.WriteByte(LF)
	return e
}

func (e *Encoder) Cut() *Encoder {
	e.buf.Write([]byte{GS, 'V', 0x00})
	return e
}

func (e *Encoder) PartialCut() *Encoder {
	e.buf.Write([]byte{GS, 'V', 0x01})
	return e
}

func (e *Encoder) KickDrawer() *Encoder {
	e.buf.Write([]byte{Esc, 'p', 0x00, 0x19, 0xFA})
	return e
}

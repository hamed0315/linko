
package escpos

import (
	"image"
	"image/color"
	"image/draw"
	"image/png"
	"os"

	"golang.org/x/image/font"
	"golang.org/x/image/font/gofont/goregular"
	"golang.org/x/image/font/opentype"
	"golang.org/x/image/math/fixed"
)

type Raster struct {
	Width     int
	Threshold uint8
}

func NewRaster(width int) *Raster {
	if width <= 0 {
		width = 384
	}
	return &Raster{Width: width, Threshold: 128}
}

func (r *Raster) FromImage(img image.Image) []byte {
	b := img.Bounds()
	w := b.Dx()
	h := b.Dy()
	if w > r.Width {
		w = r.Width
	}

	rowBytes := (w + 7) / 8
	strip := make([]byte, 0, rowBytes*h)

	for y := 0; y < h; y++ {
		byteVal := byte(0)
		bitPos := 7
		for x := 0; x < w; x++ {
			c := color.GrayModel.Convert(img.At(b.Min.X+x, b.Min.Y+y)).(color.Gray)
			if c.Y < r.Threshold {
				byteVal |= 1 << uint(bitPos)
			}
			bitPos--
			if bitPos < 0 {
				strip = append(strip, byteVal)
				byteVal = 0
				bitPos = 7
			}
		}
		if bitPos != 7 {
			strip = append(strip, byteVal)
		}
	}

	xl := byte(w & 0xFF)
	xh := byte((w >> 8) & 0xFF)
	yl := byte(h & 0xFF)
	yh := byte((h >> 8) & 0xFF)

	header := []byte{GS, 'v', '0', 0x00, xl, xh, yl, yh}
	return append(header, strip...)
}

func (r *Raster) TextToImage(lines []string, fontSize float64, align string) (image.Image, error) {
	if fontSize <= 0 {
		fontSize = 24
	}

	f, err := opentype.Parse(goregular.TTF)
	if err != nil {
		return nil, err
	}

	face, err := opentype.NewFace(f, &opentype.FaceOptions{
		Size:    fontSize,
		DPI:     72,
		Hinting: font.HintingFull,
	})
	if err != nil {
		return nil, err
	}
	defer face.Close()

	lineHeight := int(fontSize*1.4) + 4
	height := lineHeight * (len(lines) + 1)
	if height < 64 {
		height = 64
	}

	img := image.NewRGBA(image.Rect(0, 0, r.Width, height))
	draw.Draw(img, img.Bounds(), &image.Uniform{color.White}, image.Point{}, draw.Src)

	drawer := &font.Drawer{
		Dst:  img,
		Src:  image.Black,
		Face: face,
	}

	for i, line := range lines {
		lineWidth := drawer.MeasureString(line)
		lineW := lineWidth.Ceil()

		var x int
		switch align {
		case "center":
			x = (r.Width - lineW) / 2
		case "right":
			x = r.Width - lineW - 8
		default:
			x = 8
		}
		if x < 0 {
			x = 0
		}

		y := lineHeight*(i+1) - 4
		drawer.Dot = fixed.P(x, y)
		drawer.DrawString(line)
	}

	return img, nil
}

func (r *Raster) SaveDebugImage(img image.Image, path string) error {
	f, err := os.Create(path)
	if err != nil {
		return err
	}
	defer f.Close()
	return png.Encode(f, img)
}

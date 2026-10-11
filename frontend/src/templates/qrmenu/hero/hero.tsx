
import type { Business } from '../types';

export function Hero({ business }: { business: Business }) {
  const en = (business.name_en || '').trim();
  const fa = (business.name || '').trim();

  // آیا name_en با "CAFE" تموم میشه؟
  const hasCafeSuffix = /CAFE$/i.test(en);
  const brandShort = hasCafeSuffix
    ? en.replace(/\s+CAFE$/i, '').trim().toUpperCase()
    : en.toUpperCase();

  return (
    <section
      style={{
        paddingTop: 40,
        paddingBottom: 24,
        paddingLeft: 20,
        paddingRight: 20,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          maxWidth: 400,
          marginLeft: 'auto',
          marginRight: 'auto',
          padding: '24px 20px 20px',
          position: 'relative',
        }}
      >
        {/* تزئین بالا */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            marginBottom: 18,
            color: 'var(--accent)',
            opacity: 0.7,
          }}
        >
          <OrnamentLine direction="right" />
          <OrnamentIcon />
          <OrnamentLine direction="left" />
        </div>

        {/* برند انگلیسی */}
        {hasCafeSuffix ? (
          <>
            <h1
              style={{
                margin: 0,
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 700,
                fontSize: 38,
                letterSpacing: '0.12em',
                lineHeight: 1,
                color: '#FFFFFF',
                direction: 'ltr',
                textTransform: 'uppercase',
              }}
            >
              {brandShort}
            </h1>

            <div
              style={{
                marginTop: 6,
                marginBottom: 6,
                marginLeft: 'auto',
                marginRight: 'auto',
                height: 1,
                width: 60,
                background: 'var(--accent)',
                opacity: 0.4,
              }}
            />

            <div
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 400,
                fontSize: 14,
                letterSpacing: '0.4em',
                color: 'var(--accent)',
                direction: 'ltr',
                textTransform: 'uppercase',
                paddingLeft: '0.4em',
                marginBottom: 14,
              }}
            >
              CAFE
            </div>
          </>
        ) : (
          <h1
            style={{
              margin: 0,
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 700,
              fontSize: 38,
              letterSpacing: '0.12em',
              lineHeight: 1,
              color: '#FFFFFF',
              direction: 'ltr',
              textTransform: 'uppercase',
              marginBottom: 14,
            }}
          >
            {brandShort || 'CAFE'}
          </h1>
        )}

        {/* نام فارسی */}
        {fa && (
          <div
            style={{
              fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
              fontWeight: 400,
              fontSize: 13,
              letterSpacing: '0.04em',
              color: 'var(--fg-2)',
              lineHeight: 1.4,
              marginBottom: 18,
            }}
          >
            {fa}
          </div>
        )}

        {/* تزئین پایین */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            marginTop: 14,
            color: 'var(--accent)',
            opacity: 0.7,
          }}
        >
          <OrnamentLine direction="right" />
          <OrnamentDot />
          <OrnamentLine direction="left" />
        </div>

        {/* Menu du Jour */}
        <div
          style={{
            marginTop: 20,
            fontFamily: "'Caveat', cursive",
            fontWeight: 400,
            fontSize: 22,
            color: 'var(--accent)',
            letterSpacing: '0.02em',
            direction: 'ltr',
            opacity: 0.9,
            transform: 'rotate(-1.5deg)',
          }}
        >
          Menu du Jour
        </div>
      </div>
    </section>
  );
}

/* ═══ اجزای تزئینی ═══ */

function OrnamentLine({ direction }: { direction: 'right' | 'left' }) {
  return (
    <svg
      width="45"
      height="8"
      viewBox="0 0 45 8"
      fill="none"
      style={{ transform: direction === 'left' ? 'scaleX(-1)' : 'none' }}
    >
      <line
        x1="0"
        y1="4"
        x2="30"
        y2="4"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <circle cx="37" cy="4" r="1.2" fill="currentColor" />
      <circle cx="43" cy="4" r="0.7" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

function OrnamentIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 3 C10 6, 8 7, 6 7 C7 9, 9 9, 10 10 C11 9, 13 9, 14 7 C12 7, 10 6, 10 3 Z"
        fill="currentColor"
      />
      <path
        d="M10 10 C9 12, 8 13, 7 13 C8 14, 9 14, 10 13 C11 14, 12 14, 13 13 C12 13, 11 12, 10 10 Z"
        fill="currentColor"
        opacity="0.7"
      />
      <circle cx="10" cy="15" r="1" fill="currentColor" />
    </svg>
  );
}

function OrnamentDot() {
  return (
    <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
      <circle cx="3" cy="3" r="1.5" fill="currentColor" />
    </svg>
  );
}

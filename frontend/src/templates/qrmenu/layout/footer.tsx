
import { MapPin, Phone, BookOpen, Navigation } from 'lucide-react';
import type { Business, Category } from '../types';
import { Map } from '../map/map';

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-2.5 mb-4">
      <span style={{ height: 1, width: 24, background: 'var(--accent)', opacity: 0.4 }} />
      <span
        style={{
          fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
          fontWeight: 600,
          fontSize: 13,
          letterSpacing: '0.08em',
          color: 'var(--fg-2)',
          whiteSpace: 'nowrap',
        }}
      >
        {children}
      </span>
      <span style={{ height: 1, width: 24, background: 'var(--accent)', opacity: 0.4 }} />
    </div>
  );
}

function SocialIcon({ name, color = 'var(--fg)' }: { name: string; color?: string }) {
  const c = color;
  switch (name) {
    case 'instagram':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5.5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill={c} stroke="none" />
        </svg>
      );
    case 'telegram':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill={c}>
          <path d="M21.94 4.16a1.5 1.5 0 0 0-1.62-.2L3.6 11.02a1.5 1.5 0 0 0 .13 2.79l3.87 1.2 1.45 4.86a1.5 1.5 0 0 0 2.55.6l2.18-2.34 3.95 2.9a1.5 1.5 0 0 0 2.34-.92l2.42-14.13a1.5 1.5 0 0 0-.55-1.82zM9.8 14.2l-.6 3.9-1.05-3.55 8.7-6.17-7.05 5.82z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill={c}>
          <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01zM12.04 20.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z" />
        </svg>
      );
    case 'bale':
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2C7 2 3 5.6 3 10.4c0 3.4 1.6 6.3 4 8.2v3.4l3.4-1.9c.5.1 1.1.1 1.6.1 5 0 9-3.6 9-8.4S17 2 12 2z" />
          <path d="M8.5 10.5h7" />
        </svg>
      );
    case 'x':
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill={c}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    default:
      return null;
  }
}

export function Footer({
  business,
  categories,
  slug,
}: {
  business: Business;
  categories: Category[];
  slug: string;
}) {
  // همیشه ۳ آیکون اصلی
  const socials = [
    { key: 'instagram', url: business.instagram_url, label: 'اینستاگرام' },
    { key: 'telegram', url: business.telegram_url, label: 'تلگرام' },
    { key: 'whatsapp', url: business.whatsapp_url, label: 'واتساپ' },
  ];

  // مسیریابی نشان: اگه lat/lng داری، از مختصات استفاده کن، وگرنه از آدرس
  const mapNeshanUrl =
    business.latitude != null && business.longitude != null
      ? `https://neshan.org/maps/direction/car/${business.latitude},${business.longitude}`
      : business.address_public
      ? `https://neshan.org/maps/search/${encodeURIComponent(business.address_public)}`
      : null;

  return (
    <footer className="mt-12" style={{ borderTop: '1px solid var(--border)' }}>
      <div className="max-w-lg mx-auto px-5 pt-10 pb-8">

        {/* ═══ آدرس ═══ */}
        {business.address_public && (
          <a
            href={mapNeshanUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 py-5 transition-opacity active:opacity-60"
            style={{ borderBottom: '1px solid var(--border-soft)' }}
          >
            <span
              className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{
                background: 'color-mix(in srgb, var(--accent) 12%, var(--elevated))',
                border: '1px solid color-mix(in srgb, var(--accent) 18%, var(--border))',
              }}
            >
              <MapPin size={18} strokeWidth={2.2} style={{ color: 'var(--accent)' }} />
            </span>
            <div className="flex-1 min-w-0">
              <div
                style={{
                  fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                  fontSize: 11,
                  fontWeight: 500,
                  color: 'var(--fg-3)',
                  marginBottom: 4,
                }}
              >
                آدرس
              </div>
              <div
                style={{
                  fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'var(--fg)',
                  lineHeight: 1.5,
                }}
              >
                {business.address_public}
              </div>
            </div>
          </a>
        )}

        {/* ═══ تماس ═══ */}
        {business.phone_public && (
          <a
            href={`tel:${business.phone_public}`}
            className="flex items-center gap-3 py-5 transition-opacity active:opacity-60"
            style={{ borderBottom: '1px solid var(--border-soft)' }}
          >
            <span
              className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{
                background: 'color-mix(in srgb, var(--accent) 12%, var(--elevated))',
                border: '1px solid color-mix(in srgb, var(--accent) 18%, var(--border))',
              }}
            >
              <Phone size={18} strokeWidth={2.2} style={{ color: 'var(--accent)' }} />
            </span>
            <div className="flex-1">
              <div
                style={{
                  fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                  fontSize: 11,
                  fontWeight: 500,
                  color: 'var(--fg-3)',
                  marginBottom: 4,
                }}
              >
                تماس
              </div>
              <div
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontSize: 15,
                  fontWeight: 700,
                  color: 'var(--fg)',
                  direction: 'ltr',
                }}
              >
                {business.phone_public}
              </div>
            </div>
          </a>
        )}

        {/* ═══ درباره کافه ═══ */}
        <div
          className="flex items-center gap-3 py-5"
          style={{ borderBottom: '1px solid var(--border-soft)' }}
        >
          <span
            className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
          >
            <BookOpen size={18} strokeWidth={2.2} style={{ color: 'var(--fg-3)' }} />
          </span>
          <div className="flex-1">
            <div
              style={{
                fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                fontSize: 11,
                fontWeight: 500,
                color: 'var(--fg-3)',
                marginBottom: 4,
              }}
            >
              درباره کافه
            </div>
            <div
              style={{
                fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--fg-2)',
              }}
            >
              به‌زودی...
            </div>
          </div>
        </div>

        {/* ═══ نقشه ═══ */}
        {business.address_public && (
          <div className="pt-10">
            <SectionTitle>موقعیت {business.name} در نقشه</SectionTitle>

            <Map
              address={business.address_public}
              lat={business.latitude ?? undefined}
              lng={business.longitude ?? undefined}
              height={200}
              interactive={false}
            />

            <div className="mt-4">
              <a
                href={mapNeshanUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-95"
                style={{
                  background: 'var(--elevated)',
                  border: '1px solid var(--border)',
                  color: 'var(--fg-2)',
                }}
              >
                <Navigation size={15} strokeWidth={2.4} style={{ color: 'var(--accent)' }} />
                <span
                  style={{
                    fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  مسیریابی در نشان
                </span>
              </a>
            </div>
          </div>
        )}

        {/* ═══ شبکه‌های اجتماعی ═══ */}
        <div className="pt-10" style={{ marginTop: 24, borderTop: '1px solid var(--border-soft)' }}>
          <SectionTitle>
            {business.name} را در شبکه‌های اجتماعی دنبال کنید
          </SectionTitle>
          <div className="flex items-center justify-center flex-wrap" style={{ gap: 14 }}>
            {socials.map((s) => {
              const active = !!s.url;
              return (
                <a
                  key={s.key}
                  href={s.url || '#'}
                  target={active ? '_blank' : '_self'}
                  rel="noopener noreferrer"
                  className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-transform active:scale-90"
                  style={{
                    background: 'var(--elevated)',
                    border: '1px solid var(--border)',
                    opacity: active ? 1 : 0.35,
                    cursor: active ? 'pointer' : 'default',
                  }}
                  aria-label={s.label}
                  onClick={(e) => {
                    if (!active) e.preventDefault();
                  }}
                >
                  <SocialIcon name={s.key} />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* ═══ Powered by ═══ */}
      <div className="py-12 px-5 relative overflow-hidden" style={{ borderTop: '1px solid var(--border)' }}>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 50% 100%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 70%)',
          }}
        />
        <div className="relative max-w-lg mx-auto flex flex-col items-center text-center">
          <div
            style={{
              fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
              fontSize: 11,
              letterSpacing: '0.15em',
              color: 'var(--fg-3)',
              marginBottom: 16,
              fontWeight: 500,
            }}
          >
            قدرت گرفته توسط
          </div>

          <a
            href="https://qr-menus.ir"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none' }}
          >
            <span
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 700,
                fontSize: 30,
                letterSpacing: '0.06em',
                color: 'var(--accent)',
                direction: 'ltr',
                textShadow: '0 0 30px color-mix(in srgb, var(--accent) 50%, transparent)',
                lineHeight: 1,
              }}
            >
              QR_MENUS.IR
            </span>
          </a>

          <div className="mt-5 flex items-center gap-3" style={{ color: 'var(--fg-3)' }}>
            <div className="h-px w-8" style={{ background: 'var(--border)' }} />
            <span style={{ fontSize: 10, letterSpacing: '0.1em', opacity: 0.7 }}>© ۱۴۰۴</span>
            <div className="h-px w-8" style={{ background: 'var(--border)' }} />
          </div>
        </div>
      </div>
    </footer>
  );
}

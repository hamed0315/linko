
import Link from 'next/link';
import { Flame, Star } from 'lucide-react';
import type { Item } from '../types';

export function PopularSection({
  slug,
  items,
}: {
  slug: string;
  items: Item[];
}) {
  if (items.length === 0) return null;

  return (
    <section className="pt-4 pb-12">
      <div className="px-5 mb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: 'color-mix(in srgb, var(--accent) 18%, transparent)' }}
          >
            <Flame size={18} strokeWidth={2.6} style={{ color: 'var(--accent)' }} />
          </div>
          <h2
            style={{
              fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
              fontWeight: 600,
              fontSize: 20,
              letterSpacing: '-0.01em',
              color: 'var(--fg)',
            }}
          >
            پیشنهادی
          </h2>
        </div>
      </div>

      <div
        className="no-scrollbar"
        style={{
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollSnapType: 'x mandatory',
          scrollPaddingInline: 20,
          paddingInline: 20,
          WebkitOverflowScrolling: 'touch',
          overscrollBehaviorX: 'contain',
          display: 'flex',
          gap: 14,
          paddingBottom: 6,
        }}
      >
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/${slug}/i/${item.id}`}
            className="group"
            style={{
              flexShrink: 0,
              width: '46vw',
              maxWidth: 190,
              scrollSnapAlign: 'start',
              scrollSnapStop: 'always',
              borderRadius: 22,
              overflow: 'hidden',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div
              className="relative"
              style={{
                width: '100%',
                aspectRatio: '1 / 1',
                background: 'var(--elevated)',
                overflow: 'hidden',
              }}
            >
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    background:
                      'linear-gradient(135deg, color-mix(in srgb, var(--accent) 20%, var(--elevated)), var(--elevated))',
                    fontSize: 48,
                  }}
                >
                  ☕
                </div>
              )}

              <div
                className="absolute inset-x-0 bottom-0 pointer-events-none"
                style={{
                  height: '50%',
                  background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 100%)',
                }}
              />

              {item.tags?.includes('popular') && (
                <div
                  className="absolute flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-bold"
                  style={{
                    top: 10,
                    right: 10,
                    background: 'color-mix(in srgb, var(--accent) 90%, transparent)',
                    backdropFilter: 'blur(10px)',
                    color: '#FFFFFF',
                    boxShadow: '0 4px 12px color-mix(in srgb, var(--accent) 45%, transparent)',
                  }}
                >
                  <Flame size={9} strokeWidth={2.8} />
                  پیشنهاد
                </div>
              )}

              <div
                className="absolute flex items-center gap-1 px-1.5 py-0.5 rounded-full"
                style={{
                  top: 10,
                  left: 10,
                  background: 'rgba(0,0,0,0.55)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <Star size={9} fill="var(--accent)" stroke="var(--accent)" />
                <span className="text-[9px] font-bold num" style={{ color: '#FFFFFF' }}>
                  4.7
                </span>
              </div>
            </div>

            <div className="p-3">
              <div
                className="font-bold line-clamp-1 mb-1.5"
                style={{ fontSize: 13, letterSpacing: '-0.01em' }}
              >
                {item.name}
              </div>

              {item.price > 0 ? (
                <div className="flex items-baseline gap-1">
                  <span
                    className="text-[13.5px] font-black num"
                    style={{ color: 'var(--fg)' }}
                  >
                    {item.price.toLocaleString('en-US')}
                  </span>
                  <span className="text-[9px]" style={{ color: 'var(--fg-3)' }}>
                    تومان
                  </span>
                </div>
              ) : (
                <div className="text-[11px]" style={{ color: 'var(--fg-3)' }}>
                  به‌زودی
                </div>
              )}
            </div>
          </Link>
        ))}

        <div style={{ width: 8, flexShrink: 0 }} />
      </div>
    </section>
  );
}

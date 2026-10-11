
import Link from 'next/link';
import { Star, Flame, Plus } from 'lucide-react';
import type { Item } from '../types';

export function FoodList({
  slug,
  items,
  tableNumber,
}: {
  slug: string;
  items: Item[];
  tableNumber?: number | null;
}) {
  if (items.length === 0) return null;

  const qs = tableNumber ? `?t=${tableNumber}` : '';

  return (
    <div className="px-4 pb-6 flex flex-col gap-4">
      {items.map((item) => {
        const isPopular = item.tags?.includes('popular');

        return (
          <Link
            key={item.id}
            href={`/${slug}/i/${item.id}${qs}`}
            className="group relative block w-full overflow-hidden transition-transform active:scale-[0.98]"
            style={{
              aspectRatio: '5 / 4',
              borderRadius: 26,
              background: 'var(--surface)',
              direction: 'ltr',
            }}
          >
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                loading="lazy"
              />
            ) : (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  background:
                    'linear-gradient(135deg, color-mix(in srgb, var(--accent) 25%, var(--elevated)), var(--elevated))',
                  fontSize: 90,
                }}
              >
                ☕
              </div>
            )}

            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 35%, rgba(0,0,0,0.1) 60%, transparent 80%)',
              }}
            />

            {/* Rating — بالا چپ */}
            <div
              className="absolute flex items-center gap-1.5 px-2.5 py-1.5 rounded-full"
              style={{
                top: 14,
                left: 14,
                background: 'rgba(10, 9, 8, 0.55)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
            >
              <Star size={11} fill="var(--accent)" stroke="var(--accent)" />
              <span
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontWeight: 700,
                  fontSize: 11,
                  color: '#FFFFFF',
                  direction: 'ltr',
                }}
              >
                4.7
              </span>
              <span
                style={{
                  fontFamily: "'Inter', system-ui, sans-serif",
                  fontWeight: 400,
                  fontSize: 10,
                  color: 'rgba(255,255,255,0.6)',
                  direction: 'ltr',
                }}
              >
                (320)
              </span>
            </div>

            {/* Badge محبوب — بالا راست */}
            {isPopular && (
              <div
                className="absolute flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-bold"
                style={{
                  top: 14,
                  right: 14,
                  background: 'var(--accent)',
                  color: '#FFFFFF',
                  boxShadow: '0 6px 16px color-mix(in srgb, var(--accent) 45%, transparent)',
                }}
              >
                <Flame size={10} strokeWidth={2.8} />
                محبوب
              </div>
            )}

            <div
              className="absolute bottom-0 inset-x-0 p-4 flex items-end justify-between gap-3"
              style={{ direction: 'rtl' }}
            >
              <div className="flex-1 min-w-0">
                <h3
                  className="mb-1.5 line-clamp-1"
                  style={{
                    fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                    fontWeight: 700,
                    fontSize: 19,
                    color: '#FFFFFF',
                    letterSpacing: '-0.01em',
                    textShadow: '0 2px 12px rgba(0,0,0,0.7)',
                  }}
                >
                  {item.name}
                </h3>

                {item.price > 0 ? (
                  <div className="flex items-baseline gap-1.5">
                    <span
                      style={{
                        fontFamily: "'Inter', system-ui, sans-serif",
                        fontWeight: 700,
                        fontSize: 17,
                        color: '#FFFFFF',
                        letterSpacing: '-0.02em',
                        direction: 'ltr',
                        textShadow: '0 2px 8px rgba(0,0,0,0.7)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.price.toLocaleString('en-US')}
                    </span>
                    <span
                      style={{
                        fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                        fontWeight: 500,
                        fontSize: 11,
                        color: 'rgba(255,255,255,0.75)',
                      }}
                    >
                      تومان
                    </span>
                  </div>
                ) : (
                  <span className="text-[13px]" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    به‌زودی
                  </span>
                )}
              </div>

              <div
                className="flex-shrink-0 rounded-full flex items-center justify-center transition-transform group-active:scale-90"
                style={{
                  width: 50,
                  height: 50,
                  background: 'var(--accent)',
                  boxShadow:
                    '0 8px 24px color-mix(in srgb, var(--accent) 55%, transparent), inset 0 1px 0 rgba(255,255,255,0.25)',
                }}
              >
                <Plus size={24} strokeWidth={3} color="#FFFFFF" />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

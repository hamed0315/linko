
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import type { Category } from '../types';

const ICON_FALLBACK = '☕';

export function CategoryGrid({
  slug,
  categories,
}: {
  slug: string;
  categories: Category[];
}) {
  if (categories.length === 0) return null;

  return (
    <section className="px-4 pt-10 pb-12">
      <div className="px-1 mb-6 flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: 'color-mix(in srgb, var(--accent) 18%, transparent)' }}
        >
          <BookOpen size={18} strokeWidth={2.4} style={{ color: 'var(--accent)' }} />
        </div>
        <h2
          style={{
            fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
            fontWeight: 700,
            fontSize: 20,
            letterSpacing: '-0.01em',
            color: 'var(--fg)',
            margin: 0,
          }}
        >
          منوی ما
        </h2>
      </div>

      <div className="grid grid-cols-3 gap-x-5 gap-y-8">
        {categories
          .filter((cat) => cat.item_count > 0)
          .map((cat) => (
            <Link
              key={cat.id}
              href={`/${slug}/c/${cat.id}`}
              className="flex flex-col items-center transition-transform active:scale-[0.94]"
            >
              <div
                className="relative flex items-center justify-center w-full mx-auto"
                style={{
                  aspectRatio: '1 / 1',
                  maxWidth: 90,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--accent) 12%, var(--elevated)), var(--surface) 75%)',
                  border: '1px solid color-mix(in srgb, var(--accent) 18%, var(--border))',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
                }}
              >
                <div
                  className="absolute pointer-events-none rounded-full"
                  style={{
                    inset: 0,
                    background:
                      'radial-gradient(circle at 50% 100%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 55%)',
                  }}
                />
                <div
                  className="relative flex items-center justify-center"
                  style={{ width: '70%', height: '70%' }}
                >
                  {cat.icon_3d_url ? (
                    <img
                      src={cat.icon_3d_url}
                      alt={cat.name}
                      className="object-contain w-full h-full"
                      style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.4))' }}
                      loading="lazy"
                    />
                  ) : (
                    <span style={{ fontSize: 32 }}>{cat.icon_emoji || ICON_FALLBACK}</span>
                  )}
                </div>
              </div>
              <h3
                className="mt-3.5 text-center leading-tight line-clamp-2 w-full px-0.5"
                style={{
                  fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                  fontWeight: 600,
                  fontSize: 12.5,
                  letterSpacing: '-0.01em',
                  color: 'var(--fg)',
                }}
              >
                {cat.name}
              </h3>
            </Link>
          ))}
      </div>
    </section>
  );
}

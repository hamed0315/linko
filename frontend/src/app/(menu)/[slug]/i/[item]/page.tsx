
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Heart, Star, Flame, Bell } from 'lucide-react';
import { fetchFullMenu } from '@/lib/menu-api';
import { QRMenuShell } from '@/templates/qrmenu';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; item: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { slug, item: itemId } = await params;
  const { t } = await searchParams;
  const tableNumber = t ? Number(t) : null;

  const data = await fetchFullMenu(slug);
  if (!data) notFound();

  const { business, categories, items } = data;
  const item = items.find((i) => i.id === itemId);
  if (!item) notFound();

  const category = categories.find((c) => c.id === item.category_id);
  const isPopular = item.tags?.includes('popular');
  const isNew = item.tags?.includes('new');

  const backHref = category
    ? `/${slug}/c/${category.id}${tableNumber ? `?t=${tableNumber}` : ''}`
    : `/${slug}${tableNumber ? `?t=${tableNumber}` : ''}`;

  return (
    <QRMenuShell accentColor={business.accent_color}>
      {/* عکس */}
      <div className="relative w-full" style={{ height: '56dvh', minHeight: 380 }}>
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background:
                'linear-gradient(135deg, color-mix(in srgb, var(--accent) 25%, var(--elevated)), var(--elevated))',
              fontSize: 120,
            }}
          >
            ☕
          </div>
        )}

        {/* گرادیان بالا */}
        <div
          className="absolute inset-x-0 top-0 pointer-events-none"
          style={{
            height: 160,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%)',
          }}
        />

        {/* گرادیان پایین (نرم) */}
        <div
          className="absolute inset-x-0 bottom-0 pointer-events-none"
          style={{
            height: 80,
            background: 'linear-gradient(to top, var(--canvas) 0%, transparent 100%)',
          }}
        />

        {/* هدر شناور */}
        <div className="absolute top-0 inset-x-0 safe-top z-20">
          <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <Link
              href={backHref}
              className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-transform active:scale-90"
              style={{
                background: 'rgba(10, 9, 8, 0.55)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
              aria-label="بازگشت"
            >
              <ChevronRight size={20} strokeWidth={2.5} color="#FFFFFF" />
            </Link>

            <button
              className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-transform active:scale-90"
              style={{
                background: 'rgba(10, 9, 8, 0.55)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}
              aria-label="علاقه‌مندی"
            >
              <Heart size={18} strokeWidth={2.3} color="#FFFFFF" />
            </button>
          </div>
        </div>
      </div>

      {/* کارت شناور */}
      <div className="relative -mt-8 z-30">
        <div
          className="max-w-lg mx-auto rounded-t-[32px] px-6 pt-7 pb-40"
          style={{ background: 'var(--canvas)' }}
        >
          {/* Rating + دسته */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Star size={15} fill="var(--accent)" stroke="var(--accent)" />
              <span className="text-[13px] font-bold num" style={{ color: 'var(--fg)' }}>
                4.7
              </span>
              <span className="text-[11px] num" style={{ color: 'var(--fg-3)' }}>
                (320 امتیاز)
              </span>
            </div>

            {category && (
              <span
                className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                style={{
                  background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                  color: 'var(--accent)',
                  border: '1px solid color-mix(in srgb, var(--accent) 22%, transparent)',
                }}
              >
                {category.name}
              </span>
            )}
          </div>

          {/* Badges */}
          {(isPopular || isNew) && (
            <div className="flex items-center gap-2 mb-4">
              {isPopular && (
                <span
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold"
                  style={{
                    background: 'var(--accent)',
                    color: '#FFFFFF',
                    boxShadow: '0 4px 12px color-mix(in srgb, var(--accent) 40%, transparent)',
                  }}
                >
                  <Flame size={10} strokeWidth={2.8} />
                  منتخب
                </span>
              )}
              {isNew && (
                <span
                  className="px-2.5 py-1 rounded-full text-[10px] font-bold"
                  style={{
                    background: 'color-mix(in srgb, var(--accent) 12%, transparent)',
                    color: 'var(--accent)',
                  }}
                >
                  جدید
                </span>
              )}
            </div>
          )}

          {/* اسم */}
          <h1
            className="font-black leading-[1.15] mb-5"
            style={{ fontSize: 28, letterSpacing: '-0.03em' }}
          >
            {item.name}
          </h1>

          <div style={{ height: 1, background: 'var(--border)', marginBottom: 22 }} />

          {/* توضیحات */}
          {item.description && (
            <div className="mb-6">
              <h2 className="text-[14px] font-bold mb-2.5" style={{ color: 'var(--fg)' }}>
                توضیحات
              </h2>
              <p className="text-[13.5px] leading-[1.85]" style={{ color: 'var(--fg-2)' }}>
                {item.description}
              </p>
            </div>
          )}

        </div>
      </div>

      {/* نوار پایین */}
      <div
        className="fixed bottom-0 inset-x-0 z-50 safe-bottom"
        style={{
          background: 'color-mix(in srgb, var(--canvas) 94%, transparent)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid var(--border)',
        }}
      >
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <button
            className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform active:scale-95"
            style={{
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
            }}
            aria-label="صدا زدن گارسون"
          >
            <Bell size={21} strokeWidth={2.2} style={{ color: 'var(--fg-2)' }} />
          </button>

          <button
            disabled={item.price <= 0}
            className="flex-1 h-14 rounded-2xl flex items-center justify-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-50"
            style={{
              background: item.price > 0 ? 'var(--accent)' : 'var(--elevated)',
              boxShadow:
                item.price > 0
                  ? '0 8px 24px color-mix(in srgb, var(--accent) 40%, transparent)'
                  : 'none',
            }}
          >
            {item.price > 0 ? (
              <>
                <span className="text-[17px] font-black num" style={{ color: '#FFFFFF' }}>
                  {item.price.toLocaleString('en-US')}
                </span>
                <span
                  className="text-[12px] font-semibold"
                  style={{ color: 'rgba(255,255,255,0.85)' }}
                >
                  تومان
                </span>
              </>
            ) : (
              <span className="text-[15px] font-bold" style={{ color: 'var(--fg-3)' }}>
                به‌زودی
              </span>
            )}
          </button>
        </div>
      </div>
    </QRMenuShell>
  );
}


'use client';

import Link from 'next/link';
import { useFullMenu } from '@/lib/menu-client';
import { QRMenuShell } from '@/templates/qrmenu';
import { Header } from '@/templates/qrmenu/layout/header';
import { Footer } from '@/templates/qrmenu/layout/footer';
import { Hero } from '@/templates/qrmenu/hero/hero';
import { CategoryGrid } from '@/templates/qrmenu/menu/category-grid';
import { PopularSection } from '@/templates/qrmenu/menu/popular-section';
import { MenuPageSkeleton } from '@/templates/qrmenu/skeleton';

export function MenuClient({
  slug,
  tableNumber,
}: {
  slug: string;
  tableNumber: number | null;
}) {
  const { data, error, isLoading } = useFullMenu(slug);

  if (isLoading && !data) {
    return (
      <QRMenuShell>
        <MenuPageSkeleton />
      </QRMenuShell>
    );
  }

  if (error || !data) {
    return (
      <QRMenuShell>
        <div
          className="min-h-dvh flex flex-col items-center justify-center gap-4 px-8 text-center"
          style={{ color: 'var(--fg-2)' }}
        >
          <div className="text-[18px] font-bold" style={{ color: 'var(--fg)' }}>
            منو یافت نشد
          </div>
          <div className="text-[13px]">
            لطفاً لینک را بررسی کن یا دوباره تلاش کن.
          </div>
          <Link
            href="/"
            className="mt-3 px-6 h-12 rounded-2xl flex items-center justify-center font-bold"
            style={{ background: 'var(--accent)', color: '#FFFFFF' }}
          >
            بازگشت
          </Link>
        </div>
      </QRMenuShell>
    );
  }

  const { business, categories, items } = data;
  const available = items.filter((i) => i.available);
  const tagged = available.filter(
    (i) => i.tags?.includes('popular') || i.tags?.includes('special')
  );
  const popular = (tagged.length > 0 ? tagged : available).slice(0, 20);

  return (
    <QRMenuShell accentColor={business.accent_color}>
      <Header
        business={business}
        categories={categories}
        items={available}
        slug={slug}
      />

      <div className="max-w-lg mx-auto pb-2">
        <Hero business={business} />
        <CategoryGrid slug={slug} categories={categories} />
        <PopularSection slug={slug} items={popular} />
      </div>

      <div className="max-w-lg mx-auto">
        <Footer business={business} categories={categories} slug={slug} />
      </div>
    </QRMenuShell>
  );
}

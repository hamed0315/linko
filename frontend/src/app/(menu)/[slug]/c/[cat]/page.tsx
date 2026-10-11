
import { notFound } from 'next/navigation';
import { fetchFullMenu } from '@/lib/menu-api';
import { QRMenuShell } from '@/templates/qrmenu';
import { SubHeader } from '@/templates/qrmenu/layout/sub-header';
import { FilterChips } from '@/templates/qrmenu/menu/filter-chips';
import { FoodList } from '@/templates/qrmenu/menu/food-list';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; cat: string }>;
  searchParams: Promise<{ t?: string; filter?: string }>;
}) {
  const { slug, cat } = await params;
  const { t, filter } = await searchParams;
  const tableNumber = t ? Number(t) : null;
  const activeFilter = filter || 'all';

  const data = await fetchFullMenu(slug);
  if (!data) notFound();

  const { business, categories, items } = data;
  const category = categories.find((c) => c.id === cat);
  if (!category) notFound();

  let catItems = items.filter((i) => i.category_id === cat);

  if (activeFilter === 'popular') {
    catItems = catItems.filter((i) => i.tags?.includes('popular'));
  } else if (activeFilter === 'cheap') {
    catItems = [...catItems].sort((a, b) => a.price - b.price).slice(0, 10);
  } else if (activeFilter === 'special') {
    catItems = catItems.filter((i) => i.tags?.includes('special'));
  }

  const backHref = tableNumber ? `/${slug}?t=${tableNumber}` : `/${slug}`;
  const qs = tableNumber ? `&t=${tableNumber}` : '';

  return (
    <QRMenuShell accentColor={business.accent_color}>
      <SubHeader
        backHref={backHref}
        businessNameEn={business.name_en}
        businessNameFa={business.name}
      />
      <div className="max-w-lg mx-auto px-5 pt-10 pb-6 text-center">
        <h1 style={{ fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif', fontWeight: 800, fontSize: 32, lineHeight: 1.15, color: 'var(--fg)', margin: 0 }}>
          {category.name}
        </h1>
        <div style={{ marginTop: 14, marginBottom: 14, marginLeft: 'auto', marginRight: 'auto', height: 1, width: 40, background: 'var(--accent)', opacity: 0.5 }} />
        <p style={{ fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif', fontWeight: 400, fontSize: 12.5, color: 'var(--fg-3)', margin: 0 }}>
          {catItems.length.toLocaleString('fa-IR')} آیتم تازه، آماده سفارش
        </p>
      </div>
      <div className="max-w-lg mx-auto">
        <FilterChips basePath={`/${slug}/c/${cat}`} activeFilter={activeFilter} qs={qs} />
      </div>
      <div className="max-w-lg pt-4 pb-8" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
        {catItems.length > 0 ? (
          <FoodList slug={slug} items={catItems} tableNumber={tableNumber} />
        ) : (
          <div className="text-center py-20 px-8" style={{ fontSize: 14, color: 'var(--fg-3)' }}>
            در این بخش هنوز آیتمی ثبت نشده
          </div>
        )}
      </div>
    </QRMenuShell>
  );
}

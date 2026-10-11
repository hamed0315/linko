
import { MenuClient } from './menu-client';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function MenuPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { slug } = await params;
  const { t } = await searchParams;
  const tableNumber = t ? Number(t) : null;

  return <MenuClient slug={slug} tableNumber={tableNumber} />;
}

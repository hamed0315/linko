
import { NextResponse } from 'next/server';
import { resolveQr } from '@/lib/menu-api';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ qr: string }> }
) {
  const { qr } = await params;
  const resolved = await resolveQr(qr);

  if (!resolved) {
    return NextResponse.redirect(new URL('/', process.env.NEXT_PUBLIC_SITE_URL || 'https://qr-menus.ir'));
  }

  const target = resolved.table_number
    ? `/${resolved.tenant_slug}?t=${resolved.table_number}`
    : `/${resolved.tenant_slug}`;

  return NextResponse.redirect(
    new URL(target, process.env.NEXT_PUBLIC_SITE_URL || 'https://qr-menus.ir')
  );
}

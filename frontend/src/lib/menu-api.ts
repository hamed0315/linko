
import type { FullMenu } from '@/templates/qrmenu/types';

// server-side (Node) نیاز به absolute URL داره
// client-side می‌تونه relative باشه
const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api/v1';
// هاردکد برای دیباگ — اگه این کار کرد، بعد env رو fix می‌کنیم
const SERVER_API_BASE = 'http://127.0.0.1:8080/api/v1';

function apiBase(): string {
  if (typeof window === 'undefined') {
    // server-side
    return API_BASE.startsWith('http') ? API_BASE : SERVER_API_BASE;
  }
  // client-side
  return API_BASE;
}

export async function fetchFullMenu(slug: string): Promise<FullMenu | null> {
  const url = `${apiBase()}/public/business/full-menu/${slug}`;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
      console.error('[fetchFullMenu]', url, res.status);
      return null;
    }
    return (await res.json()) as FullMenu;
  } catch (e) {
    console.error('[fetchFullMenu] error', url, e);
    return null;
  }
}

export async function resolveQr(qrToken: string): Promise<{
  tenant_slug: string;
  table_number: number | null;
} | null> {
  const url = `${apiBase()}/public/tables/resolve/${qrToken}`;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

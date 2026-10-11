
'use client';

import useSWR from 'swr';
import type { FullMenu } from '@/templates/qrmenu/types';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'https://qr-menus.ir/api/v1';

const CACHE_PREFIX = 'qrmenu:v1:';
const CACHE_TTL = 24 * 60 * 60 * 1000;

type CacheEntry = { at: number; data: FullMenu };

export function loadCache(slug: string): FullMenu | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + slug);
    if (!raw) return null;
    const entry: CacheEntry = JSON.parse(raw);
    if (Date.now() - entry.at > CACHE_TTL) {
      localStorage.removeItem(CACHE_PREFIX + slug);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

export function saveCache(slug: string, data: FullMenu) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      CACHE_PREFIX + slug,
      JSON.stringify({ at: Date.now(), data })
    );
  } catch {
    // quota full — ignore
  }
}

async function fetcher(url: string): Promise<FullMenu> {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as FullMenu;
}

export function useFullMenu(slug: string) {
  const key = slug ? `${API_BASE}/public/business/full-menu/${slug}` : null;
  const cached = typeof window !== 'undefined' ? loadCache(slug) : null;

  const swr = useSWR<FullMenu>(key, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    dedupingInterval: 300_000,
    keepPreviousData: true,
    fallbackData: cached || undefined,
  });

  if (swr.data && (!cached || swr.data !== cached)) {
    saveCache(slug, swr.data);
  }

  return {
    data: swr.data,
    error: swr.error,
    isLoading: swr.isLoading && !swr.data,
  };
}

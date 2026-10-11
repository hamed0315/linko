
'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

const GENERIC = ['cafe', 'coffee', 'restaurant', 'shop', 'store', 'qr', 'qrmenu'];

export function SubHeader({
  backHref,
  businessNameEn,
  businessNameFa,
  categoryName,
}: {
  backHref: string;
  businessNameEn: string | null;
  businessNameFa?: string | null;
  categoryName?: string;
}) {
  let brand = 'QRMENU';

  if (businessNameEn && businessNameEn.trim()) {
    const word = businessNameEn.split(' ')[0].toUpperCase().trim();
    if (word.length >= 2 && !GENERIC.includes(word.toLowerCase())) {
      brand = word;
    }
  }

  if (brand === 'QRMENU' && businessNameFa && businessNameFa.trim()) {
    brand = businessNameFa.trim();
  }

  const isLatin = /[A-Za-z]/.test(brand);

  return (
    <header className="glass-header safe-top sticky top-0 z-40">
      <div className="max-w-lg mx-auto px-4 h-16 grid grid-cols-3 items-center">
        <div className="justify-self-start">
          <Link
            href={backHref}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-transform active:scale-90"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
            aria-label="بازگشت"
          >
            <ChevronRight size={20} strokeWidth={2.4} style={{ color: 'var(--fg)' }} />
          </Link>
        </div>

        <div className="justify-self-center min-w-0 max-w-full">
          <span
            style={{
              display: 'block',
              textAlign: 'center',
              fontFamily: isLatin
                ? "'Cormorant Garamond', serif"
                : 'Estedad, Vazirmatn, system-ui, sans-serif',
              fontWeight: 700,
              fontSize: isLatin ? 18 : 15,
              letterSpacing: isLatin ? '0.12em' : '0',
              color: '#FFFFFF',
              direction: isLatin ? 'ltr' : 'rtl',
              textTransform: isLatin ? 'uppercase' : 'none',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textShadow: '0 0 8px rgba(255,255,255,0.4), 0 0 20px rgba(255,255,255,0.2)',
              lineHeight: 1,
            }}
          >
            {brand}
          </span>
        </div>

        <div className="justify-self-end min-w-0">
          {categoryName && (
            <span
              className="block text-center truncate"
              style={{
                fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
                fontWeight: 500,
                fontSize: 12,
                color: 'var(--fg-3)',
                maxWidth: 100,
              }}
            >
              {categoryName}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

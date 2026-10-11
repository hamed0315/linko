
'use client';

import type { Item } from '../types';
import { Rating } from '../ui';
import { Badge } from '../ui';
import { TapScale } from '../motion';

export function FoodCard({
  item,
  onOpen,
  priority,
}: {
  item: Item;
  onOpen: (item: Item) => void;
  priority?: boolean;
}) {
  const isPopular = item.tags?.includes('popular');
  const isNew = item.tags?.includes('new');

  return (
    <TapScale scale={0.98}>
      <button
        onClick={() => onOpen(item)}
        className="relative w-full rounded-3xl overflow-hidden text-right"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          height: 260,
        }}
      >
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            className="absolute inset-0 w-full h-full object-cover"
            loading={priority ? 'eager' : 'lazy'}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(135deg, var(--elevated), var(--surface))',
            }}
          />
        )}

        <div className="grad-bottom-strong absolute inset-0" />

        {(isPopular || isNew) && (
          <div className="absolute top-4 right-4 flex gap-2">
            {isPopular && <Badge variant="accent">محبوب</Badge>}
            {isNew && <Badge variant="soft">جدید</Badge>}
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3
              className="text-lg font-bold mb-1.5 line-clamp-1"
              style={{ color: '#FFFFFF' }}
            >
              {item.name}
            </h3>
            <div className="flex items-baseline gap-1">
              {item.price > 0 ? (
                <>
                  <span className="text-base font-bold num" style={{ color: '#FFFFFF' }}>
                    {item.price.toLocaleString('fa-IR')}
                  </span>
                  <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.65)' }}>
                    تومان
                  </span>
                </>
              ) : (
                <span className="text-base font-bold" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  —
                </span>
              )}
            </div>
          </div>

          <div
            className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
            style={{
              background: 'var(--accent)',
              boxShadow: '0 8px 24px color-mix(in srgb, var(--accent) 40%, transparent)',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
        </div>
      </button>
    </TapScale>
  );
}

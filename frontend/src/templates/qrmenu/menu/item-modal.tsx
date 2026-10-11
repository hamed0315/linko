
'use client';

import { useEffect } from 'react';
import { Drawer } from 'vaul';
import { X } from 'lucide-react';
import type { Item } from '../types';
import { Badge } from '../ui';

export function ItemModal({
  item,
  open,
  onClose,
}: {
  item: Item | null;
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  return (
    <Drawer.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay
          className="fixed inset-0 z-50"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}
        />
        <Drawer.Content
          className="fixed bottom-0 left-0 right-0 z-50 rounded-t-[32px] flex flex-col outline-none overflow-hidden safe-bottom"
          style={{ background: 'var(--canvas)', maxHeight: '96dvh' }}
        >
          {item && (
            <>
              <div
                className="absolute top-3 left-1/2 -translate-x-1/2 z-30 w-10 h-1 rounded-full"
                style={{ background: 'rgba(255,255,255,0.25)' }}
              />

              <div className="flex-1 overflow-y-auto no-scrollbar">
                <div
                  className="relative w-full"
                  style={{ height: '48dvh', minHeight: 320 }}
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="absolute inset-0"
                      style={{
                        background: 'linear-gradient(135deg, var(--elevated), var(--surface))',
                      }}
                    />
                  )}

                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(to top, rgba(10,9,8,0.95) 0%, rgba(10,9,8,0.2) 35%, transparent 60%)',
                    }}
                  />

                  <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 w-11 h-11 rounded-full flex items-center justify-center"
                    style={{
                      background: 'rgba(0,0,0,0.5)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255,255,255,0.12)',
                    }}
                    aria-label="بستن"
                  >
                    <X size={18} strokeWidth={2.5} color="#FFFFFF" />
                  </button>
                </div>

                <div
                  className="relative -mt-10 rounded-t-[32px] px-6 pt-7 pb-8"
                  style={{ background: 'var(--canvas)' }}
                >
                  {item.tags?.includes('popular') && (
                    <div className="mb-4">
                      <Badge variant="accent">محبوب</Badge>
                    </div>
                  )}

                  <Drawer.Title
                    className="font-bold leading-tight mb-2"
                    style={{ fontSize: 28, letterSpacing: '-0.02em' }}
                  >
                    {item.name}
                  </Drawer.Title>

                  {item.description && (
                    <p
                      className="text-[13px] leading-relaxed mt-4"
                      style={{ color: 'var(--fg-2)' }}
                    >
                      {item.description}
                    </p>
                  )}

                  {(item.calories || item.prep_minutes) && (
                    <div
                      className="mt-6 pt-5 flex items-center gap-6 text-[12px]"
                      style={{ borderTop: '1px solid var(--border)', color: 'var(--fg-3)' }}
                    >
                      {item.calories && (
                        <span>کالری: <b style={{ color: 'var(--fg-2)' }}>{item.calories.toLocaleString('fa-IR')}</b></span>
                      )}
                      {item.prep_minutes && (
                        <span>آماده در: <b style={{ color: 'var(--fg-2)' }}>{item.prep_minutes.toLocaleString('fa-IR')} دقیقه</b></span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div
                className="px-5 py-4 safe-bottom flex-shrink-0"
                style={{
                  background: 'var(--canvas)',
                  borderTop: '1px solid var(--border)',
                }}
              >
                <div
                  className="h-14 rounded-2xl flex items-center justify-center gap-2"
                  style={{ background: 'var(--accent)' }}
                >
                  {item.price > 0 ? (
                    <>
                      <span
                        className="text-[17px] font-bold num"
                        style={{ color: '#FFFFFF' }}
                      >
                        {item.price.toLocaleString('fa-IR')}
                      </span>
                      <span className="text-[12px] font-semibold" style={{ color: 'rgba(255,255,255,0.8)' }}>
                        تومان
                      </span>
                    </>
                  ) : (
                    <span className="text-[15px] font-bold" style={{ color: '#FFFFFF' }}>
                      قیمت به‌زودی
                    </span>
                  )}
                </div>
              </div>
            </>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

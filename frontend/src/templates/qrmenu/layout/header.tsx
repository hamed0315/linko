
'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X, Home, MapPin, Phone, Search, Flame, Star } from 'lucide-react';
import type { Business, Category, Item } from '../types';

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16" />
      <path d="M4 12h11" />
      <path d="M4 17h7" />
    </svg>
  );
}

function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  const ticking = useRef(false);

  useEffect(() => {
    function update() {
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
      setProgress(p);
      ticking.current = false;
    }
    function onScroll() {
      if (!ticking.current) {
        ticking.current = true;
        requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return progress;
}

export function Header({
  business,
  categories,
  items,
  slug,
}: {
  business: Business;
  categories: Category[];
  items: Item[];
  slug: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mounted, setMounted] = useState(false);
  const progress = useScrollProgress();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    document.body.style.overflow = (menuOpen || searchOpen) ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); setSearchOpen(false); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const normalized = query.trim().toLowerCase();
  const results: Item[] = normalized
    ? items.filter(
        (it) =>
          it.available &&
          (it.name.toLowerCase().includes(normalized) ||
            (it.description && it.description.toLowerCase().includes(normalized)))
      ).slice(0, 30)
    : [];

  const menuDrawer = menuOpen ? (
    <>
      <div
        onClick={() => setMenuOpen(false)}
        style={{
          position: 'fixed', inset: 0, zIndex: 9998,
          background: 'rgba(0, 0, 0, 0.75)',
        }}
      />
      <aside
        style={{
          position: 'fixed', top: 0, bottom: 0, right: 0, zIndex: 9999,
          width: 'min(340px, 88vw)',
          background: '#0A0908',
          borderLeft: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column',
          animation: 'slideInRight 280ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
      >
        <div className="safe-top" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h2 style={{ fontWeight: 900, fontSize: 18, lineHeight: 1.2, margin: 0 }}>
              {business.name}
            </h2>
            {business.name_en && (
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.28em', marginTop: 4, color: 'var(--accent)' }}>
                {business.name_en.toUpperCase()}
              </div>
            )}
          </div>
          <button
            onClick={() => setMenuOpen(false)}
            style={{
              width: 40, height: 40, borderRadius: 9999,
              background: 'var(--elevated)', border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, cursor: 'pointer', color: 'var(--fg)',
            }}
            aria-label="بستن"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '20px 12px' }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10, fontWeight: 700, marginBottom: 8, letterSpacing: '0.15em', color: 'var(--fg-3)', padding: '0 12px' }}>
              منوی ما
            </div>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Link
                href={`/${slug}`}
                onClick={() => setMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, height: 48, padding: '0 12px', borderRadius: 12, textDecoration: 'none', color: 'var(--fg)' }}
              >
                <span style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Home size={16} strokeWidth={2.2} style={{ color: 'var(--accent)' }} />
                </span>
                <span style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>همه آیتم‌ها</span>
              </Link>

              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/${slug}/c/${cat.id}`}
                  onClick={() => setMenuOpen(false)}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, height: 48, padding: '0 12px', borderRadius: 12, textDecoration: 'none', color: 'var(--fg-2)' }}
                >
                  <span style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 18 }}>
                    {cat.icon_emoji || '☕'}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 500, flex: 1 }}>{cat.name}</span>
                  <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>{cat.item_count.toLocaleString('fa-IR')}</span>
                </Link>
              ))}
            </nav>
          </div>

          {(business.phone_public || business.address_public) && (
            <div style={{ paddingTop: 20, marginBottom: 24, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 10, fontWeight: 700, marginBottom: 12, letterSpacing: '0.15em', color: 'var(--fg-3)', padding: '0 12px' }}>
                تماس
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '0 12px' }}>
                {business.phone_public && (
                  <a href={`tel:${business.phone_public}`} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, color: 'var(--fg-2)', textDecoration: 'none' }}>
                    <Phone size={16} strokeWidth={2} style={{ color: 'var(--accent)' }} />
                    <span>{business.phone_public}</span>
                  </a>
                )}
                {business.address_public && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, fontSize: 13, color: 'var(--fg-2)', lineHeight: 1.7 }}>
                    <MapPin size={16} strokeWidth={2} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }} />
                    <span>{business.address_public}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: '20px', borderTop: '1px solid var(--border)' }} className="safe-bottom">
          <div style={{ fontSize: 10, marginBottom: 8, letterSpacing: '0.2em', textAlign: 'center', color: 'var(--fg-3)', fontWeight: 700 }}>
            قدرت گرفته توسط
          </div>
          <a
            href="https://qr-menus.ir"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block', textAlign: 'center', textDecoration: 'none',
              fontWeight: 900, fontSize: 18,
              color: 'var(--accent)',
            }}
          >
            QRMENUS.IR
          </a>
        </div>
      </aside>
    </>
  ) : null;

  const searchSheet = searchOpen ? (
    <>
      <div
        onClick={() => setSearchOpen(false)}
        style={{
          position: 'fixed', inset: 0, zIndex: 9998,
          background: 'rgba(0, 0, 0, 0.75)',
        }}
      />
      <div
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999,
          background: '#0A0908',
          display: 'flex', flexDirection: 'column',
          animation: 'slideInUp 240ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
      >
        <div
          className="safe-top"
          style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <div
            style={{
              flex: 1, height: 44,
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '0 14px',
              borderRadius: 12,
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
            }}
          >
            <Search size={18} strokeWidth={2.2} style={{ color: 'var(--fg-3)', flexShrink: 0 }} />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در منو..."
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--fg)',
                fontSize: 14,
                fontFamily: 'inherit',
              }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                style={{
                  width: 22, height: 22, borderRadius: 9999,
                  background: 'var(--fg-3)', border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'var(--canvas)', flexShrink: 0,
                }}
                aria-label="پاک کردن"
              >
                <X size={12} strokeWidth={3} />
              </button>
            )}
          </div>
          <button
            onClick={() => setSearchOpen(false)}
            style={{
              background: 'transparent', border: 'none',
              color: 'var(--accent)', fontSize: 14, fontWeight: 700,
              cursor: 'pointer', padding: '0 4px',
              fontFamily: 'inherit',
            }}
          >
            بستن
          </button>
        </div>

        <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 32px' }}>
          {!normalized && (
            <div style={{ paddingTop: 60, textAlign: 'center', color: 'var(--fg-3)', fontSize: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Search size={28} strokeWidth={1.8} style={{ color: 'var(--fg-3)' }} />
              </div>
              <div style={{ fontWeight: 600, color: 'var(--fg-2)', fontSize: 14 }}>
                چی میل داری؟
              </div>
              <div style={{ maxWidth: 220, lineHeight: 1.7 }}>
                اسم آیتم رو بنویس تا سریع پیداش کنی
              </div>
            </div>
          )}

          {normalized && results.length === 0 && (
            <div style={{ paddingTop: 60, textAlign: 'center', color: 'var(--fg-3)', fontSize: 13 }}>
              <div style={{ fontWeight: 600, color: 'var(--fg-2)', fontSize: 14, marginBottom: 8 }}>
                چیزی پیدا نشد
              </div>
              <div>برای «{query}» نتیجه‌ای نداریم</div>
            </div>
          )}

          {results.length > 0 && (
            <>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', color: 'var(--fg-3)', marginBottom: 12, padding: '0 4px' }}>
                {results.length.toLocaleString('fa-IR')} نتیجه
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {results.map((item) => {
                  const cat = categories.find((c) => c.id === item.category_id);
                  return (
                    <Link
                      key={item.id}
                      href={`/${slug}/i/${item.id}`}
                      onClick={() => setSearchOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)', textDecoration: 'none', color: 'inherit' }}
                    >
                      <div style={{ width: 60, height: 60, borderRadius: 14, background: 'var(--elevated)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                        ) : '☕'}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.name}
                        </div>
                        {cat && (
                          <div style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 6 }}>{cat.name}</div>
                        )}
                        {item.price > 0 && (
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>
                            {item.price.toLocaleString('fa-IR')}
                            <span style={{ fontSize: 10, color: 'var(--fg-3)', marginRight: 4 }}> تومان</span>
                          </div>
                        )}
                      </div>
                      {item.tags?.includes('popular') && (
                        <Flame size={16} strokeWidth={2.4} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                      )}
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  ) : null;

  return (
    <>
      <header className="glass-header safe-top">
        <div className="max-w-lg mx-auto px-3 h-14 flex items-center gap-2">
          <button
            onClick={() => setMenuOpen(true)}
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-transform active:scale-90"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)', color: 'var(--fg)' }}
            aria-label="منو"
          >
            <MenuIcon />
          </button>

          <button
            onClick={() => setSearchOpen(true)}
            className="flex-1 h-10 rounded-full flex items-center gap-2 px-3.5 min-w-0 transition-transform active:scale-[0.98]"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)', color: 'var(--fg-3)', textAlign: 'right', direction: 'rtl' }}
            aria-label="جستجو"
          >
            <Search size={16} strokeWidth={2.2} style={{ color: 'var(--fg-3)', flexShrink: 0 }} />
            <span className="text-[12.5px] font-medium truncate">جستجو در منو...</span>
          </button>
        </div>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'transparent' }}>
          <div
            style={{
              height: '100%',
              width: `${progress * 100}%`,
              background: 'var(--accent)',
              transition: 'width 80ms linear',
            }}
          />
        </div>
      </header>

      {mounted && menuDrawer && createPortal(menuDrawer, document.body)}
      {mounted && searchSheet && createPortal(searchSheet, document.body)}

      <style jsx global>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to   { transform: translateX(0); }
        }
        @keyframes slideInUp {
          from { transform: translateY(30px); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </>
  );
}

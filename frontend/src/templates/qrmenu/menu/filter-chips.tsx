
import Link from 'next/link';

const FILTERS = [
  { key: 'all', label: 'همه' },
  { key: 'popular', label: 'محبوب' },
  { key: 'cheap', label: 'ارزان‌تر' },
  { key: 'special', label: 'ویژه' },
];

export function FilterChips({
  basePath,
  activeFilter,
  qs,
}: {
  basePath: string;
  activeFilter: string;
  qs: string;
}) {
  return (
    <div
      className="no-scrollbar"
      style={{
        overflowX: 'auto',
        overflowY: 'hidden',
        display: 'flex',
        gap: 8,
        padding: '0 20px 4px',
        scrollPaddingInline: 20,
      }}
    >
      {FILTERS.map((f) => {
        const isActive = activeFilter === f.key;
        const href =
          f.key === 'all'
            ? `${basePath}${qs ? `?${qs.slice(1)}` : ''}`
            : `${basePath}?filter=${f.key}${qs}`;

        return (
          <Link
            key={f.key}
            href={href}
            scroll={false}
            className="flex-shrink-0 transition-transform active:scale-95"
            style={{
              height: 36,
              padding: '0 18px',
              borderRadius: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Estedad, Vazirmatn, system-ui, sans-serif',
              fontSize: 13,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              background: isActive ? 'var(--accent)' : 'var(--elevated)',
              color: isActive ? '#FFFFFF' : 'var(--fg-2)',
              border: isActive
                ? '1px solid var(--accent)'
                : '1px solid var(--border)',
              boxShadow: isActive
                ? '0 6px 16px color-mix(in srgb, var(--accent) 35%, transparent)'
                : 'none',
            }}
          >
            {f.label}
          </Link>
        );
      })}
    </div>
  );
}

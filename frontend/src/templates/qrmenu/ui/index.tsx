
'use client';

import { Star } from 'lucide-react';

export function Chip({
  active = false,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-shrink-0 h-9 px-4 rounded-full text-[13px] font-semibold whitespace-nowrap transition-transform active:scale-95"
      style={{
        background: active ? 'var(--accent)' : 'var(--elevated)',
        color: active ? '#FFFFFF' : 'var(--fg-2)',
        border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
      }}
    >
      {children}
    </button>
  );
}

export function Badge({
  variant = 'accent',
  children,
}: {
  variant?: 'accent' | 'soft' | 'glass';
  children: React.ReactNode;
}) {
  let bg = 'var(--accent)';
  let color = '#FFFFFF';
  let border = 'none';

  if (variant === 'soft') {
    bg = 'color-mix(in srgb, var(--accent) 15%, transparent)';
    color = 'var(--accent)';
  } else if (variant === 'glass') {
    bg = 'rgba(0,0,0,0.55)';
    color = '#FFFFFF';
    border = '1px solid rgba(255,255,255,0.1)';
  }

  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold"
      style={{
        background: bg,
        color,
        border,
        backdropFilter: variant === 'glass' ? 'blur(10px)' : undefined,
      }}
    >
      {children}
    </span>
  );
}

export function Rating({
  value,
  count,
  size = 'sm',
  light = false,
}: {
  value: number;
  count?: number;
  size?: 'sm' | 'md';
  light?: boolean;
}) {
  const isSmall = size === 'sm';
  return (
    <div className="flex items-center gap-1.5">
      <Star size={isSmall ? 13 : 16} fill="var(--accent)" stroke="var(--accent)" strokeWidth={1.5} />
      <span
        className={`font-bold num ${isSmall ? 'text-[12px]' : 'text-[14px]'}`}
        style={{ color: light ? '#FFFFFF' : 'var(--fg)' }}
      >
        {value.toLocaleString('fa-IR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
      </span>
      {typeof count === 'number' && (
        <span
          className={`num ${isSmall ? 'text-[10px]' : 'text-[12px]'}`}
          style={{ color: light ? 'rgba(255,255,255,0.7)' : 'var(--fg-3)' }}
        >
          ({count.toLocaleString('fa-IR')})
        </span>
      )}
    </div>
  );
}

export function Skeleton({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`animate-pulse ${className}`}
      style={{ background: 'var(--elevated)', borderRadius: 'var(--r-md)', ...style }}
    />
  );
}

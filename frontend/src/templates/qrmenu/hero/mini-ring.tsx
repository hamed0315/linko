
'use client';

import { motion, useReducedMotion } from 'motion/react';

export function MiniRing({
  logoUrl,
  nameEn,
  nameFa,
  size = 40,
}: {
  logoUrl: string | null;
  nameEn: string | null;
  nameFa: string;
  size?: number;
}) {
  const reduce = useReducedMotion();

  const fallbackChar = nameEn
    ? nameEn.trim().charAt(0).toUpperCase()
    : nameFa.trim().charAt(0);

  return (
    <div
      className="relative flex items-center justify-center flex-shrink-0"
      style={{ width: size, height: size }}
    >
      <motion.div
        animate={reduce ? {} : { rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 rounded-full"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, var(--accent) 90deg, transparent 180deg, var(--accent) 270deg, transparent 360deg)',
          filter: 'blur(3px)',
          opacity: 0.85,
        }}
      />

      <div
        className="absolute rounded-full"
        style={{
          inset: 3,
          background: 'radial-gradient(circle at 30% 20%, var(--elevated), var(--canvas))',
          border: '1px solid color-mix(in srgb, var(--accent) 40%, transparent)',
        }}
      />

      <div className="relative flex items-center justify-center w-full h-full">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={nameFa}
            className="rounded-full object-cover"
            style={{ width: '68%', height: '68%' }}
          />
        ) : (
          <span
            className="font-black"
            style={{
              fontSize: size * 0.42,
              color: 'var(--fg)',
              textShadow: '0 0 10px color-mix(in srgb, var(--accent) 60%, transparent)',
            }}
          >
            {fallbackChar}
          </span>
        )}
      </div>
    </div>
  );
}

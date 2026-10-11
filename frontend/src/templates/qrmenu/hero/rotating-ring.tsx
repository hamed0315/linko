
'use client';

import { motion, useReducedMotion } from 'motion/react';

export function RotatingRing({
  logoUrl,
  nameEn,
  nameFa,
}: {
  logoUrl: string | null;
  nameEn: string | null;
  nameFa: string;
}) {
  const reduce = useReducedMotion();

  const fallbackChar = nameEn
    ? nameEn.trim().charAt(0).toUpperCase()
    : nameFa.trim().charAt(0);

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: 'min(140px, 36vw)', aspectRatio: '1 / 1' }}
    >
      <motion.div
        animate={reduce ? {} : { rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, var(--accent) 90deg, transparent 180deg, var(--accent) 270deg, transparent 360deg)`,
          filter: 'blur(6px)',
          opacity: 0.7,
        }}
      />

      <div
        className="absolute rounded-full"
        style={{
          inset: 8,
          background: 'radial-gradient(circle at 30% 20%, var(--elevated), var(--canvas))',
          border: '1px solid color-mix(in srgb, var(--accent) 30%, transparent)',
        }}
      />

      <div className="relative flex items-center justify-center w-full h-full">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={nameFa}
            className="rounded-full object-cover"
            style={{ width: '62%', height: '62%' }}
          />
        ) : (
          <span
            className="font-black"
            style={{
              fontSize: 'min(48px, 12vw)',
              color: 'var(--fg)',
              textShadow: '0 0 20px color-mix(in srgb, var(--accent) 50%, transparent)',
            }}
          >
            {fallbackChar}
          </span>
        )}
      </div>
    </div>
  );
}

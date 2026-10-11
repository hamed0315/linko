
'use client';

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center px-8 text-center gap-4"
      style={{ background: '#0A0908', color: '#F5F1EC' }}
    >
      <div className="text-2xl font-bold">منو یافت نشد</div>
      <div className="text-sm" style={{ color: '#A39A8E' }}>
        لطفاً لینک را بررسی کن یا دوباره تلاش کن.
      </div>
      <button
        onClick={reset}
        className="px-6 h-12 rounded-2xl font-bold mt-4"
        style={{ background: '#E27442', color: '#FFFFFF' }}
      >
        تلاش مجدد
      </button>
    </div>
  );
}

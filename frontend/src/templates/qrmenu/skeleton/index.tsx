
'use client';

function Shimmer({ children, radius = 12 }: { children?: React.ReactNode; radius?: number }) {
  return (
    <div
      className="relative overflow-hidden"
      style={{ borderRadius: radius, background: 'var(--elevated)' }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--fg) 5%, transparent) 50%, transparent 100%)',
          animation: 'shimmer 1.6s infinite',
        }}
      />
      {children}
    </div>
  );
}

export function HeaderSkeleton() {
  return (
    <div className="glass-header safe-top">
      <div className="max-w-lg mx-auto px-3 h-14 grid grid-cols-2 items-center">
        <div className="justify-self-start">
          <Shimmer radius={20}><div style={{ width: 40, height: 40 }} /></Shimmer>
        </div>
        <div className="justify-self-end">
          <Shimmer radius={16}><div style={{ width: 60, height: 28 }} /></Shimmer>
        </div>
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <section className="px-5 pt-8 pb-4 text-center">
      <div className="mx-auto" style={{ width: '70%' }}>
        <Shimmer radius={12}><div style={{ height: 32 }} /></Shimmer>
      </div>
      <div className="mx-auto mt-3" style={{ width: '40%' }}>
        <Shimmer radius={6}><div style={{ height: 12 }} /></Shimmer>
      </div>
      <div className="mx-auto mt-4" style={{ width: '60%' }}>
        <Shimmer radius={6}><div style={{ height: 14 }} /></Shimmer>
      </div>
    </section>
  );
}

export function CategoryGridSkeleton() {
  return (
    <section className="px-4 pt-8 pb-6">
      <div className="px-1 mb-6 flex items-center justify-between">
        <Shimmer radius={6}><div style={{ width: 80, height: 20 }} /></Shimmer>
        <Shimmer radius={6}><div style={{ width: 50, height: 14 }} /></Shimmer>
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-5">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center">
            <Shimmer radius={9999}><div style={{ width: 90, height: 90 }} /></Shimmer>
            <div className="mt-2.5 w-full px-2">
              <Shimmer radius={6}><div style={{ width: '100%', height: 12 }} /></Shimmer>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PopularSkeleton() {
  return (
    <section className="pt-6 pb-4">
      <div className="px-5 mb-4 flex items-center justify-between">
        <Shimmer radius={6}><div style={{ width: 100, height: 20 }} /></Shimmer>
        <Shimmer radius={6}><div style={{ width: 60, height: 14 }} /></Shimmer>
      </div>
      <div className="flex gap-3 overflow-hidden px-5 pb-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex-shrink-0"
            style={{
              width: 130,
              borderRadius: 18,
              overflow: 'hidden',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <Shimmer radius={0}><div style={{ width: '100%', aspectRatio: '1 / 1' }} /></Shimmer>
            <div className="p-2.5">
              <Shimmer radius={4}><div style={{ width: '100%', height: 12 }} /></Shimmer>
              <div className="mt-2">
                <Shimmer radius={4}><div style={{ width: '60%', height: 12 }} /></Shimmer>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MenuPageSkeleton() {
  return (
    <>
      <HeaderSkeleton />
      <div className="max-w-lg mx-auto pb-2">
        <HeroSkeleton />
        <CategoryGridSkeleton />
        <PopularSkeleton />
      </div>
      <style jsx global>{`
        @keyframes shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </>
  );
}

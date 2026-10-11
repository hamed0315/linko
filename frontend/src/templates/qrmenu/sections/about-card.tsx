
import { MapPin, Phone } from 'lucide-react';
import type { Business } from '../types';

export function AboutCard({ business }: { business: Business }) {
  const hasAddress = !!business.address_public;
  const hasPhone = !!business.phone_public;

  if (!hasAddress && !hasPhone) return null;

  return (
    <section className="px-5 pt-8 pb-4">
      <h2 className="text-[18px] font-bold mb-4">درباره</h2>

      <div
        className="rounded-2xl p-5 flex flex-col gap-3.5"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
      >
        {hasAddress && (
          <div className="flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--elevated)' }}
            >
              <MapPin size={16} strokeWidth={2} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="flex-1 min-w-0 pt-1.5">
              <div className="text-[12px] font-semibold leading-relaxed" style={{ color: 'var(--fg-2)' }}>
                {business.address_public}
              </div>
            </div>
          </div>
        )}

        {hasPhone && (
          <a
            href={`tel:${business.phone_public}`}
            className="flex items-center gap-3"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--elevated)' }}
            >
              <Phone size={16} strokeWidth={2} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="flex-1 min-w-0 pt-1.5">
              <div className="text-[12px] font-semibold num" style={{ color: 'var(--fg-2)' }}>
                {business.phone_public}
              </div>
            </div>
          </a>
        )}
      </div>
    </section>
  );
}

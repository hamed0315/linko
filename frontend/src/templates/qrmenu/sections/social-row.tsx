
import type { Business } from '../types';

const ICONS = {
  instagram: (c: string) => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill={c} />
    </svg>
  ),
  telegram: (c: string) => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22 11 13 2 9 22 2z" />
    </svg>
  ),
  whatsapp: (c: string) => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
};

export function SocialRow({ business }: { business: Business }) {
  const links: Array<{ key: keyof typeof ICONS; url: string; label: string }> = [];

  if (business.instagram_url) links.push({ key: 'instagram', url: business.instagram_url, label: 'اینستاگرام' });
  if (business.telegram_url) links.push({ key: 'telegram', url: business.telegram_url, label: 'تلگرام' });
  if (business.whatsapp_url) links.push({ key: 'whatsapp', url: business.whatsapp_url, label: 'واتساپ' });

  if (links.length === 0) return null;

  return (
    <section className="px-5 pt-4 pb-6 flex items-center justify-center gap-3">
      {links.map((l) => (
        <a
          key={l.key}
          href={l.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={l.label}
          className="w-11 h-11 rounded-full flex items-center justify-center transition-transform active:scale-90"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
          }}
        >
          {ICONS[l.key]('var(--fg-2)')}
        </a>
      ))}
    </section>
  );
}

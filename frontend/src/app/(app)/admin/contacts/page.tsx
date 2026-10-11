
'use client';

import { useEffect, useState } from 'react';
import { Loader2, Phone, MapPin, MessageSquare, RefreshCw, Clock } from 'lucide-react';
import { getAccessToken } from '@/lib/api/client';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'https://qr-menus.ir/api/v1';

type ContactRequest = {
  id: string;
  name: string;
  phone: string;
  cafe_name: string | null;
  message: string | null;
  status: string;
  created_at: string;
};

export default function AdminContactsPage() {
  const [data, setData] = useState<ContactRequest[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_BASE}/admin/contact/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('خطا در بارگذاری');
      const json = await res.json();
      setData(json || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      {/* هدر */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">درخواست‌های تماس</h1>
          <p className="text-sm text-muted-foreground">
            درخواست‌های راه‌اندازی منو از صفحه /contact
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold disabled:opacity-50"
          style={{
            background: 'var(--elevated)',
            border: '1px solid var(--border)',
            color: 'var(--fg-2)',
          }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          بروزرسانی
        </button>
      </div>

      {loading && !data && (
        <div className="flex items-center gap-2 text-muted-foreground p-8">
          <Loader2 className="w-4 h-4 animate-spin" />
          در حال بارگذاری...
        </div>
      )}

      {error && (
        <div className="rounded-xl p-4 border border-destructive/30 bg-destructive/5 text-destructive text-sm">
          {error}
        </div>
      )}

      {data && data.length === 0 && (
        <div className="rounded-2xl p-12 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="text-3xl mb-3">📭</div>
          <div className="text-sm text-muted-foreground">
            هنوز درخواستی ثبت نشده
          </div>
        </div>
      )}

      {data && data.length > 0 && (
        <>
          <div className="mb-4 text-xs text-muted-foreground">
            {data.length.toLocaleString('fa-IR')} درخواست
          </div>

          <div className="flex flex-col gap-3">
            {data.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl p-5"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-base mb-1">{r.name}</div>
                    {r.cafe_name && (
                      <div className="text-xs text-muted-foreground">
                        کافه: {r.cafe_name}
                      </div>
                    )}
                  </div>
                  <div
                    className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                    style={{
                      background:
                        r.status === 'new'
                          ? 'color-mix(in srgb, var(--accent) 15%, transparent)'
                          : 'var(--elevated)',
                      color: r.status === 'new' ? 'var(--accent)' : 'var(--fg-3)',
                    }}
                  >
                    {r.status === 'new' ? 'جدید' : r.status}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                  <a
                    href={`tel:${r.phone}`}
                    className="flex items-center gap-2 text-sm"
                    dir="ltr"
                    style={{ color: 'var(--fg-2)' }}
                  >
                    <Phone size={14} style={{ color: 'var(--accent)' }} />
                    <span className="font-mono">{r.phone}</span>
                  </a>

                  <div
                    className="flex items-center gap-2 text-[11px] text-muted-foreground"
                  >
                    <Clock size={12} />
                    <span>{new Date(r.created_at).toLocaleString('fa-IR')}</span>
                  </div>
                </div>

                {r.message && (
                  <div
                    className="mt-3 pt-3 text-sm leading-relaxed"
                    style={{
                      borderTop: '1px solid var(--border)',
                      color: 'var(--fg-2)',
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <MessageSquare size={14} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 3 }} />
                      <span>{r.message}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

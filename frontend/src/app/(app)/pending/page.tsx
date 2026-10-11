
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useSWR from 'swr';
import { Clock, CheckCircle2, AlertCircle, ArrowLeft, Phone } from 'lucide-react';
import * as businessApi from '@/lib/api/business';
import { useIsTWA } from '@/hooks/useIsTWA';

export default function PendingPage() {
  const router = useRouter();
  const isTWA = useIsTWA();


  const { data: businesses, isLoading, mutate } = useSWR(
    'my-businesses-pending',
    () => businessApi.listMyBusinesses(),
    { refreshInterval: 30000 }
  );

  useEffect(() => {
    if (isTWA === true && typeof window !== "undefined") {
      window.location.replace("/dashboard");
    }
  }, [isTWA]);

  useEffect(() => {
    if (!businesses || businesses.length === 0) return;
    // اگه همه فعال شدن، برو dashboard
    const allActive = businesses.every((b: any) => b.status === 'active');
    if (allActive) {
      router.replace('/dashboard');
    }
  }, [businesses, router]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full animate-spin" style={{
          border: '3px solid var(--border)',
          borderTopColor: 'var(--accent)',
        }} />
      </div>
    );
  }

  const biz = businesses?.[0];
  const status = biz?.status;

  return (
    <div className="max-w-md mx-auto py-10 px-4">

      {/* آیکون اصلی */}
      <div className="flex justify-center mb-8">
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center relative"
          style={{
            background: 'color-mix(in srgb, var(--accent) 15%, var(--elevated))',
            border: '2px solid color-mix(in srgb, var(--accent) 30%, var(--border))',
          }}
        >
          {/* رینگ پالس */}
          <div
            className="absolute inset-0 rounded-full animate-ping"
            style={{
              border: '2px solid color-mix(in srgb, var(--accent) 40%, transparent)',
              animationDuration: '2.5s',
            }}
          />
          {status === 'active' ? (
            <CheckCircle2 size={40} strokeWidth={2} style={{ color: 'var(--accent)' }} />
          ) : status === 'rejected' ? (
            <AlertCircle size={40} strokeWidth={2} style={{ color: 'var(--destructive)' }} />
          ) : (
            <Clock size={40} strokeWidth={2} style={{ color: 'var(--accent)' }} />
          )}
        </div>
      </div>

      {/* عنوان */}
      <h1 className="text-2xl font-black text-center mb-3">
        {status === 'active'
          ? 'حساب فعال شد!'
          : status === 'rejected'
          ? 'درخواست رد شد'
          : 'در انتظار تأیید'}
      </h1>

      <p className="text-sm text-center leading-relaxed mb-8" style={{ color: 'var(--fg-3)' }}>
        {status === 'active'
          ? 'در حال انتقال به پنل...'
          : status === 'rejected'
          ? 'متأسفانه درخواست شما تأیید نشد. برای اطلاعات بیشتر با پشتیبانی تماس بگیرید.'
          : 'رسید پرداخت شما دریافت شد. ادمین در حداکثر ۱ ساعت آن را بررسی می‌کند.'}
      </p>

      {/* کارت اطلاعات */}
      <div
        className="rounded-3xl p-6 mb-6"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
      >
        <div className="space-y-3">
          <Row label="کافه" value={biz?.name || '—'} />
          <Row label="آدرس اختصاصی" value={biz?.slug ? `qr-menus.ir/${biz.slug}` : '—'} dir="ltr" />
          <Row
            label="وضعیت"
            value={
              status === 'active'
                ? 'فعال'
                : status === 'pending_approval'
                ? 'در حال بررسی'
                : status === 'pending_payment'
                ? 'منتظر پرداخت'
                : 'نامشخص'
            }
            accent={status !== 'active'}
          />
        </div>
      </div>

      {/* پیام اضافه */}
      <div
        className="rounded-2xl p-4 mb-6 flex items-start gap-3"
        style={{
          background: 'color-mix(in srgb, var(--accent) 8%, transparent)',
          border: '1px solid color-mix(in srgb, var(--accent) 20%, transparent)',
        }}
      >
        <Phone size={16} strokeWidth={2.2} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }} />
        <div className="text-[12.5px] leading-relaxed" style={{ color: 'var(--fg-2)' }}>
          سؤالی داری؟ با پشتیبانی تماس بگیر:
          <br />
          <a href="tel:02112345678" className="font-bold num" style={{ color: 'var(--accent)' }}>
            ۰۲۱-۱۲۳۴۵۶۷۸
          </a>
        </div>
      </div>

      {/* دکمه‌ها */}
      <div className="space-y-3">
        <button
          onClick={() => mutate()}
          className="w-full h-12 rounded-2xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
          style={{
            background: 'var(--elevated)',
            border: '1px solid var(--border)',
            color: 'var(--fg)',
          }}
        >
          بررسی مجدد وضعیت
        </button>

        <Link
          href="/dashboard"
          className="w-full h-12 rounded-2xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
          style={{
            background: 'var(--accent)',
            color: '#FFFFFF',
          }}
        >
          <ArrowLeft size={16} strokeWidth={2.4} />
          بازگشت به پنل
        </Link>
      </div>

      <p className="text-[11px] text-center mt-6" style={{ color: 'var(--fg-3)' }}>
        این صفحه هر ۳۰ ثانیه خودکار بررسی می‌شود
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  accent,
  dir,
}: {
  label: string;
  value: string;
  accent?: boolean;
  dir?: 'ltr' | 'rtl';
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-[12px] font-medium" style={{ color: 'var(--fg-3)' }}>
        {label}
      </span>
      <span
        className="text-[13px] font-bold truncate"
        style={{
          color: accent ? 'var(--accent)' : 'var(--fg)',
          direction: dir || 'rtl',
        }}
      >
        {value}
      </span>
    </div>
  );
}

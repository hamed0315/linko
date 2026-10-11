
'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Loader2,
  ArrowRight,
  Check,
  Crown,
  Upload,
  CreditCard,
  AlertCircle,
  X,
  ImageIcon,
  Copy,
  Check as CheckIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as subApi from '@/lib/api/subscription';
import { useBusiness } from '@/hooks/useBusiness';
import { usePlans, usePaymentInfo, useMyPayments } from '@/hooks/useSubscription';
import { invalidateAfterPaymentSubmit } from '@/lib/swr/mutations';
import { cn, formatPrice } from '@/lib/utils';
import { mutate } from 'swr';
import { useBusinessStore } from '@/stores/business';
import { useIsTWA } from '@/hooks/useIsTWA';
import { swrKeys } from '@/lib/swr/keys';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('access_token');
}

export default function BusinessSubscriptionPage() {
  const router = useRouter();
  const isTWA = useIsTWA();

  const params = useParams();
  const bizId = params?.id as string;

  const { data: biz, isLoading: loadingBiz } = useBusiness(bizId);
  const { data: plans, isLoading: loadingPlans } = usePlans();
  const { data: payments, isLoading: loadingPays, mutate: mutatePays } = useMyPayments(bizId);

  const [mode, setMode] = useState<'select' | 'pay'>('select');
  const [selectedPlan, setSelectedPlan] = useState<subApi.Plan | null>(null);

  useEffect(() => {
    if (isTWA === true && typeof window !== "undefined") {
      window.location.replace("/dashboard");
    }
  }, [isTWA]);

  useEffect(() => {
    if (bizId) {
      useBusinessStore.getState().setCurrentBusiness(bizId);
    }
    return () => {
      useBusinessStore.getState().setCurrentBusiness(null);
    };
  }, [bizId]);

  useEffect(() => {
    if (!bizId) return;
    const interval = setInterval(() => {
      mutate(swrKeys.business(bizId));
      mutate(swrKeys.myPayments(bizId));
    }, 10000);
    return () => clearInterval(interval);
  }, [bizId]);

  if (loadingBiz || loadingPlans || loadingPays) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-8">
        <Loader2 className="w-4 h-4 animate-spin" />
        در حال بارگذاری...
      </div>
    );
  }

  if (!biz) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        کسب‌وکار پیدا نشد
      </div>
    );
  }

  // اگه active بود → پنل
  if (biz.status === 'active') {
    router.replace(`/b/${bizId}/dashboard`);
    return null;
  }

  // اگه payment در انتظار بود → صفحه pending
  const pendingPay = payments?.find((p) => p.status === 'pending');
  if (pendingPay) {
    router.replace('/pending');
    return null;
  }

  return (
    <div className="max-w-xl mx-auto py-6 px-4">
      {/* هدر */}
      <button
        onClick={() => router.push('/dashboard')}
        className="flex items-center gap-1 text-sm mb-6"
        style={{ color: 'var(--fg-3)' }}
      >
        <ArrowRight className="w-4 h-4" />
        بازگشت
      </button>

      <div className="flex items-center gap-3 mb-8">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
          style={{ background: 'color-mix(in srgb, var(--accent) 15%, var(--elevated))' }}
        >
          {biz.type_icon}
        </div>
        <div>
          <h1 className="text-2xl font-bold">فعال‌سازی {biz.name}</h1>
          <p className="text-xs" style={{ color: 'var(--fg-3)' }}>
            {biz.type_name}
          </p>
        </div>
      </div>

      {mode === 'select' && plans && plans.length > 0 && (
        <>
          <div className="mb-4">
            <h2 className="text-lg font-bold">پلن اشتراک</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--fg-3)' }}>
              ماهانه + ۹٪ مالیات بر ارزش افزوده
            </p>
          </div>

          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onSelect={() => {
                setSelectedPlan(plan);
                setMode('pay');
              }}
            />
          ))}
        </>
      )}

      {mode === 'pay' && selectedPlan && (
        <PayForm
          bizId={bizId}
          plan={selectedPlan}
          onCancel={() => setMode('select')}
          onSuccess={async () => {
            await Promise.all([
              invalidateAfterPaymentSubmit(bizId),
              mutatePays(),
              mutate(swrKeys.business(bizId)),
            ]);
            router.replace('/pending');
          }}
        />
      )}
    </div>
  );
}

function PlanCard({
  plan,
  onSelect,
}: {
  plan: subApi.Plan;
  onSelect: () => void;
}) {
  const total = plan.price * plan.months;
  const vat = Math.round((total * plan.vat_rate_bps) / 10000);
  const final = total + vat;

  return (
    <Card className="p-6 border-2" style={{ borderColor: 'color-mix(in srgb, var(--accent) 40%, var(--border))' }}>
      <div className="flex items-center gap-2 mb-3">
        <Crown className="w-5 h-5" style={{ color: 'var(--accent)' }} />
        <h3 className="font-bold text-lg">{plan.name}</h3>
        <span
          className="text-[10px] px-2 py-0.5 rounded-full font-bold"
          style={{ background: 'var(--accent)', color: '#FFFFFF' }}
        >
          پیشنهاد
        </span>
      </div>

      <p className="text-xs mb-4" style={{ color: 'var(--fg-3)' }}>
        {plan.description}
      </p>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-5">
        {plan.features.map((f) => (
          <div key={f} className="flex items-start gap-1.5 text-[12px]">
            <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
            <span>{f}</span>
          </div>
        ))}
      </div>

      <div
        className="py-4 px-5 rounded-2xl mb-4 flex items-baseline justify-between"
        style={{ background: 'var(--elevated)' }}
      >
        <div>
          <div className="text-[11px] mb-1" style={{ color: 'var(--fg-3)' }}>
            مبلغ نهایی (با مالیات)
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black num">
              {final.toLocaleString('fa-IR')}
            </span>
            <span className="text-xs" style={{ color: 'var(--fg-3)' }}>تومان</span>
          </div>
        </div>
        <div className="text-[11px] num" style={{ color: 'var(--fg-3)' }}>
          ماهانه
        </div>
      </div>

      <Button onClick={onSelect} className="w-full h-12 font-bold">
        ادامه به پرداخت
      </Button>
    </Card>
  );
}

function PayForm({
  bizId,
  plan,
  onCancel,
  onSuccess,
}: {
  bizId: string;
  plan: subApi.Plan;
  onCancel: () => void;
  onSuccess: () => Promise<void>;
}) {
  const { data: info } = usePaymentInfo();
  const [trackingCode, setTrackingCode] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const total = plan.price * plan.months;
  const vat = Math.round((total * plan.vat_rate_bps) / 10000);
  const final = total + vat;

  async function copyCard() {
    if (!info?.card_number) return;
    try {
      await navigator.clipboard.writeText(info.card_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  async function uploadReceipt(file: File) {
    const token = getToken();
    if (!token) {
      setError('ابتدا وارد شوید');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', 'receipt');

      const res = await fetch(`${API_BASE}/upload/image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || 'خطا در آپلود');
      }

      const data = await res.json();
      setReceiptUrl(data.url);
    } catch (e: any) {
      setError(e.message || 'خطا در آپلود عکس');
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    // تبدیل اعداد فارسی به انگلیسی
    const cleanTracking = trackingCode.trim().replace(/[۰-۹]/g, (d) => 
      String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    );

    if (!cleanTracking) {
      setError('کد پیگیری واریز را وارد کن');
      return;
    }
    if (!receiptUrl) {
      setError('ابتدا عکس رسید را آپلود کن');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await subApi.submitPayment({
        plan_id: plan.id,
        tracking_code: cleanTracking,
        receipt_url: receiptUrl,
      });
      await onSuccess();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* کارت پرداخت */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold">مبلغ قابل واریز</h2>
          <span className="text-xs" style={{ color: 'var(--fg-3)' }}>
            پلن {plan.name}
          </span>
        </div>

        <div
          className="flex items-center justify-between pb-4 mb-4"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <span className="font-bold">نهایی</span>
          <span className="text-2xl font-black num" style={{ color: 'var(--accent)' }}>
            {final.toLocaleString('fa-IR')}
            <span className="text-xs font-normal mr-1.5" style={{ color: 'var(--fg-3)' }}>
              تومان
            </span>
          </span>
        </div>

        {info && (
          <div
            className="rounded-2xl p-4 text-center"
            style={{ background: 'var(--elevated)' }}
          >
            <p className="text-xs mb-2" style={{ color: 'var(--fg-3)' }}>
              {info.bank_name} — {info.card_holder}
            </p>
            <div className="flex items-center justify-center gap-2 mb-1">
              <div className="text-xl font-black tracking-wider num" dir="ltr">
                {info.card_number}
              </div>
              <button
                onClick={copyCard}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-transform active:scale-90"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
                aria-label="کپی"
              >
                {copied ? (
                  <CheckIcon size={14} style={{ color: 'var(--accent)' }} />
                ) : (
                  <Copy size={14} style={{ color: 'var(--fg-3)' }} />
                )}
              </button>
            </div>
            <p className="text-[10px]" style={{ color: 'var(--fg-3)' }}>
              مبلغ را واریز کن، بعد کد پیگیری + رسید آپلود کن
            </p>
          </div>
        )}
      </Card>

      {/* فرم تأیید */}
      <Card className="p-6 space-y-5">
        {/* کد پیگیری */}
        <div className="space-y-2">
          <Label htmlFor="tracking">کد پیگیری واریز</Label>
          <Input
            id="tracking"
            dir="ltr"
            value={trackingCode}
            onChange={(e) => setTrackingCode(e.target.value)}
            placeholder="123456789"
          />
          <p className="text-[11px]" style={{ color: 'var(--fg-3)' }}>
            این کد را بعد از واریز از اپ بانک می‌بینی
          </p>
        </div>

        {/* آپلود رسید */}
        <div className="space-y-2">
          <Label>عکس رسید</Label>

          {receiptUrl ? (
            <div className="relative rounded-2xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
              <img
                src={receiptUrl}
                alt="رسید"
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => {
                  setReceiptUrl('');
                  if (fileRef.current) fileRef.current.value = '';
                }}
                className="absolute top-3 left-3 w-10 h-10 rounded-full flex items-center justify-center"
                style={{
                  background: 'rgba(0,0,0,0.7)',
                  backdropFilter: 'blur(10px)',
                  color: '#FFFFFF',
                }}
                aria-label="حذف"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
              <div
                className="absolute bottom-3 right-3 px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1"
                style={{ background: 'var(--accent)', color: '#FFFFFF' }}
              >
                <CheckIcon size={11} strokeWidth={3} />
                آپلود شد
              </div>
            </div>
          ) : (
            <label
              className="flex flex-col items-center justify-center gap-2 rounded-2xl cursor-pointer transition-transform active:scale-[0.98]"
              style={{
                aspectRatio: '4/3',
                background: 'var(--elevated)',
                border: '2px dashed var(--border)',
              }}
            >
              {uploading ? (
                <>
                  <Loader2 size={28} className="animate-spin" style={{ color: 'var(--accent)' }} />
                  <span className="text-[12px]" style={{ color: 'var(--fg-3)' }}>
                    در حال آپلود...
                  </span>
                </>
              ) : (
                <>
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center"
                    style={{ background: 'color-mix(in srgb, var(--accent) 15%, transparent)' }}
                  >
                    <Upload size={24} strokeWidth={2.2} style={{ color: 'var(--accent)' }} />
                  </div>
                  <span className="text-[13px] font-bold">آپلود عکس رسید</span>
                  <span className="text-[11px]" style={{ color: 'var(--fg-3)' }}>
                    JPG یا PNG، حداکثر ۵ مگابایت
                  </span>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadReceipt(f);
                }}
              />
            </label>
          )}
        </div>

        <div className="text-[10px] p-2 rounded-lg text-center font-mono" style={{background:"var(--elevated)",color:"#888"}}>
          receipt: {receiptUrl ? "✓ " + receiptUrl.slice(-20) : "✗ empty"} | tracking: {trackingCode.length} char | saving: {String(saving)} | uploading: {String(uploading)}
        </div>

        {error && (
          <div
            className="rounded-xl p-3 flex items-start gap-2"
            style={{
              background: 'color-mix(in srgb, var(--destructive) 8%, transparent)',
              border: '1px solid color-mix(in srgb, var(--destructive) 30%, transparent)',
            }}
          >
            <AlertCircle size={16} style={{ color: 'var(--destructive)', flexShrink: 0, marginTop: 2 }} />
            <p className="text-sm" style={{ color: 'var(--destructive)' }}>
              {error}
            </p>
          </div>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel} disabled={saving || uploading}>
            <X className="w-4 h-4" />
            انصراف
          </Button>
          <Button
            onClick={submit}
            disabled={saving || uploading}
            className="flex-1 gap-2 h-12"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                ثبت...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                ثبت و ارسال برای تأیید
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}

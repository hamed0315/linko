
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Loader2,
  ArrowRight,
  Check,
  Crown,
  Clock,
  X,
  Upload,
  CreditCard,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as subApi from "@/lib/api/subscription";
import { useBusiness } from "@/hooks/useBusiness";
import { usePlans, usePaymentInfo, useMyPayments } from "@/hooks/useSubscription";
import { invalidateAfterPaymentSubmit } from "@/lib/swr/mutations";
import { cn, formatPrice } from "@/lib/utils";
import { mutate } from "swr";
import { useBusinessStore } from "@/stores/business";
import { swrKeys } from "@/lib/swr/keys";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

export default function BusinessSubscriptionPage() {
  const router = useRouter();
  const params = useParams();
  const bizId = params?.id as string;

  const { data: biz, isLoading: loadingBiz } = useBusiness(bizId);
  const { data: plans, isLoading: loadingPlans } = usePlans();
  const { data: payments, isLoading: loadingPays, mutate: mutatePays } = useMyPayments(bizId);

  const [mode, setMode] = useState<"select" | "pay">("select");
  const [selectedPlan, setSelectedPlan] = useState<subApi.Plan | null>(null);

  // Set فعال business
  useEffect(() => {
    if (bizId) {
      useBusinessStore.getState().setCurrentBusiness(bizId);
    }
    return () => {
      useBusinessStore.getState().setCurrentBusiness(null);
    };
  }, [bizId]);

  // بعد از approve ادمین، cache را refresh کن
  useEffect(() => {
    if (!bizId) return;
    const interval = setInterval(() => {
      mutate(swrKeys.business(bizId));
      mutate(swrKeys.myPayments(bizId));
    }, 10000);
    return () => clearInterval(interval);
  }, [bizId]);

  // اگر active شد، برو به داشبورد
  useEffect(() => {
    if (biz?.status === "active") {
      router.replace(`/b/${bizId}/dashboard`);
    }
  }, [biz, bizId, router]);

  const pendingPay = payments?.find((p) => p.status === "pending");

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

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => router.push("/dashboard")}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowRight className="w-4 h-4" />
        بازگشت
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl">
          {biz.type_icon}
        </div>
        <div>
          <h1 className="text-2xl font-bold">فعال‌سازی {biz.name}</h1>
          <p className="text-xs text-muted-foreground">نوع: {biz.type_name}</p>
        </div>
      </div>

      {pendingPay && (
        <PendingBanner
          payment={pendingPay}
          onRefresh={() => {
            mutatePays();
            mutate(swrKeys.business(bizId));
          }}
        />
      )}

      {!pendingPay && mode === "select" && (
        <>
          <div className="mb-4">
            <h2 className="text-lg font-bold">انتخاب پلن</h2>
            <p className="text-xs text-muted-foreground mt-1">
              ماهانه + ۹٪ مالیات بر ارزش افزوده
            </p>
          </div>

          <div className="space-y-4">
            {plans?.map((plan) => (
              <PlanRow
                key={plan.id}
                plan={plan}
                onSelect={() => {
                  setSelectedPlan(plan);
                  setMode("pay");
                }}
              />
            ))}
          </div>
        </>
      )}

      {!pendingPay && mode === "pay" && selectedPlan && (
        <PayForm
          bizId={bizId}
          plan={selectedPlan}
          onCancel={() => setMode("select")}
          onSuccess={async () => {
            await Promise.all([
              invalidateAfterPaymentSubmit(bizId),
              mutatePays(),
              mutate(swrKeys.business(bizId)),
            ]);
            setMode("select");
          }}
        />
      )}
    </div>
  );
}

function PendingBanner({
  payment,
  onRefresh,
}: {
  payment: subApi.ManualPayment;
  onRefresh: () => void;
}) {
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 1000);
  }

  return (
    <Card className="p-6 border-amber-500/30 bg-amber-500/5 mb-6">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
          <Clock className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <p className="font-bold mb-1">پرداخت شما در حال بررسی است</p>
          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
            تیم Linko پرداخت شما را بررسی می‌کند. معمولاً کمتر از ۱ ساعت طول می‌کشد.
          </p>

          <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
            <div>
              <div className="text-xs text-muted-foreground">کد پیگیری</div>
              <div dir="ltr" className="font-medium">{payment.tracking_code}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">مبلغ</div>
              <div className="font-medium">{formatPrice(payment.total_amount)}</div>
            </div>
          </div>

          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            className="gap-2"
            disabled={refreshing}
          >
            <RefreshCw className={cn("w-3.5 h-3.5", refreshing && "animate-spin")} />
            بررسی مجدد
          </Button>
        </div>
      </div>
    </Card>
  );
}

function PlanRow({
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
    <Card className="p-5 border-primary/50">
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Crown className="w-4 h-4 text-primary" />
            <h3 className="font-bold text-lg">{plan.name}</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary text-primary-foreground font-bold">
              پیشنهاد
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-3">{plan.description}</p>

          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mb-3">
            {plan.features.slice(0, 6).map((f) => (
              <div key={f} className="flex items-start gap-1.5 text-[11px]">
                <Check className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:text-left md:w-48 shrink-0">
          <div className="text-xs text-muted-foreground">ماهانه</div>
          <div className="flex items-baseline gap-1 mb-1">
            <span className="text-2xl font-bold">
              {plan.price.toLocaleString("fa-IR")}
            </span>
            <span className="text-xs text-muted-foreground">تومان</span>
          </div>
          <div className="text-[10px] text-muted-foreground mb-3">
            نهایی با مالیات: {final.toLocaleString("fa-IR")}
          </div>

          <Button onClick={onSelect} className="w-full gap-1">
            انتخاب و پرداخت
          </Button>
        </div>
      </div>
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
  const [trackingCode, setTrackingCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const total = plan.price * plan.months;
  const vat = Math.round((total * plan.vat_rate_bps) / 10000);
  const final = total + vat;

  async function submit() {
    if (!trackingCode.trim()) {
      setError("کد پیگیری واریز را وارد کن");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await subApi.submitPayment({
        plan_id: plan.id,
        tracking_code: trackingCode,
        receipt_url: "",
      });
      await onSuccess();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold">مبلغ قابل واریز</h2>
          <span className="text-xs text-muted-foreground">پلن {plan.name}</span>
        </div>

        <div className="flex items-center justify-between pb-4 mb-4 border-b border-border">
          <span className="font-bold">نهایی</span>
          <span className="text-2xl font-bold text-primary">
            {final.toLocaleString("fa-IR")}
            <span className="text-xs font-normal mr-1">تومان</span>
          </span>
        </div>

        {info && (
          <div className="bg-muted rounded-xl p-4 text-center">
            <p className="text-xs text-muted-foreground mb-2">
              {info.bank_name} — {info.card_holder}
            </p>
            <div className="text-xl font-bold tracking-wider mb-3" dir="ltr">
              {info.card_number}
            </div>
          </div>
        )}
      </Card>

      <Card className="p-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="tracking">کد پیگیری واریز</Label>
          <Input
            id="tracking"
            dir="ltr"
            value={trackingCode}
            onChange={(e) => setTrackingCode(e.target.value)}
            placeholder="123456789"
            autoFocus
          />
          <p className="text-[11px] text-muted-foreground">
            این کد را بعد از واریز از اپ بانک می‌بینی
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel} disabled={saving}>
            <X className="w-4 h-4" />
            انصراف
          </Button>
          <Button onClick={submit} disabled={saving} className="flex-1 gap-2">
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                ثبت...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                ثبت پرداخت
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}

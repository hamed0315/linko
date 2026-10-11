
"use client";

import { useEffect } from "react";
import Link from "next/link";
import useSWR from "swr";
import { CreditCard, Loader2, ArrowLeft, Crown, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import * as businessApi from "@/lib/api/business";
import { useIsTWA } from "@/hooks/useIsTWA";
import { cn, toPersianDigits } from "@/lib/utils";

export default function BillingPage() {
  const isTWA = useIsTWA();
  const { data: businesses, isLoading } = useSWR("my-businesses", () =>
    businessApi.listMyBusinesses()
  );

  useEffect(() => {
    if (isTWA === true && typeof window !== "undefined") {
      window.location.replace("/dashboard");
    }
  }, [isTWA]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 p-8" style={{ color: "var(--fg-3)" }}>
        <Loader2 className="w-4 h-4 animate-spin" />
        در حال بارگذاری...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">اشتراک‌ها</h1>
        <p className="text-sm" style={{ color: "var(--fg-3)" }}>
          مدیریت اشتراک همه کسب‌وکارها
        </p>
      </div>

      {businesses && businesses.length > 0 ? (
        <div className="space-y-3">
          {businesses.map((b) => {
            const statusMap: Record<string, { label: string; color: string; bg: string; icon: any }> = {
              active: {
                label: "فعال",
                color: "#10b981",
                bg: "rgba(16,185,129,0.12)",
                icon: CheckCircle2,
              },
              pending_payment: {
                label: "منتظر پرداخت",
                color: "#F59E0B",
                bg: "rgba(245,158,11,0.12)",
                icon: Clock,
              },
              pending_approval: {
                label: "منتظر تأیید",
                color: "#3B82F6",
                bg: "rgba(59,130,246,0.12)",
                icon: Clock,
              },
              expired: {
                label: "منقضی",
                color: "#EF4444",
                bg: "rgba(239,68,68,0.12)",
                icon: AlertCircle,
              },
            };
            const st = statusMap[b.status] || {
              label: b.status,
              color: "var(--fg-3)",
              bg: "rgba(255,255,255,0.05)",
              icon: AlertCircle,
            };
            const StatusIcon = st.icon;

            return (
              <Card key={b.id} className="p-5">
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                    style={{ background: "var(--bg)" }}
                  >
                    {b.type_icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-bold text-[15px]">{b.name}</span>
                      <span
                        className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full font-bold"
                        style={{ background: st.bg, color: st.color }}
                      >
                        <StatusIcon size={10} strokeWidth={2.6} />
                        {st.label}
                      </span>
                    </div>
                    <div className="text-[12px]" style={{ color: "var(--fg-3)" }}>
                      {b.type_name}
                    </div>
                  </div>
                </div>

                <Link href={`/subscription/${b.id}`} className="block mt-4">
                  <Button
                    size="sm"
                    variant={b.status === "active" ? "outline" : "default"}
                    className="w-full gap-1.5"
                  >
                    {b.status === "active" ? (
                      <>
                        <Crown size={14} strokeWidth={2.4} />
                        تمدید اشتراک
                      </>
                    ) : (
                      <>
                        فعال‌سازی
                        <ArrowLeft size={14} strokeWidth={2.4} />
                      </>
                    )}
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={CreditCard}
          title="هنوز کسب‌وکاری نداری"
          description="برای دیدن اشتراک‌ها، اول یه کسب‌وکار بساز"
          action={{
            label: "ساخت کسب‌وکار",
            onClick: () => (window.location.href = "/businesses/new"),
          }}
        />
      )}
    </div>
  );
}

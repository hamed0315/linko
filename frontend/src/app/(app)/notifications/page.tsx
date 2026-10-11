
"use client";

import Link from "next/link";
import useSWR from "swr";
import { AlertCircle, Clock, CheckCircle2, Sparkles } from "lucide-react";
import * as businessApi from "@/lib/api/business";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotificationsPage() {
  const { data: businesses } = useSWR("my-businesses", () => businessApi.listMyBusinesses());

  const items: any[] = [];
  businesses?.forEach((b) => {
    if (b.status === "pending_payment") {
      items.push({
        id: `p-${b.id}`,
        title: "پرداخت در انتظار",
        description: `${b.name} — برای فعال‌سازی، پرداخت کن`,
        icon: AlertCircle,
        color: "#F59E0B",
        bg: "rgba(245,158,11,0.12)",
        href: `/subscription/${b.id}`,
      });
    } else if (b.status === "expired") {
      items.push({
        id: `e-${b.id}`,
        title: "اشتراک منقضی",
        description: `${b.name} — برای ادامه، تمدید کن`,
        icon: Clock,
        color: "#EF4444",
        bg: "rgba(239,68,68,0.12)",
        href: `/subscription/${b.id}`,
      });
    } else if (b.status === "active") {
      items.push({
        id: `a-${b.id}`,
        title: "کسب‌وکار فعال",
        description: `${b.name} — همه چیز آماده`,
        icon: CheckCircle2,
        color: "#10B981",
        bg: "rgba(16,185,129,0.12)",
        href: `/b/${b.id}/dashboard`,
      });
    }
  });

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">اعلان‌ها</h1>
        <p className="text-sm" style={{ color: "var(--fg-3)" }}>همه اطلاع‌رسانی‌ها</p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="همه چیز مرتبه"
          description="اعلان جدیدی نداری"
        />
      ) : (
        <div className="space-y-2">
          {items.map((n) => {
            const Icon = n.icon;
            return (
              <Link
                key={n.id}
                href={n.href}
                className="flex items-start gap-3 p-4 rounded-2xl transition-transform active:scale-[0.98]"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: n.bg }}
                >
                  <Icon size={18} strokeWidth={2.4} style={{ color: n.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-bold">{n.title}</div>
                  <div className="text-[12px] leading-6 mt-0.5" style={{ color: "var(--fg-3)" }}>
                    {n.description}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

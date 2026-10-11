
"use client";

import useSWR from "swr";
import {
  UtensilsCrossed,
  Armchair,
  Eye,
  QrCode,
  TrendingUp,
  BarChart3,
  Loader2,
  Info,
} from "lucide-react";
import { useBusinessContext } from "../business-context";
import { Card } from "@/components/ui/card";
import * as menuApi from "@/lib/api/menu";
import * as tablesApi from "@/lib/api/tables";
import * as tenantApi from "@/lib/api/tenant";

export default function AnalyticsPage() {
  const biz = useBusinessContext();

  const { data: categories, isLoading: lc } = useSWR(
    ["categories", biz.id],
    () => menuApi.listCategories()
  );

  const { data: branches } = useSWR(["branches", biz.id], () =>
    tenantApi.listBranches(biz.id)
  );

  const branchId = branches?.[0]?.id;

  const { data: tables, isLoading: lt } = useSWR(
    branchId ? ["tables", branchId] : null,
    () => tablesApi.listTables(branchId!)
  );

  const itemsCount = categories?.length ?? 0;
  const tablesCount = tables?.length ?? 0;

  return (
    <div className="max-w-3xl mx-auto pb-6" dir="rtl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">آمار</h1>
        <p className="text-sm" style={{ color: "var(--fg-3)" }}>
          عملکرد کافه در یک نگاه
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatCard
          icon={UtensilsCrossed}
          label="دسته‌های منو"
          value={itemsCount}
          color="#10b981"
          loading={lc}
        />
        <StatCard
          icon={Armchair}
          label="میزها"
          value={tablesCount}
          color="#3b82f6"
          loading={lt}
        />
        <StatCard
          icon={Eye}
          label="بازدید منو"
          value={0}
          color="#a855f7"
          comingSoon
        />
        <StatCard
          icon={QrCode}
          label="اسکن QR"
          value={0}
          color="#f59e0b"
          comingSoon
        />
      </div>

      {/* Chart placeholder */}
      <Card className="p-5 mb-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} style={{ color: "var(--fg-3)" }} />
          <span className="font-bold text-[14px]">روند هفته گذشته</span>
        </div>

        <div
          className="rounded-2xl flex flex-col items-center justify-center gap-2 py-14"
          style={{
            background: "var(--elevated)",
            border: "1px dashed var(--border)",
          }}
        >
          <BarChart3 size={28} style={{ color: "var(--fg-3)" }} />
          <div className="text-[13px] font-bold" style={{ color: "var(--fg-2)" }}>
            آمار بازدید در حال جمع‌آوری
          </div>
          <div className="text-[11px] text-center px-6" style={{ color: "var(--fg-3)" }}>
            بعد از اینکه مشتری‌ها منو رو ببینند، نمودار اینجا نمایش داده می‌شود
          </div>
        </div>
      </Card>

      {/* Top items placeholder */}
      <Card className="p-5 mb-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 size={16} style={{ color: "var(--fg-3)" }} />
          <span className="font-bold text-[14px]">پربازدیدترین آیتم‌ها</span>
        </div>

        <div
          className="rounded-2xl flex items-center justify-center py-10"
          style={{
            background: "var(--elevated)",
            border: "1px dashed var(--border)",
          }}
        >
          <div className="text-[12px]" style={{ color: "var(--fg-3)" }}>
            هنوز داده‌ای ثبت نشده
          </div>
        </div>
      </Card>

      {/* Info */}
      <div
        className="rounded-2xl p-4 flex items-start gap-3"
        style={{
          background: "color-mix(in srgb, #3b82f6 8%, transparent)",
          border: "1px solid color-mix(in srgb, #3b82f6 20%, transparent)",
        }}
      >
        <Info size={16} strokeWidth={2.2} style={{ color: "#3b82f6", flexShrink: 0, marginTop: 2 }} />
        <div className="text-[12px] leading-6" style={{ color: "var(--fg-2)" }}>
          آمار دقیق (بازدید، اسکن QR، پربازدیدترین‌ها) به‌زودی فعال می‌شود. الان
          فقط خلاصه محتوای کافه را می‌بینید.
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  loading,
  comingSoon,
}: {
  icon: any;
  label: string;
  value: number;
  color: string;
  loading?: boolean;
  comingSoon?: boolean;
}) {
  return (
    <Card className="p-4">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
        style={{ background: `color-mix(in srgb, ${color} 15%, transparent)` }}
      >
        <Icon size={18} strokeWidth={2.2} style={{ color }} />
      </div>
      <div className="text-[11px] mb-1" style={{ color: "var(--fg-3)" }}>
        {label}
      </div>
      <div className="text-2xl font-black num">
        {loading ? (
          <Loader2 size={20} className="animate-spin" style={{ color: "var(--fg-3)" }} />
        ) : comingSoon ? (
          <span style={{ color: "var(--fg-3)" }}>—</span>
        ) : (
          value.toLocaleString("fa-IR")
        )}
      </div>
    </Card>
  );
}

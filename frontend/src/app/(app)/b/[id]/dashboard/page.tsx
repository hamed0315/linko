
"use client";

import Link from "next/link";
import useSWR from "swr";
import {
  UtensilsCrossed,
  Armchair,
  Palette,
  Settings,
  QrCode,
  BarChart3,
  ChevronLeft,
  CheckCircle2,
  Circle,
  Eye,
  Loader2,
} from "lucide-react";
import { useBusinessContext } from "../business-context";
import * as menuApi from "@/lib/api/menu";
import * as tablesApi from "@/lib/api/tables";
import * as tenantApi from "@/lib/api/tenant";
import { SkeletonKPI } from "@/components/ui/skeleton";
import { useSubscriptionStatus } from "@/hooks/useSubscriptionStatus";
import { useIsTWA } from "@/hooks/useIsTWA";
import { ExternalLink, AlertTriangle, Clock } from "lucide-react";

export default function BusinessDashboardPage() {
  const biz = useBusinessContext();
  const isTWA = useIsTWA();

  const { data: categories, isLoading: lc } = useSWR(["categories", biz.id], () =>
    menuApi.listCategories()
  );

  const { data: branches } = useSWR(["branches", biz.id], () =>
    tenantApi.listBranches(biz.id)
  );

  const branchId = branches?.[0]?.id;

  const { data: tables, isLoading: lt } = useSWR(
    branchId ? ["tables", branchId] : null,
    () => tablesApi.listTables(branchId!)
  );

  const { data: subStatus } = useSubscriptionStatus(true);

  const itemsCount = categories?.length ?? 0;
  const tablesCount = tables?.length ?? 0;

  const checklist = [
    { done: itemsCount > 0, label: "دسته‌های منو رو بساز", href: `/b/${biz.id}/menu` },
    { done: tablesCount > 0, label: "میزها رو بساز", href: `/b/${biz.id}/tables` },
    { done: !!biz.phone_public, label: "شماره تماس بذار", href: `/b/${biz.id}/settings` },
    { done: !!biz.address_public, label: "آدرس کافه رو وارد کن", href: `/b/${biz.id}/settings` },
    { done: !!biz.latitude, label: "موقعیت روی نقشه", href: `/b/${biz.id}/settings` },
  ];
  const doneCount = checklist.filter((c) => c.done).length;
  const allDone = doneCount === checklist.length;

  return (
    <div className="max-w-3xl mx-auto pb-6" dir="rtl">
      {/* Hero Card */}
      <div
        className="rounded-3xl p-5 sm:p-6 mb-4 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, color-mix(in srgb, ${biz.accent_color || "#10b981"} 20%, var(--surface)) 0%, var(--surface) 60%)`,
          border: "1px solid var(--border)",
        }}
      >
        <div className="flex items-start gap-4 mb-5">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl shrink-0"
            style={{ background: "var(--elevated)" }}
          >
            {biz.type_icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black truncate">{biz.name}</h1>
              <span
                className="text-[10px] px-2 py-1 rounded-full font-bold shrink-0"
                style={{
                  background: "color-mix(in srgb, #10b981 15%, transparent)",
                  color: "#10b981",
                }}
              >
                فعال
              </span>
            </div>
            <p className="text-[12px] truncate" style={{ color: "var(--fg-3)" }} dir="ltr">
              qr-menus.ir/{biz.slug}
            </p>
          </div>
        </div>

        {/* KPI inline */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {lc || lt ? (
            <>
              <SkeletonKPI />
              <SkeletonKPI />
              <SkeletonKPI />
              <SkeletonKPI />
            </>
          ) : (
            <>
              <KPI value={itemsCount} label="دسته" />
              <KPI value={tablesCount} label="میز" />
              <KPI value={0} label="بازدید" />
              <KPI value={0} label="اسکن" />
            </>
          )}
        </div>
      </div>

      {/* کارت اشتراک */}
      {subStatus && <SubscriptionCard status={subStatus} bizId={biz.id} isTWA={isTWA === true} />}

      {/* Quick Actions — ۶ کاشی */}
      <div className="mb-4">
        <h2 className="text-[12px] font-bold mb-2.5 px-1" style={{ color: "var(--fg-3)" }}>
          دسترسی سریع
        </h2>
        <div className="grid grid-cols-3 gap-2.5">
          <QuickAction
            href={`/b/${biz.id}/menu`}
            icon={UtensilsCrossed}
            label="منو"
            color="#10b981"
          />
          <QuickAction
            href={`/b/${biz.id}/tables`}
            icon={Armchair}
            label="میزها"
            color="#3b82f6"
          />
          <QuickAction
            href={`/b/${biz.id}/branding`}
            icon={Palette}
            label="ظاهر"
            color="#a855f7"
          />
          <QuickAction
            href={`/b/${biz.id}/analytics`}
            icon={BarChart3}
            label="آمار"
            color="#f59e0b"
          />
          <QuickAction
            href={`/b/${biz.id}/tables`}
            icon={QrCode}
            label="QR"
            color="#06b6d4"
          />
          <QuickAction
            href={`/b/${biz.id}/settings`}
            icon={Settings}
            label="تنظیمات"
            color="#94a3b8"
          />
        </div>
      </div>

      {/* Checklist */}
      {!allDone && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h2 className="text-[12px] font-bold" style={{ color: "var(--fg-3)" }}>
              کارهای باقی‌مانده
            </h2>
            <span className="text-[11px] font-bold" style={{ color: "#10b981" }}>
              {doneCount}/{checklist.length}
            </span>
          </div>
          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            {checklist.map((c, i) => (
              <Link
                key={i}
                href={c.href}
                className="flex items-center gap-3 p-3.5 transition-colors hover:bg-white/5"
                style={{
                  borderTop: i > 0 ? "1px solid var(--border)" : undefined,
                }}
              >
                {c.done ? (
                  <CheckCircle2 size={18} strokeWidth={2.4} style={{ color: "#10b981" }} />
                ) : (
                  <Circle size={18} strokeWidth={2.2} style={{ color: "var(--fg-3)" }} />
                )}
                <span
                  className="flex-1 text-[13px] font-medium"
                  style={{
                    color: c.done ? "var(--fg-3)" : "var(--fg)",
                  }}
                >
                  {c.label}
                </span>
                {!c.done && (
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0"
                    style={{
                      background: "color-mix(in srgb, #f59e0b 15%, transparent)",
                      color: "#f59e0b",
                    }}
                  >
                    ناقص
                  </span>
                )}
                <ChevronLeft size={14} strokeWidth={2.4} style={{ color: "var(--fg-3)" }} />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* CTA مشاهده منو */}
      <Link
        href={`/${biz.slug}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-2xl p-4 transition-transform active:scale-[0.98]"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
        }}
      >
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
          style={{ background: "color-mix(in srgb, #10b981 15%, transparent)" }}
        >
          <Eye size={20} strokeWidth={2.2} style={{ color: "#10b981" }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-[14px] mb-0.5">مشاهده منو</div>
          <div className="text-[11px] truncate" style={{ color: "var(--fg-3)" }} dir="ltr">
            qr-menus.ir/{biz.slug}
          </div>
        </div>
        <ChevronLeft size={16} strokeWidth={2.4} style={{ color: "#10b981" }} />
      </Link>
    </div>
  );
}

function KPI({ value, label }: { value: number; label: string }) {
  return (
    <div
      className="rounded-2xl p-3 text-center"
      style={{ background: "var(--elevated)" }}
    >
      <div className="text-xl sm:text-2xl font-black num leading-tight">
        {value.toLocaleString("fa-IR")}
      </div>
      <div className="text-[10.5px] mt-1" style={{ color: "var(--fg-3)" }}>
        {label}
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon: Icon,
  label,
  color,
}: {
  href: string;
  icon: any;
  label: string;
  color: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl p-3.5 flex flex-col items-center gap-2 transition-transform active:scale-[0.96]"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
      }}
    >
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center"
        style={{ background: `color-mix(in srgb, ${color} 15%, transparent)` }}
      >
        <Icon size={20} strokeWidth={2.2} style={{ color }} />
      </div>
      <span className="text-[12px] font-bold">{label}</span>
    </Link>
  );
}


function SubscriptionCard({ status, bizId, isTWA }: { status: any; bizId: string; isTWA: boolean }) {
  const daysLeft = status.days_left ?? 0;
  const expiresAt = status.subscription?.expires_at;
  const isExpiringSoon = daysLeft <= 7 && daysLeft > 0;
  const isExpired = !status.active || daysLeft <= 0;

  // تاریخ شمسی
  let expiresFa = "";
  if (expiresAt) {
    try {
      expiresFa = new Date(expiresAt).toLocaleDateString("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {}
  }

  const bgColor = isExpired
    ? "color-mix(in srgb, #ef4444 10%, var(--surface))"
    : isExpiringSoon
    ? "color-mix(in srgb, #f59e0b 10%, var(--surface))"
    : "color-mix(in srgb, #10b981 10%, var(--surface))";

  const borderColor = isExpired
    ? "color-mix(in srgb, #ef4444 30%, transparent)"
    : isExpiringSoon
    ? "color-mix(in srgb, #f59e0b 30%, transparent)"
    : "color-mix(in srgb, #10b981 25%, transparent)";

  const accentColor = isExpired ? "#ef4444" : isExpiringSoon ? "#f59e0b" : "#10b981";
  const Icon = isExpired || isExpiringSoon ? AlertTriangle : Clock;

  const renewUrl = `https://qr-menus.ir/subscription/${bizId}`;

  return (
    <div
      className="rounded-3xl p-4 mb-4"
      style={{ background: bgColor, border: `1px solid ${borderColor}` }}
    >
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
          style={{ background: `color-mix(in srgb, ${accentColor} 20%, transparent)` }}
        >
          <Icon size={18} strokeWidth={2.4} style={{ color: accentColor }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-[14px]">
            {isExpired
              ? "اشتراک منقضی شده"
              : isExpiringSoon
              ? "اشتراک در حال اتمام"
              : "اشتراک فعال"}
          </div>
          <div className="text-[11px]" style={{ color: "var(--fg-3)" }}>
            {expiresAt ? `انقضا: ${expiresFa}` : "بدون اشتراک"}
          </div>
        </div>
        {!isExpired && (
          <div className="text-left shrink-0">
            <div className="text-2xl font-black num leading-tight" style={{ color: accentColor }}>
              {daysLeft.toLocaleString("fa-IR")}
            </div>
            <div className="text-[10px]" style={{ color: "var(--fg-3)" }}>
              روز باقی‌مانده
            </div>
          </div>
        )}
      </div>

      {isTWA ? (
        <div
          className="w-full text-center py-2 text-[12px] leading-6"
          style={{ color: "var(--fg-3)" }}
        >
          برای تمدید به سایت مراجعه کنید
        </div>
      ) : (
        <a
          href={renewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[13px] transition-transform active:scale-[0.98]"
          style={{ background: accentColor, color: "#0A0908" }}
        >
          <ExternalLink size={14} strokeWidth={2.4} />
          {isExpired ? "فعال‌سازی از سایت" : "تمدید از سایت"}
        </a>
      )}
    </div>
  );
}

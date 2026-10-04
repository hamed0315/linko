
"use client";

import Link from "next/link";
import {
  UtensilsCrossed,
  Armchair,
  Palette,
  Settings,
  FolderOpen,
  Loader2,
  Bell,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { useBusinessContext } from "../business-context";
import { useBusinessStats } from "@/hooks/useBusinessStats";
import { toPersianDigits } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function BusinessDashboardPage() {
  const biz = useBusinessContext();
  const { data: stats, isLoading } = useBusinessStats();

  const quickActions = [
    {
      href: `/b/${biz.id}/menu`,
      icon: UtensilsCrossed,
      title: "منو",
      desc: "دسته‌ها و آیتم‌ها",
      color: "text-emerald-600",
      bg: "bg-emerald-500/10",
    },
    {
      href: `/b/${biz.id}/tables`,
      icon: Armchair,
      title: "میزها",
      desc: "ساخت میز و QR",
      color: "text-blue-600",
      bg: "bg-blue-500/10",
    },
    {
      href: `/b/${biz.id}/branding`,
      icon: Palette,
      title: "ظاهر",
      desc: "لوگو، رنگ و قالب",
      color: "text-purple-600",
      bg: "bg-purple-500/10",
    },
    {
      href: `/b/${biz.id}/settings`,
      icon: Settings,
      title: "تنظیمات",
      desc: "اطلاعات کسب‌وکار",
      color: "text-slate-600",
      bg: "bg-slate-500/10",
    },
  ];

  return (
    <div>
      {/* هدر */}
      <div className="mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-4xl">
            {biz.type_icon}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold">{biz.name}</h1>
              <span className="text-[10px] px-2 py-1 rounded-full bg-primary/10 text-primary font-bold">
                فعال
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {biz.type_name} · /m/{biz.slug}
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground p-4">
          <Loader2 className="w-4 h-4 animate-spin" />
          در حال بارگذاری آمار...
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <KpiCard
            icon={UtensilsCrossed}
            label="آیتم‌های منو"
            value={stats?.items ?? 0}
            hint={`${toPersianDigits(stats?.categories ?? 0)} دسته`}
            color="text-emerald-600"
            bg="bg-emerald-500/10"
          />
          <KpiCard
            icon={Armchair}
            label="میزها"
            value={stats?.tables ?? 0}
            hint={
              stats?.active_sessions
                ? `${toPersianDigits(stats.active_sessions)} فعال`
                : "بدون بازدید"
            }
            color="text-blue-600"
            bg="bg-blue-500/10"
          />
          <KpiCard
            icon={Bell}
            label="درخواست گارسون"
            value={stats?.waiter_calls ?? 0}
            hint="در انتظار"
            color="text-amber-600"
            bg="bg-amber-500/10"
          />
          <KpiCard
            icon={Users}
            label="شعبه‌ها"
            value={stats?.branches ?? 0}
            hint="فعال"
            color="text-purple-600"
            bg="bg-purple-500/10"
          />
        </div>
      )}

      <div className="mb-4">
        <h2 className="text-lg font-bold">دسترسی سریع</h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((a) => {
          const Icon = a.icon;
          return (
            <Link key={a.href} href={a.href}>
              <Card className="p-5 hover:border-primary/50 transition-colors cursor-pointer h-full">
                <div
                  className={cn(
                    "w-11 h-11 rounded-xl flex items-center justify-center mb-3",
                    a.bg
                  )}
                >
                  <Icon className={cn("w-5 h-5", a.color)} />
                </div>
                <h3 className="font-semibold mb-1">{a.title}</h3>
                <p className="text-xs text-muted-foreground">{a.desc}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* راهنما */}
      {stats && stats.items === 0 && (
        <Card className="p-6 mt-8 bg-gradient-to-l from-primary/5 to-transparent border-primary/20">
          <h3 className="font-bold mb-3">شروع کن 👋</h3>
          <ol className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                ۱
              </span>
              <span>اولین دسته منو را بساز (مثلاً نوشیدنی گرم)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                ۲
              </span>
              <span>چند آیتم به آن اضافه کن</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                ۳
              </span>
              <span>میزها را بساز و QR بگیر</span>
            </li>
          </ol>
        </Card>
      )}
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  color,
  bg,
}: {
  icon: any;
  label: string;
  value: number;
  hint: string;
  color: string;
  bg: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs text-muted-foreground">{label}</span>
        <div
          className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center",
            bg
          )}
        >
          <Icon className={cn("w-4 h-4", color)} />
        </div>
      </div>
      <div className="text-2xl md:text-3xl font-bold mb-0.5">
        {toPersianDigits(value)}
      </div>
      <div className="text-[11px] text-muted-foreground">{hint}</div>
    </Card>
  );
}

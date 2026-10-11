
"use client";

import Link from "next/link";
import useSWR from "swr";
import {
  Plus,
  Loader2,
  Trash2,
  ArrowLeft,
  Crown,
  Clock,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import * as businessApi from "@/lib/api/business";
import { useAuthStore } from "@/stores/auth";
import { useIsTWA } from "@/hooks/useIsTWA";
import { InstallAppCTA } from "@/components/app/install-app-cta";
import { cn, toPersianDigits } from "@/lib/utils";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const isTWA = useIsTWA();
  const { data: businesses, isLoading, mutate } = useSWR(
    "my-businesses",
    () => businessApi.listMyBusinesses()
  );

  async function deleteBiz(id: string, name: string) {
    if (!confirm(`«${name}» حذف شود؟`)) return;
    try {
      await businessApi.deleteBusiness(id);
      mutate();
    } catch (e: any) {
      alert(e.message);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-8">
        <Loader2 className="w-4 h-4 animate-spin" />
        در حال بارگذاری...
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">
            سلام، {user?.name || "خوش آمدی"}
          </h1>
          <p className="text-sm text-muted-foreground">
            کسب‌وکارهای خود را مدیریت کن
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <InstallAppCTA variant="button" />
          {isTWA !== true && (
            <Link href="/businesses/new">
              <Button className="gap-1">
                <Plus className="w-4 h-4" />
                کسب‌وکار جدید
              </Button>
            </Link>
          )}
        </div>
      </div>

      {businesses && businesses.length > 0 ? (
        <>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-muted-foreground">
              کسب‌وکارهای من ({toPersianDigits(businesses.length)})
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {businesses.map((b) => (
              <BusinessCard
                key={b.id}
                business={b}
                onDelete={() => deleteBiz(b.id, b.name)}
              />
            ))}
          </div>
        </>
      ) : (
        <EmptyState isTWA={isTWA === true} />
      )}
    </div>
  );
}

function EmptyState({ isTWA }: { isTWA: boolean }) {
  return (
    <Card className="p-12 text-center">
      <div className="w-20 h-20 mx-auto rounded-3xl bg-primary/10 flex items-center justify-center text-4xl mb-6">
        🏪
      </div>
      <h2 className="text-xl font-bold mb-2">هنوز کسب‌وکاری نساخته‌ای</h2>
      <p className="text-sm text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
        اولین کافه، رستوران یا فست‌فود خود را بساز و به هزاران مشتری معرفی کن.
      </p>

      <div className="grid grid-cols-3 gap-3 max-w-md mx-auto mb-8">
        {[
          { icon: "☕", name: "کافه" },
          { icon: "🍽️", name: "رستوران" },
          { icon: "🍔", name: "فست‌فود" },
        ].map((t) => (
          <div
            key={t.name}
            className="rounded-2xl border border-border p-4"
          >
            <div className="text-3xl mb-2">{t.icon}</div>
            <div className="text-xs font-medium">{t.name}</div>
          </div>
        ))}
      </div>

      {isTWA !== true && (
        <Link href="/businesses/new">
          <Button size="lg" className="gap-2">
            <Plus className="w-4 h-4" />
            ساخت اولین کسب‌وکار
          </Button>
        </Link>
      )}
    </Card>
  );
}

function BusinessCard({
  business,
  onDelete,
}: {
  business: businessApi.Business;
  onDelete: () => void;
}) {
  const statusMap: Record<
    string,
    { label: string; class: string; icon: any }
  > = {
    active: {
      label: "فعال",
      class: "bg-primary/10 text-primary",
      icon: Crown,
    },
    pending_payment: {
      label: "منتظر پرداخت",
      class: "bg-amber-500/10 text-amber-600",
      icon: AlertCircle,
    },
    pending_approval: {
      label: "منتظر تأیید",
      class: "bg-blue-500/10 text-blue-600",
      icon: Clock,
    },
    expired: {
      label: "منقضی",
      class: "bg-destructive/10 text-destructive",
      icon: AlertCircle,
    },
  };
  const st = statusMap[business.status] || {
    label: business.status,
    class: "bg-muted text-muted-foreground",
    icon: AlertCircle,
  };
  const StatusIcon = st.icon;

  const isActive = business.status === "active";

  return (
    <Card className="p-5 group relative">
      <button
        onClick={onDelete}
        className="absolute top-3 left-3 w-7 h-7 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 flex items-center justify-center text-destructive transition-opacity z-10"
        title="حذف"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>

      <div className="flex items-start gap-3 mb-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl shrink-0">
          {business.type_icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold mb-1.5 truncate pl-8">
            {business.name}
          </h3>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground">
              {business.type_name}
            </span>
            <span
              className={cn(
                "text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1",
                st.class
              )}
            >
              <StatusIcon className="w-2.5 h-2.5" />
              {st.label}
            </span>
          </div>
        </div>
      </div>

      <div className="text-xs text-muted-foreground mb-4">
        آدرس:{" "}
        <span dir="ltr" className="text-foreground font-medium">
          /m/{business.slug}
        </span>
      </div>

      <Link
        href={isActive ? `/b/${business.id}/dashboard` : `/subscription/${business.id}`}
        className="block"
      >
        <Button
          size="sm"
          variant={isActive ? "default" : "outline"}
          className="w-full gap-1"
        >
          {isActive ? "ورود به پنل" : "فعال‌سازی"}
          <ArrowLeft className="w-3.5 h-3.5" />
        </Button>
      </Link>
    </Card>
  );
}

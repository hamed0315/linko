
"use client";

import Link from "next/link";
import useSWR from "swr";
import {
  Plus,
  Loader2,
  MoreVertical,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import * as businessApi from "@/lib/api/business";
import { cn } from "@/lib/utils";

export default function BusinessesPage() {
  const { data: businesses, isLoading, mutate } = useSWR(
    "my-businesses",
    () => businessApi.listMyBusinesses()
  );

  async function deleteBiz(id: string, name: string) {
    if (!confirm(`کسب‌وکار «${name}» حذف شود؟`)) return;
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">کسب‌وکارهای من</h1>
          <p className="text-sm text-muted-foreground">
            مدیریت کافه‌ها، رستوران‌ها و فست‌فودهای شما
          </p>
        </div>
        <Link href="/businesses/new">
          <Button className="gap-1">
            <Plus className="w-4 h-4" />
            کسب‌وکار جدید
          </Button>
        </Link>
      </div>

      {businesses && businesses.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {businesses.map((b) => (
            <BusinessCard
              key={b.id}
              business={b}
              onDelete={() => deleteBiz(b.id, b.name)}
            />
          ))}
        </div>
      ) : (
        <Card className="p-10 text-center">
          <div className="text-4xl mb-4">🏪</div>
          <h2 className="text-lg font-bold mb-2">هنوز کسب‌وکاری نساخته‌ای</h2>
          <p className="text-sm text-muted-foreground mb-6">
            اولین کافه، رستوران یا فست‌فود خود را بساز
          </p>
          <Link href="/businesses/new">
            <Button className="gap-1">
              <Plus className="w-4 h-4" />
              ساخت کسب‌وکار جدید
            </Button>
          </Link>
        </Card>
      )}
    </div>
  );
}

function BusinessCard({
  business,
  onDelete,
}: {
  business: businessApi.Business;
  onDelete: () => void;
}) {
  const statusMap: Record<string, { label: string; class: string }> = {
    active: {
      label: "فعال",
      class: "bg-primary/10 text-primary",
    },
    pending_payment: {
      label: "منتظر پرداخت",
      class: "bg-amber-500/10 text-amber-600",
    },
    pending_approval: {
      label: "منتظر تأیید",
      class: "bg-blue-500/10 text-blue-600",
    },
    expired: {
      label: "منقضی",
      class: "bg-destructive/10 text-destructive",
    },
  };
  const st = statusMap[business.status] || {
    label: business.status,
    class: "bg-muted",
  };

  return (
    <Card className="p-5 relative group">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl shrink-0">
          {business.type_icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold mb-1 truncate">{business.name}</h3>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground">
              {business.type_name}
            </span>
            <span
              className={cn(
                "text-[10px] px-2 py-0.5 rounded-full font-bold",
                st.class
              )}
            >
              {st.label}
            </span>
          </div>
        </div>
        <button
          onClick={onDelete}
          className="w-8 h-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
          title="حذف"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="text-xs text-muted-foreground mb-4">
        آدرس:{" "}
        <span dir="ltr" className="text-foreground">
          /m/{business.slug}
        </span>
      </div>

      <div className="flex gap-2">
        <Link
          href={
            business.status === "active"
              ? `/b/${business.id}/dashboard`
              : `/subscription/${business.id}`
          }
          className="flex-1"
        >
          <Button size="sm" className="w-full gap-1">
            {business.status === "active" ? "ورود" : "فعال‌سازی"}
            <ExternalLink className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}


"use client";

import Link from "next/link";
import useSWR from "swr";
import { CreditCard, Loader2, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import * as businessApi from "@/lib/api/business";
import { cn } from "@/lib/utils";

export default function BillingPage() {
  const { data: businesses, isLoading } = useSWR("my-businesses", () =>
    businessApi.listMyBusinesses()
  );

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
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">اشتراک‌ها</h1>
        <p className="text-sm text-muted-foreground">
          مدیریت اشتراک همه کسب‌وکارها
        </p>
      </div>

      {businesses && businesses.length > 0 ? (
        <div className="space-y-3">
          {businesses.map((b) => {
            const statusMap: Record<string, { label: string; class: string }> = {
              active: { label: "فعال", class: "bg-primary/10 text-primary" },
              pending_payment: { label: "منتظر پرداخت", class: "bg-amber-500/10 text-amber-600" },
              pending_approval: { label: "منتظر تأیید", class: "bg-blue-500/10 text-blue-600" },
              expired: { label: "منقضی", class: "bg-destructive/10 text-destructive" },
            };
            const st = statusMap[b.status] || { label: b.status, class: "bg-muted" };

            return (
              <Card key={b.id} className="p-5 flex items-center gap-4">
                <span className="text-3xl">{b.type_icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold">{b.name}</span>
                    <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-bold", st.class)}>
                      {st.label}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">{b.type_name}</div>
                </div>
                <Link href={`/subscription/${b.id}`}>
                  <Button size="sm" variant="outline" className="gap-1">
                    {b.status === "active" ? "تمدید" : "فعال‌سازی"}
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-muted flex items-center justify-center text-muted-foreground mb-4">
            <CreditCard className="w-7 h-7" />
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            هنوز کسب‌وکاری نساخته‌ای
          </p>
          <Link href="/businesses/new">
            <Button>ساخت کسب‌وکار</Button>
          </Link>
        </Card>
      )}
    </div>
  );
}

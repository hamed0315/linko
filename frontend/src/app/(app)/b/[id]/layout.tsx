
"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useBusiness } from "@/hooks/useBusiness";
import { useBusinessStore } from "@/stores/business";
import { BusinessContext } from "./business-context";

export default function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const params = useParams();
  const bizId = params?.id as string;
  const setCurrentBusiness = useBusinessStore((s) => s.setCurrentBusiness);

  const { data: biz, error, isLoading } = useBusiness(bizId);

  useEffect(() => {
    if (bizId) {
      setCurrentBusiness(bizId);
    }
    return () => {
      setCurrentBusiness(null);
    };
  }, [bizId, setCurrentBusiness]);

  useEffect(() => {
    if (biz && biz.status !== "active") {
      router.replace(`/subscription/${bizId}`);
    }
  }, [biz, bizId, router]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-8">
        <Loader2 className="w-4 h-4 animate-spin" />
        در حال بارگذاری...
      </div>
    );
  }

  if (error || !biz) {
    return (
      <div className="p-8 text-center">
        <p className="text-destructive mb-4">
          کسب‌وکار پیدا نشد یا دسترسی ندارید
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="text-sm text-primary hover:underline"
        >
          بازگشت به داشبورد
        </button>
      </div>
    );
  }

  if (biz.status !== "active") {
    return null;
  }

  return (
    <BusinessContext.Provider value={biz}>
      {children}
    </BusinessContext.Provider>
  );
}

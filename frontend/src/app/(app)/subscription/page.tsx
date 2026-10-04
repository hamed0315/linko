
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { Loader2 } from "lucide-react";
import * as businessApi from "@/lib/api/business";

export default function SubscriptionRedirectPage() {
  const router = useRouter();
  const { data: businesses, isLoading } = useSWR("my-businesses", () =>
    businessApi.listMyBusinesses()
  );

  useEffect(() => {
    if (isLoading) return;
    if (!businesses || businesses.length === 0) {
      router.replace("/dashboard");
      return;
    }
    const pending = businesses.find((b) => b.status !== "active");
    const target = pending || businesses[0];
    router.replace(`/subscription/${target.id}`);
  }, [businesses, isLoading, router]);

  return (
    <div className="flex items-center gap-2 text-muted-foreground p-8">
      <Loader2 className="w-4 h-4 animate-spin" />
      در حال هدایت...
    </div>
  );
}

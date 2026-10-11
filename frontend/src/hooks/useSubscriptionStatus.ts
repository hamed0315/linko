
"use client";

import useSWR from "swr";
import { apiFetch } from "@/lib/api/client";

export interface SubscriptionStatus {
  active: boolean;
  days_left: number;
  subscription?: {
    id: string;
    expires_at: string;
    started_at: string;
    plan_name: string;
    status: string;
  };
  plan?: {
    name: string;
    price: number;
  };
}

export function useSubscriptionStatus(enabled: boolean) {
  return useSWR(
    enabled ? "subscription-status" : null,
    () => apiFetch<SubscriptionStatus>("/subscription/status"),
    { revalidateOnFocus: false }
  );
}

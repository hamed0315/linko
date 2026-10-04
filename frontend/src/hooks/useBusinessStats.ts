
"use client";

import useSWR from "swr";
import { apiFetch } from "@/lib/api/client";
import { swrKeys } from "@/lib/swr/keys";
import { swrConfig } from "@/lib/swr/config";

export interface BusinessStats {
  tables: number;
  items: number;
  categories: number;
  branches: number;
  active_sessions: number;
  waiter_calls: number;
}

export function useBusinessStats() {
  return useSWR(
    ["business-stats"] as const,
    () => apiFetch<BusinessStats>("/stats"),
    { ...swrConfig }
  );
}

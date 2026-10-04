
"use client";

import useSWR from "swr";
import * as businessApi from "@/lib/api/business";
import { swrKeys } from "@/lib/swr/keys";
import { swrConfig, swrConfigNoRevalidate } from "@/lib/swr/config";

export function useMyBusinesses() {
  return useSWR(swrKeys.myBusinesses(), () => businessApi.listMyBusinesses(), {
    ...swrConfig,
  });
}

export function useBusiness(id: string | undefined) {
  return useSWR(
    id ? swrKeys.business(id) : null,
    () => businessApi.getBusiness(id!),
    { ...swrConfig }
  );
}

export function useBusinessTypes() {
  return useSWR(
    "business-types",
    () => businessApi.listBusinessTypes(),
    { ...swrConfigNoRevalidate }
  );
}

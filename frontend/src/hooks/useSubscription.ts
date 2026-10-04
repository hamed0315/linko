
"use client";

import useSWR from "swr";
import * as subApi from "@/lib/api/subscription";
import { swrKeys } from "@/lib/swr/keys";
import {
  swrConfig,
  swrConfigNoRevalidate,
  swrConfigRealtime,
} from "@/lib/swr/config";

export function usePlans() {
  return useSWR(swrKeys.plans(), () => subApi.listPlans(), {
    ...swrConfigNoRevalidate,
  });
}

export function usePaymentInfo() {
  return useSWR(swrKeys.paymentInfo(), () => subApi.getPaymentInfo(), {
    ...swrConfigNoRevalidate,
  });
}

export function useMyPayments(bizId?: string) {
  return useSWR(
    swrKeys.myPayments(bizId),
    () => subApi.listMyPayments(),
    { ...swrConfig }
  );
}

export function useAdminPendingPayments(enabled: boolean) {
  return useSWR(
    enabled ? swrKeys.adminPendingPayments() : null,
    () => subApi.listPendingPayments(),
    { ...swrConfigRealtime }
  );
}

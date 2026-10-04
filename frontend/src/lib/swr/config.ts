
import type { SWRConfiguration } from "swr";

export const swrConfig: SWRConfiguration = {
  revalidateOnFocus: true,
  revalidateOnReconnect: true,
  shouldRetryOnError: false,
  errorRetryCount: 2,
  dedupingInterval: 2000,
  focusThrottleInterval: 10000,
};

export const swrConfigNoRevalidate: SWRConfiguration = {
  ...swrConfig,
  revalidateOnFocus: false,
};

export const swrConfigRealtime: SWRConfiguration = {
  ...swrConfig,
  refreshInterval: 10000,
};

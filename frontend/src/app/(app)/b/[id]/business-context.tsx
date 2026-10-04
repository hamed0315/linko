
"use client";

import { createContext, useContext } from "react";
import type { Business } from "@/lib/api/business";

export const BusinessContext = createContext<Business | null>(null);

export function useBusinessContext() {
  const ctx = useContext(BusinessContext);
  if (!ctx) throw new Error("useBusinessContext outside provider");
  return ctx;
}

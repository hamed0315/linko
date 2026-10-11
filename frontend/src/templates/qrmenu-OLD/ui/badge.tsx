
"use client";

import type { ReactNode } from "react";

export function Badge({ variant = "soft", children }: {
  variant?: "accent" | "soft"; children: ReactNode;
}) {
  return (
    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold"
      style={variant === "accent"
        ? { background: "var(--color-accent)", color: "#FFFFFF" }
        : { background: "rgba(255,255,255,0.15)", color: "#FFFFFF", backdropFilter: "blur(10px)" }}>
      {children}
    </span>
  );
}

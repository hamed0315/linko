
"use client";

import type { ReactNode } from "react";

export function Chip({ active, onClick, children }: {
  active?: boolean; onClick?: () => void; children: ReactNode;
}) {
  return (
    <button onClick={onClick}
      className="flex-shrink-0 px-4 py-2 rounded-full text-[13px] font-bold transition-all active:scale-95"
      style={active
        ? { background: "var(--color-accent)", color: "#FFFFFF", boxShadow: "0 8px 24px rgba(226,116,66,0.35)" }
        : { background: "var(--color-surface-elevated)", color: "var(--color-fg-secondary)", border: "1px solid var(--color-border)" }}>
      {children}
    </button>
  );
}

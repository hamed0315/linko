
"use client";

import { Star } from "lucide-react";

function fa(n: number | string) {
  return Number(n).toLocaleString("fa-IR");
}

export function Rating({ value, count, light }: {
  value: number; count?: number; light?: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <Star size={12} strokeWidth={2.4} fill="#FBBF24" color="#FBBF24" style={{ flexShrink: 0 }} />
      <span className="text-[12px] font-bold num" style={{ color: light ? "#FFFFFF" : "var(--color-fg-primary)" }}>
        {value.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}
      </span>
      {count !== undefined && (
        <span className="text-[10px] num" style={{ color: light ? "rgba(255,255,255,0.7)" : "var(--color-fg-muted)" }}>
          ({fa(count)})
        </span>
      )}
    </div>
  );
}

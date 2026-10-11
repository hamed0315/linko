
"use client";

import type { ReactNode, CSSProperties } from "react";

export function Button({ variant = "primary", size = "md", fullWidth, onClick, loading, icon, style, children }: {
  variant?: "primary" | "secondary"; size?: "md" | "lg";
  fullWidth?: boolean; onClick?: () => void; loading?: boolean;
  icon?: ReactNode; style?: CSSProperties; children: ReactNode;
}) {
  const pad = size === "lg" ? "px-6 py-4" : "px-4 py-3";
  return (
    <button onClick={onClick} disabled={loading}
      className={`rounded-2xl font-bold flex items-center justify-center gap-2 transition-transform active:scale-95 ${pad} ${fullWidth ? "w-full" : ""}`}
      style={{
        background: variant === "primary" ? "var(--color-accent)" : "var(--color-surface-elevated)",
        color: variant === "primary" ? "#FFFFFF" : "var(--color-fg-primary)",
        border: variant === "secondary" ? "1px solid var(--color-border)" : "none",
        fontSize: size === "lg" ? "15px" : "14px",
        opacity: loading ? 0.7 : 1,
        ...style,
      }}>
      {icon}
      {children}
    </button>
  );
}

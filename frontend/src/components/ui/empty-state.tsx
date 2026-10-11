
"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  icon: LucideIcon | string;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: Props) {
  const Icon = typeof icon === "string" ? null : icon;
  const emoji = typeof icon === "string" ? icon : null;

  return (
    <div
      className={cn(
        "rounded-3xl p-8 sm:p-12 text-center",
        className
      )}
      style={{
        background: "var(--surface)",
        border: "1px dashed var(--border)",
      }}
    >
      <div
        className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4 text-3xl"
        style={{
          background: "color-mix(in srgb, #10b981 10%, transparent)",
        }}
      >
        {Icon ? (
          <Icon size={28} strokeWidth={2} style={{ color: "#10b981" }} />
        ) : (
          emoji
        )}
      </div>

      <h3 className="font-bold text-base mb-2">{title}</h3>

      {description && (
        <p
          className="text-sm leading-6 mb-6 max-w-sm mx-auto"
          style={{ color: "var(--fg-3)" }}
        >
          {description}
        </p>
      )}

      {action && (
        <button
          onClick={action.onClick}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-transform active:scale-[0.97]"
          style={{
            background: "#10b981",
            color: "#0A0908",
          }}
        >
          {action.icon && <action.icon size={16} strokeWidth={2.4} />}
          {action.label}
        </button>
      )}
    </div>
  );
}

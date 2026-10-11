
"use client";

import { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";
import { useUIStore, type Toast, type ToastVariant } from "@/stores/ui";

const ICONS: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const COLORS: Record<ToastVariant, { fg: string; bg: string; border: string }> = {
  success: {
    fg: "#10B981",
    bg: "rgba(16,185,129,0.12)",
    border: "rgba(16,185,129,0.25)",
  },
  error: {
    fg: "#EF4444",
    bg: "rgba(239,68,68,0.12)",
    border: "rgba(239,68,68,0.25)",
  },
  info: {
    fg: "#3B82F6",
    bg: "rgba(59,130,246,0.12)",
    border: "rgba(59,130,246,0.25)",
  },
  warning: {
    fg: "#F59E0B",
    bg: "rgba(245,158,11,0.12)",
    border: "rgba(245,158,11,0.25)",
  },
};

function ToastItem({ t }: { t: Toast }) {
  const remove = useUIStore((s) => s.removeToast);
  const Icon = ICONS[t.variant];
  const c = COLORS[t.variant];

  useEffect(() => {
    const timer = setTimeout(() => remove(t.id), t.duration);
    return () => clearTimeout(timer);
  }, [t.id, t.duration, remove]);

  return (
    <div
      role="alert"
      dir="rtl"
      className="pointer-events-auto w-full sm:max-w-sm rounded-2xl p-3.5 flex items-start gap-3 shadow-2xl animate-in"
      style={{
        background: "rgba(21,18,16,0.95)",
        border: `1px solid ${c.border}`,
        backdropFilter: "blur(20px)",
        boxShadow: "0 24px 60px -20px rgba(0,0,0,0.8)",
      }}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: c.bg }}
      >
        <Icon size={16} strokeWidth={2.4} style={{ color: c.fg }} />
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        <div className="text-[13.5px] font-bold leading-5" style={{ color: "#F5F1EC" }}>
          {t.message}
        </div>
        {t.description && (
          <div
            className="text-[11.5px] leading-5 mt-0.5"
            style={{ color: "rgba(245,241,236,0.55)" }}
          >
            {t.description}
          </div>
        )}
      </div>

      <button
        onClick={() => remove(t.id)}
        aria-label="بستن"
        className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors hover:bg-white/5"
        style={{ color: "rgba(245,241,236,0.4)" }}
      >
        <X size={13} strokeWidth={2.5} />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useUIStore((s) => s.toasts);
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-3 left-3 right-3 sm:left-auto sm:right-4 sm:w-96 z-[100] flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} t={t} />
      ))}
    </div>
  );
}

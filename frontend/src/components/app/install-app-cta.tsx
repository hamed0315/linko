
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Smartphone, X } from "lucide-react";

interface Props {
  variant?: "card" | "button"; // card = بزرگ با توضیح، button = دکمه کوچیک
  dismissible?: boolean;        // کاربر می‌تونه ببنده (localStorage)
}

const LS_KEY = "qrmenu:install-cta-dismissed";

export function InstallAppCTA({ variant = "card", dismissible = false }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // اگه نصب شده، نشون نده
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;
    if (standalone) return;

    // اگه dismiss شده، نشون نده
    if (dismissible && localStorage.getItem(LS_KEY)) return;

    setVisible(true);
  }, [dismissible]);

  if (!visible) return null;

  function dismiss(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    localStorage.setItem(LS_KEY, "1");
    setVisible(false);
  }

  if (variant === "button") {
    return (
      <div className="relative">
        <Link href="/install">
          <button
            className="gap-1 inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              color: "var(--fg)",
            }}
          >
            <Smartphone className="w-4 h-4" />
            نصب اپ
          </button>
        </Link>
      </div>
    );
  }

  return (
    <Link
      href="/install"
      className="group flex items-center gap-3 rounded-2xl p-4 mb-6 transition-transform active:scale-[0.98] relative"
      style={{
        background:
          "linear-gradient(135deg, color-mix(in srgb, #10b981 15%, var(--surface)), var(--surface))",
        border: "1px solid color-mix(in srgb, #10b981 25%, var(--border))",
      }}
    >
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
        style={{ background: "color-mix(in srgb, #10b981 20%, transparent)" }}
      >
        <Smartphone size={20} strokeWidth={2.2} style={{ color: "#10b981" }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-[14px] mb-0.5">نصب اپلیکیشن</div>
        <div className="text-[11px] truncate" style={{ color: "var(--fg-3)" }}>
          پنل کافه، مستقیم روی گوشی
        </div>
      </div>
      {dismissible ? (
        <button
          onClick={dismiss}
          aria-label="بستن"
          className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10 z-10"
          style={{ color: "var(--fg-3)" }}
        >
          <X size={14} strokeWidth={2.5} />
        </button>
      ) : (
        <div
          className="text-[11px] font-bold whitespace-nowrap"
          style={{ color: "#10b981" }}
        >
          نصب →
        </div>
      )}
    </Link>
  );
}


"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Settings,
  LogOut,
  CreditCard,
  Smartphone,
  Shield,
  ChevronDown,
} from "lucide-react";
import { useAuthStore } from "@/stores/auth";
import { toast } from "@/stores/ui";

export function UserMenu() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function handleLogout() {
    setOpen(false);
    await logout();
    toast.info("خارج شدی");
    router.push("/login");
  }

  const initial = user?.name?.trim()?.[0] || "؟";

  const items = [
    { href: "/account", label: "حساب کاربری", icon: User },
    { href: "/billing", label: "اشتراک‌ها", icon: CreditCard },
    { href: "/install", label: "نصب اپلیکیشن", icon: Smartphone },
    { href: "/settings", label: "تنظیمات", icon: Settings },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 h-10 p-0.5 pr-2.5 rounded-full transition-all active:scale-95"
        style={{
          background: open ? "rgba(16,185,129,0.18)" : "rgba(255,255,255,0.06)",
          border: open
            ? "1px solid rgba(16,185,129,0.4)"
            : "1px solid rgba(255,255,255,0.1)",
          boxShadow: open ? "0 0 0 3px rgba(16,185,129,0.15)" : "none",
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="منوی کاربر"
      >
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-black shrink-0"
          style={{
            background: "linear-gradient(135deg, #10b981, #059669)",
            color: "#0A0908",
            boxShadow: "0 2px 6px rgba(16,185,129,0.3)",
          }}
        >
          {initial}
        </div>
        <ChevronDown
          size={14}
          strokeWidth={2.6}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
          style={{ color: open ? "#10b981" : "#F5F1EC" }}
        />
      </button>

      {open && (
        <div
          className="absolute top-full mt-3 left-0 w-64 rounded-3xl p-1.5 z-50 animate-in overflow-hidden"
          style={{
            background: "#151210",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 24px 60px -12px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.03)",
          }}
          role="menu"
        >
          <div className="px-3 py-3.5 flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-lg font-black shrink-0"
              style={{
                background: "linear-gradient(135deg, #10b981, #059669)",
                color: "#0A0908",
                boxShadow: "0 4px 12px rgba(16,185,129,0.35)",
              }}
            >
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-bold truncate" style={{ color: "#F5F1EC" }}>
                {user?.name || "کاربر"}
              </div>
              <div className="text-[11px] truncate" style={{ color: "rgba(245,241,236,0.5)" }} dir="ltr">
                {user?.email}
              </div>
            </div>
          </div>

          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }} className="my-1" />

          {items.map((it) => {
            const Icon = it.icon;
            return (
              <Link
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                role="menuitem"
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors hover:bg-white/[0.04]"
              >
                <Icon size={16} strokeWidth={2.2} style={{ color: "rgba(245,241,236,0.5)" }} />
                <span className="text-[13px] font-medium" style={{ color: "#F5F1EC" }}>
                  {it.label}
                </span>
              </Link>
            );
          })}

          {user?.is_super_admin && (
            <Link
              href="/admin/payments"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors hover:bg-white/[0.04]"
            >
              <Shield size={16} strokeWidth={2.2} style={{ color: "#10b981" }} />
              <span className="text-[13px] font-bold" style={{ color: "#10b981" }}>
                پنل ادمین
              </span>
            </Link>
          )}

          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }} className="my-1" />

          <button
            onClick={handleLogout}
            role="menuitem"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors hover:bg-red-500/10"
            style={{ color: "#ef4444" }}
          >
            <LogOut size={16} strokeWidth={2.2} />
            <span className="text-[13px] font-bold">خروج</span>
          </button>
        </div>
      )}
    </div>
  );
}

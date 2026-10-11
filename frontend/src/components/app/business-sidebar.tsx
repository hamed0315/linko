
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Armchair,
  Palette,
  Settings,
  BarChart3,
  ArrowRight,
  Store,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function BusinessSidebar() {
  const pathname = usePathname() || "";
  const router = useRouter();

  // از URL پارامتر id رو بگیر
  const match = pathname.match(/^\/b\/([^/]+)/);
  const bizId = match?.[1];

  if (!bizId) return null;

  const base = `/b/${bizId}`;

  const items = [
    { href: `${base}/dashboard`, label: "داشبورد", icon: LayoutDashboard, exact: true },
    { href: `${base}/menu`, label: "منو", icon: UtensilsCrossed },
    { href: `${base}/tables`, label: "میزها", icon: Armchair },
    { href: `${base}/branding`, label: "ظاهر", icon: Palette },
    { href: `${base}/analytics`, label: "آمار", icon: BarChart3 },
    { href: `${base}/settings`, label: "تنظیمات", icon: Settings },
  ];

  return (
    <aside
      className="hidden md:flex flex-col w-64 border-l border-border h-screen sticky top-0"
      style={{ background: "var(--surface)" }}
    >
      <div className="h-16 flex items-center px-4 border-b border-border gap-2">
        <button
          onClick={() => router.push("/dashboard")}
          aria-label="بازگشت"
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/5 shrink-0"
        >
          <ArrowRight size={16} strokeWidth={2.4} style={{ color: "var(--fg-3)" }} />
        </button>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Store size={16} strokeWidth={2.2} style={{ color: "#10b981" }} />
          <span className="text-[13px] font-bold truncate">پنل کافه</span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map((it) => {
          const Icon = it.icon;
          const active = it.exact
            ? pathname === it.href
            : pathname === it.href || pathname.startsWith(it.href + "/");
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
              )}
              style={
                active
                  ? { background: "color-mix(in srgb, #10b981 10%, transparent)", color: "#10b981" }
                  : { color: "var(--fg-2)" }
              }
            >
              <Icon size={16} strokeWidth={2.2} />
              {it.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

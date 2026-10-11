
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Armchair,
  Settings,
  CreditCard,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname() || "";

  // آیا تو یه کافه هستیم؟
  const match = pathname.match(/^\/b\/([^/]+)/);
  const businessId = match?.[1];
  const inBusiness = !!businessId;

  const items = inBusiness
    ? [
        {
          href: `/b/${businessId}/dashboard`,
          label: "داشبورد",
          icon: LayoutDashboard,
          exact: true,
        },
        {
          href: `/b/${businessId}/menu`,
          label: "منو",
          icon: UtensilsCrossed,
        },
        {
          href: `/b/${businessId}/tables`,
          label: "میزها",
          icon: Armchair,
        },
        {
          href: `/b/${businessId}/settings`,
          label: "تنظیمات",
          icon: Settings,
        },
      ]
    : [
        { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard, exact: true },
        { href: "/billing", label: "اشتراک", icon: CreditCard },
        { href: "/install", label: "نصب اپ", icon: Smartphone },
        { href: "/settings", label: "تنظیمات", icon: Settings },
      ];

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40"
      style={{
        background: "color-mix(in srgb, var(--surface) 95%, transparent)",
        backdropFilter: "blur(20px)",
        borderTop: "1px solid var(--border)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <div className="grid grid-cols-4 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-[10.5px] font-bold transition-colors",
                active ? "" : "hover:bg-white/5"
              )}
              style={{ color: active ? "#10b981" : "var(--fg-3)" }}
            >
              <Icon
                className="w-[22px] h-[22px]"
                strokeWidth={active ? 2.6 : 2.2}
              />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

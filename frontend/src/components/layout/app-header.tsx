
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Bell } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { BusinessSwitcher } from "./business-switcher";
import { UserMenu } from "./user-menu";
import { NotificationCenter } from "./notification-center";

export function AppHeader() {
  const pathname = usePathname();
  const isBusiness = /^\/b\/[^/]+/.test(pathname || "");

  return (
    <header
      className="sticky top-0 z-40 h-14 sm:h-16"
      style={{
        background: "color-mix(in srgb, #0A0908 85%, transparent)",
        backdropFilter: "blur(24px) saturate(180%)",
        WebkitBackdropFilter: "blur(24px) saturate(180%)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div className="h-full px-3 sm:px-5 flex items-center justify-between gap-2">
        {/* سمت راست (RTL): Back + Logo یا Switcher */}
        <div className="flex items-center gap-1.5 min-w-0">
          {isBusiness && (
            <Link
              href="/dashboard"
              aria-label="بازگشت"
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-all active:scale-95"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <ArrowRight size={18} strokeWidth={2.4} style={{ color: "#F5F1EC" }} />
            </Link>
          )}

          {isBusiness ? (
            <BusinessSwitcher />
          ) : (
            <Link href="/dashboard" className="flex items-center px-1">
              <Logo size="sm" />
            </Link>
          )}
        </div>

        {/* سمت چپ: Bell + Avatar */}
        <div className="flex items-center gap-2 shrink-0">
          <NotificationCenter />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

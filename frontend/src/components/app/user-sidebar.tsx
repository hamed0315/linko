
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  CreditCard,
  Settings,
  User,
  Shield,
  ChevronDown,
  CreditCard as PaymentIcon,
  MessageSquare,
  Smartphone,
  BookOpen,
  BarChart3,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";

const baseItems = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { href: "/billing", label: "اشتراک‌ها", icon: CreditCard },
  { href: "/install", label: "نصب اپلیکیشن", icon: Smartphone },
  { href: "/settings", label: "تنظیمات", icon: Settings },
];

const adminItems = [
  { href: "/admin/payments", label: "تأیید پرداخت‌ها", icon: PaymentIcon },
  { href: "/admin/contacts", label: "درخواست‌های تماس", icon: MessageSquare },
  { href: "/admin/blog", label: "مدیریت وبلاگ", icon: BookOpen },
  { href: "/admin/analytics", label: "آمار بازدید", icon: BarChart3 },
];

export function UserSidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const isAdmin = !!user?.is_super_admin;
  const [adminOpen, setAdminOpen] = useState(
    pathname?.startsWith("/admin") ?? false
  );

  return (
    <aside className="hidden md:flex flex-col w-64 border-l border-border bg-card h-screen sticky top-0">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <Link href="/dashboard">
          <Logo size="sm" />
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {baseItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}

        {/* پنل ادمین — زیرمنو */}
        {isAdmin && (
          <div>
            <button
              onClick={() => setAdminOpen((v) => !v)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                pathname?.startsWith("/admin")
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Shield className="w-4 h-4" />
              <span className="flex-1 text-right">پنل ادمین</span>
              <ChevronDown
                className={cn(
                  "w-3.5 h-3.5 transition-transform",
                  adminOpen && "rotate-180"
                )}
              />
            </button>

            {adminOpen && (
              <div className="mt-1 mr-4 pr-3 space-y-0.5 border-r border-border">
                {adminItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors",
                        active
                          ? "text-primary bg-primary/5"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-border">
        <Link
          href="/account"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            pathname === "/account"
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <User className="w-4 h-4" />
          حساب کاربری
        </Link>
      </div>
    </aside>
  );
}

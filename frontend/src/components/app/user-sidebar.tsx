
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  Settings,
  User,
  Shield,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";

const baseItems = [
  { href: "/dashboard", label: "داشبورد", icon: LayoutDashboard },
  { href: "/billing", label: "اشتراک‌ها", icon: CreditCard },
  { href: "/settings", label: "تنظیمات", icon: Settings },
];

export function UserSidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const isAdmin = !!user?.is_super_admin;

  const items = isAdmin
    ? [...baseItems, { href: "/admin/payments", label: "پنل ادمین", icon: Shield }]
    : baseItems;

  return (
    <aside className="hidden md:flex flex-col w-64 border-l border-border bg-card h-screen sticky top-0">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <Link href="/dashboard">
          <Logo size="sm" />
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            pathname?.startsWith(item.href + "/") ||
            (item.href === "/admin/payments" && pathname?.startsWith("/admin"));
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

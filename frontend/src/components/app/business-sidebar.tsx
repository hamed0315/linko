
"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Armchair,
  Palette,
  Settings,
  CreditCard,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function BusinessSidebar() {
  const pathname = usePathname();
  const params = useParams();
  const bizId = params?.id as string;
  const base = `/b/${bizId}`;

  const items = [
    { href: `${base}/dashboard`, label: "داشبورد", icon: LayoutDashboard },
    { href: `${base}/menu`, label: "منو", icon: UtensilsCrossed },
    { href: `${base}/tables`, label: "میزها", icon: Armchair },
    { href: `${base}/branding`, label: "ظاهر", icon: Palette },
    { href: `${base}/settings`, label: "تنظیمات", icon: Settings },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 border-l border-border bg-card h-screen sticky top-0">
      <div className="h-16 flex items-center px-4 border-b border-border">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          بازگشت به کسب‌وکارها
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map((item) => {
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
      </nav>

      <div className="p-3 border-t border-border">
        <Link
          href={`/subscription/${bizId}`}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <CreditCard className="w-4 h-4" />
          اشتراک این کسب‌وکار
        </Link>
      </div>
    </aside>
  );
}

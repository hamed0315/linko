
"use client";

import { usePathname } from "next/navigation";
import { UserSidebar } from "@/components/app/user-sidebar";
import { BusinessSidebar } from "@/components/app/business-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/app/bottom-nav";
import { AuthGuard } from "@/components/providers/auth-guard";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isBusiness = /^\/b\/[^/]+/.test(pathname || "");

  return (
    <AuthGuard>
      <div className="min-h-screen flex">
        {isBusiness ? <BusinessSidebar /> : <UserSidebar />}
        <div className="flex-1 flex flex-col min-w-0">
          <AppHeader />
          <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6">{children}</main>
        </div>
        {!isBusiness && <BottomNav />}
      </div>
    </AuthGuard>
  );
}

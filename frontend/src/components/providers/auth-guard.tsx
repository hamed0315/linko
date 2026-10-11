
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth";
import { getAccessToken } from "@/lib/api/client";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const [delayDone, setDelayDone] = useState(false);

  // حداقل ۱.۵ ثانیه صبر کن قبل از هر تصمیمی
  // این باعث می‌شه bootstrap فرصت کنه
  useEffect(() => {
    const t = setTimeout(() => setDelayDone(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!delayDone) return;
    if (!initialized) return;

    // اگه توکن هست ولی user نداریم → خطای شبکه بوده، صبر کن
    // نرو login، فقط بمون تو حالت لودینگ
    const hasToken = !!getAccessToken();
    if (hasToken && !user) {
      // تلاش دوم
      useAuthStore.getState().bootstrap();
      return;
    }

    // توکن نداری و user هم نیستی → login
    if (!hasToken && !user && pathname !== "/onboarding") {
      router.replace("/login");
    }
  }, [user, initialized, pathname, router, delayDone]);

  // اگه توکن داریم ولی user هنوز نیست → لودینگ (نه login)
  if (getAccessToken() && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sm" style={{ color: "var(--fg-3)" }}>
          در حال بارگذاری...
        </div>
      </div>
    );
  }

  if (!initialized && !delayDone) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sm" style={{ color: "var(--fg-3)" }}>
          در حال بارگذاری...
        </div>
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}

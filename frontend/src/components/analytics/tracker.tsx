
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://qr-menus.ir/api/v1";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let sid = sessionStorage.getItem("qsid");
  if (!sid) {
    sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem("qsid", sid);
  }
  return sid;
}

function detectDevice(): string {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

export function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    const skipPrefixes = [
      "/admin",
      "/dashboard",
      "/b/",
      "/account",
      "/settings",
      "/notifications",
      "/billing",
      "/businesses",
      "/subscription",
      "/pending",
      "/onboarding",
      "/login",
      "/register",
      "/debug",
      "/secret-login-2026",
    ];
    if (skipPrefixes.some((p) => pathname.startsWith(p))) return;

    const payload = {
      path: pathname,
      referrer: typeof document !== "undefined" ? document.referrer : "",
      session_id: getSessionId(),
      device_type: detectDevice(),
      screen_w: typeof window !== "undefined" ? window.innerWidth : 0,
    };

    const url = `${API_BASE}/public/analytics/track`;
    const data = JSON.stringify(payload);

    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([data], { type: "application/json" });
      navigator.sendBeacon(url, blob);
    } else {
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: data,
        keepalive: true,
      }).catch(() => {});
    }
  }, [pathname]);

  return null;
}

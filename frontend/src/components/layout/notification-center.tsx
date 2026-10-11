
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  Bell,
  X,
  AlertCircle,
  Clock,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import * as businessApi from "@/lib/api/business";

interface AppNotification {
  id: string;
  title: string;
  description: string;
  icon: typeof AlertCircle;
  color: string;
  bg: string;
  href?: string;
  time?: string;
}

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const { data: businesses } = useSWR("my-businesses", () =>
    businessApi.listMyBusinesses()
  );

  const notifications: AppNotification[] = [];

  businesses?.forEach((b) => {
    if (b.status === "pending_payment") {
      notifications.push({
        id: `pending-${b.id}`,
        title: "پرداخت در انتظار",
        description: `${b.name} — برای فعال‌سازی اشتراک، پرداخت کن`,
        icon: AlertCircle,
        color: "#F59E0B",
        bg: "rgba(245,158,11,0.14)",
        href: `/subscription/${b.id}`,
        time: "همین حالا",
      });
    } else if (b.status === "expired") {
      notifications.push({
        id: `expired-${b.id}`,
        title: "اشتراک منقضی شد",
        description: `${b.name} — برای ادامه استفاده، تمدید کن`,
        icon: Clock,
        color: "#EF4444",
        bg: "rgba(239,68,68,0.14)",
        href: `/subscription/${b.id}`,
        time: "اقدام ضروری",
      });
    } else if (b.status === "active") {
      notifications.push({
        id: `active-${b.id}`,
        title: "کسب‌وکار فعال",
        description: `${b.name} — همه چیز آماده است`,
        icon: CheckCircle2,
        color: "#10B981",
        bg: "rgba(16,185,129,0.14)",
        href: `/b/${b.id}/dashboard`,
        time: "فعال",
      });
    }
  });

  const hasNotifications = notifications.length > 0;

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="اعلان‌ها"
        aria-haspopup="menu"
        aria-expanded={open}
        className="relative w-10 h-10 rounded-2xl flex items-center justify-center transition-all active:scale-95"
        style={{
          background: open
            ? "rgba(16,185,129,0.18)"
            : "rgba(255,255,255,0.06)",
          border: open
            ? "1px solid rgba(16,185,129,0.4)"
            : "1px solid rgba(255,255,255,0.1)",
          boxShadow: open
            ? "0 0 0 3px rgba(16,185,129,0.15)"
            : "none",
        }}
      >
        <Bell
          size={18}
          strokeWidth={2.4}
          style={{ color: open ? "#10b981" : "#F5F1EC" }}
        />
        {hasNotifications && (
          <span
            className="absolute top-2 right-2 w-2 h-2 rounded-full"
            style={{
              background: "#10b981",
              boxShadow: "0 0 0 2px #0A0908, 0 0 8px #10b981",
            }}
          />
        )}
      </button>

      {open && (
        <div
          className="absolute top-full mt-3 left-0 w-[340px] max-w-[calc(100vw-24px)] rounded-3xl z-50 animate-in overflow-hidden"
          style={{
            background: "#151210",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 24px 60px -12px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.03)",
          }}
          role="menu"
        >
          <div
            className="px-4 py-3.5 flex items-center justify-between"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
          >
            <h3 className="font-bold text-[14px]" style={{ color: "#F5F1EC" }}>
              اعلان‌ها
            </h3>
            <button
              onClick={() => setOpen(false)}
              aria-label="بستن"
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-white/5"
              style={{ color: "rgba(245,241,236,0.4)" }}
            >
              <X size={14} strokeWidth={2.4} />
            </button>
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {hasNotifications ? (
              <div className="p-1.5">
                {notifications.map((n) => {
                  const Icon = n.icon;
                  const content = (
                    <>
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: n.bg }}
                      >
                        <Icon size={17} strokeWidth={2.4} style={{ color: n.color }} />
                      </div>
                      <div className="flex-1 min-w-0 text-right">
                        <div className="text-[13.5px] font-bold leading-5 truncate" style={{ color: "#F5F1EC" }}>
                          {n.title}
                        </div>
                        <div
                          className="text-[11.5px] leading-5 mt-0.5"
                          style={{ color: "rgba(245,241,236,0.5)" }}
                        >
                          {n.description}
                        </div>
                        {n.time && (
                          <div
                            className="text-[10.5px] mt-1 font-bold"
                            style={{ color: n.color }}
                          >
                            {n.time}
                          </div>
                        )}
                      </div>
                    </>
                  );

                  return n.href ? (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => setOpen(false)}
                      role="menuitem"
                      className="flex items-start gap-3 p-3 rounded-2xl transition-colors hover:bg-white/[0.04]"
                    >
                      {content}
                    </Link>
                  ) : (
                    <div key={n.id} className="flex items-start gap-3 p-3">
                      {content}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center">
                <div
                  className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center mb-3"
                  style={{ background: "rgba(16,185,129,0.14)" }}
                >
                  <Sparkles size={20} strokeWidth={2.2} style={{ color: "#10b981" }} />
                </div>
                <div className="text-[13px] font-bold mb-1" style={{ color: "#F5F1EC" }}>
                  همه چیز مرتبه
                </div>
                <div className="text-[11.5px]" style={{ color: "rgba(245,241,236,0.5)" }}>
                  اعلان جدیدی نداری
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

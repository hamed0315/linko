
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const LS_KEY = "qrmenu:pwa-install-dismissed";

// فقط تو این مسیرها نشون بده
function shouldShowOnRoute(pathname: string): boolean {
  // پنل کافه‌دار
  if (pathname.startsWith("/dashboard")) return true;
  if (pathname.startsWith("/b/")) return true;
  if (pathname.startsWith("/businesses")) return true;
  if (pathname.startsWith("/subscription")) return true;
  if (pathname.startsWith("/pending")) return true;
  if (pathname.startsWith("/onboarding")) return true;
  if (pathname.startsWith("/billing")) return true;
  if (pathname.startsWith("/settings")) return true;
  if (pathname.startsWith("/account")) return true;
  // ورود/ثبت‌نام (بعد از لاگین کاربر می‌ره پنل)
  if (pathname.startsWith("/login")) return false; // تو لاگین نه
  if (pathname.startsWith("/register")) return false; // ثبت‌نام هم نه
  // بقیه (لندینگ، قالب مشتری، ادمین، QR redirect)
  return false;
}

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPrompt() {
  const pathname = usePathname();
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [show, setShow] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [ready, setReady] = useState(false);

  // چک مسیر — هر بار که عوض شه
  useEffect(() => {
    if (!shouldShowOnRoute(pathname)) {
      setShow(false);
      setReady(false);
      return;
    }

    if (typeof window === "undefined") return;
    if (localStorage.getItem(LS_KEY)) return;

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;
    if (standalone) return;

    const ua = window.navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    setIsIOS(ios);
    setReady(true);

    // Android/Chrome: منتظر beforeinstallprompt
    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
      // ۵ ثانیه بعد نشون بده تا کاربر یه ذره با پنل آشنا شه
      setTimeout(() => setShow(true), 5000);
    };
    window.addEventListener("beforeinstallprompt", onBIP);

    // iOS: بعد از ۱۵ ثانیه خودمون نشون می‌دیم
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (ios) {
      timer = setTimeout(() => setShow(true), 15000);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP);
      if (timer) clearTimeout(timer);
    };
  }, [pathname]);

  const dismiss = () => {
    localStorage.setItem(LS_KEY, "1");
    setShow(false);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") setShow(false);
    setDeferred(null);
  };

  if (!show || !ready) return null;

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-label="نصب اپلیکیشن"
      className="fixed bottom-24 right-3 left-3 sm:right-4 sm:left-auto sm:max-w-sm z-[60] rounded-2xl bg-[#151210] border border-white/[0.06] p-4 backdrop-blur-xl shadow-2xl"
      style={{ boxShadow: "0 24px 60px -20px rgba(0,0,0,0.8)" }}
    >
      <div className="flex items-start gap-3">
        <img
          src="/icon-192.png"
          alt="QRMenu"
          width={48}
          height={48}
          className="rounded-xl shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="font-bold text-[#F5F1EC] text-sm">
            نصب پنل QRMenu
          </div>
          <div className="text-[12px] text-white/50 mt-0.5 leading-5">
            {isIOS
              ? "برای نصب، دکمه اشتراک‌گذاری Safari را بزنید و «Add to Home Screen» را انتخاب کنید."
              : "برای دسترسی سریع‌تر، اپ را روی گوشی نصب کنید."}
          </div>
        </div>

        {/* دکمه بستن بزرگتر و واضح‌تر */}
        <button
          onClick={dismiss}
          aria-label="بستن"
          className="shrink-0 w-8 h-8 -mt-1 -ml-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center transition-colors"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {isIOS ? (
        <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-white/40 flex-wrap">
          <span>در Safari:</span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
            Share
          </span>
          <span>→</span>
          <span className="inline-flex items-center px-2 py-1 rounded-md bg-white/5">
            Add to Home Screen
          </span>
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          <button
            onClick={install}
            className="flex-1 py-2.5 rounded-xl bg-[#10B981] text-[#0A0908] font-bold text-sm active:scale-[0.98] transition-transform"
          >
            نصب کن
          </button>
          <button
            onClick={dismiss}
            className="px-4 py-2.5 rounded-xl bg-white/5 text-white/60 text-sm hover:bg-white/[0.08] transition-colors"
          >
            بعداً
          </button>
        </div>
      )}
    </div>
  );
}

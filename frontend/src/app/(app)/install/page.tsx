
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Platform = "android" | "ios" | "desktop" | "installed";

export default function InstallPage() {
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [bipEvent, setBipEvent] = useState<BIPEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // چک نصب‌شده
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;
    if (standalone) {
      setPlatform("installed");
      return;
    }

    // چک پلتفرم
    const ua = window.navigator.userAgent;
    if (/iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream) {
      setPlatform("ios");
    } else if (/Android/i.test(ua)) {
      setPlatform("android");
    } else {
      setPlatform("desktop");
    }

    // Android/Chrome
    const onBIP = (e: Event) => {
      e.preventDefault();
      setBipEvent(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onBIP);
    return () => window.removeEventListener("beforeinstallprompt", onBIP);
  }, []);

  async function install() {
    if (!bipEvent) return;
    setInstalling(true);
    try {
      await bipEvent.prompt();
      const choice = await bipEvent.userChoice;
      if (choice.outcome === "accepted") setDone(true);
      setBipEvent(null);
    } finally {
      setInstalling(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">نصب اپلیکیشن QRMenu</h1>
        <p className="text-sm text-muted-foreground">
          پنل مدیریت کافه، مستقیم روی گوشی شما
        </p>
      </div>

      {/* Hero */}
      <Card className="p-6 mb-6">
        <div className="flex items-start gap-4">
          <img
            src="/icon-192.png"
            alt="QRMenu"
            width={64}
            height={64}
            className="rounded-2xl shrink-0"
          />
          <div className="flex-1">
            <h2 className="font-bold mb-1">چرا نصب کنیم؟</h2>
            <ul className="text-sm text-muted-foreground space-y-1 leading-6">
              <li>✓ دسترسی سریع از صفحه اصلی گوشی</li>
              <li>✓ بدون نیاز به وارد کردن آدرس</li>
              <li>✓ تجربه اپ‌مانند، بدون نوار مرورگر</li>
              <li>✓ باز شدن سریع‌تر</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Download APK */}
      <Card className="p-6 mb-6 border-primary/30 bg-primary/5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center shrink-0 text-2xl">
            🤖
          </div>
          <div className="flex-1">
            <h3 className="font-bold mb-1">نصب مستقیم روی اندروید</h3>
            <p className="text-sm text-muted-foreground mb-4 leading-6">
              فایل APK رو دانلود کن و مستقیم روی گوشی نصب کن. بدون نیاز به مرورگر.
            </p>
            <a
              href="/downloads/qrmenu-panel.apk"
              download
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm active:scale-[0.98] transition-transform"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              دانلود APK (اندروید)
            </a>
            <p className="text-[11px] text-muted-foreground mt-3 leading-5">
              💡 اگر Play Protect هشدار داد، «نصب همچنان» را انتخاب کن.
            </p>
          </div>
        </div>
      </Card>

      {/* Installed */}
      {platform === "installed" && (
        <Card className="p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-3">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3 className="font-bold mb-1">اپ نصب شده است ✅</h3>
          <p className="text-sm text-muted-foreground">
            آیکون QRMenu را روی صفحه اصلی گوشی‌تان پیدا می‌کنید.
          </p>
        </Card>
      )}

      {/* Done just now */}
      {done && platform !== "installed" && (
        <Card className="p-6 text-center border-green-500/30 bg-green-500/5">
          <h3 className="font-bold mb-1 text-green-500">🎉 اپ نصب شد!</h3>
          <p className="text-sm text-muted-foreground">
            از این به بعد از صفحه اصلی گوشی باز کن.
          </p>
        </Card>
      )}

      {/* Android with BIP event */}
      {platform === "android" && bipEvent && !done && (
        <Card className="p-6">
          <h3 className="font-bold mb-3">نصب روی اندروید</h3>
          <Button
            size="lg"
            className="w-full gap-2"
            onClick={install}
            disabled={installing}
          >
            {installing ? "در حال نصب..." : "نصب اپلیکیشن"}
          </Button>
        </Card>
      )}

      {/* Android without BIP */}
      {platform === "android" && !bipEvent && !done && (
        <Card className="p-6">
          <h3 className="font-bold mb-3">نصب روی اندروید</h3>
          <ol className="text-sm space-y-2 leading-7 list-decimal pr-5 text-muted-foreground">
            <li>روی منوی مرورگر Chrome (سه نقطه بالا) بزنید</li>
            <li>گزینه «Install app» یا «افزودن به صفحه اصلی» را انتخاب کنید</li>
            <li>تأیید کنید</li>
          </ol>
        </Card>
      )}

      {/* iOS */}
      {platform === "ios" && (
        <Card className="p-6">
          <h3 className="font-bold mb-3">نصب روی iPhone / iPad</h3>
          <ol className="text-sm space-y-3 leading-7 text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="font-bold text-foreground">۱.</span>
              <span>
                در Safari، دکمه <b>اشتراک‌گذاری</b>{" "}
                <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-muted align-middle">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                    <polyline points="16 6 12 2 8 6" />
                    <line x1="12" y1="2" x2="12" y2="15" />
                  </svg>
                </span>{" "}
                (وسط پایین صفحه) را بزنید
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-foreground">۲.</span>
              <span>
                گزینه <b>«Add to Home Screen»</b> را انتخاب کنید
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold text-foreground">۳.</span>
              <span>
                روی <b>«Add»</b> بزنید
              </span>
            </li>
          </ol>
          <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-500 leading-6">
            ⚠️ در iOS فقط از مرورگر <b>Safari</b> می‌توانید نصب کنید. Chrome و Firefox در iPhone از نصب PWA پشتیبانی نمی‌کنند.
          </div>
        </Card>
      )}

      {/* Desktop */}
      {platform === "desktop" && (
        <Card className="p-6">
          <h3 className="font-bold mb-3">نصب روی کامپیوتر</h3>
          <p className="text-sm text-muted-foreground leading-7 mb-3">
            در نوار آدرس مرورگر Chrome یا Edge، آیکون{" "}
            <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-muted align-middle mx-1">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12l7 7 7-7" />
                <line x1="12" y1="19" x2="12" y2="19" />
              </svg>
            </span>{" "}
            یا <b>⊕</b> را بزنید و گزینه <b>«Install»</b> را انتخاب کنید.
          </p>
          <p className="text-xs text-muted-foreground leading-6">
            اگه آیکون را نمی‌بینید: منوی سه نقطه ⋮ → «Install QRMenu»
          </p>
        </Card>
      )}
    </div>
  );
}

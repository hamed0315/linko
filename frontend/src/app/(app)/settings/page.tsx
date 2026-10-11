
"use client";

import { useState } from "react";
import { Bell, Key, Moon, Smartphone, FileText, Shield, Info, Loader2 } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { toast } from "@/stores/ui";
import * as authApi from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/client";
import { useAuthStore } from "@/stores/auth";

export default function SettingsPage() {
  return (
    <div className="max-w-2xl mx-auto" dir="rtl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">تنظیمات</h1>
        <p className="text-sm" style={{ color: "var(--fg-3)" }}>
          شخصی‌سازی اپ
        </p>
      </div>

      <Section title="نمایش">
        <Row icon={Moon} label="تم تیره/روشن" right={<ThemeToggle />} />
      </Section>

      <Section title="امنیت">
        <ChangePasswordCard />
      </Section>

      <Section title="اعلان‌ها">
        <Row
          icon={Bell}
          label="اعلان‌های Push"
          right={<span className="text-[11px]" style={{ color: "var(--fg-3)" }}>به‌زودی</span>}
        />
      </Section>

      <Section title="درباره">
        <NavRow icon={Smartphone} label="نصب اپلیکیشن" href="/install" />
        <NavRow icon={Info} label="راهنما" href="/help" />
        <NavRow icon={FileText} label="قوانین و شرایط" href="/terms" />
        <NavRow icon={Shield} label="حریم خصوصی" href="/privacy" />
      </Section>

      <div className="text-center text-[11px] mt-8" style={{ color: "var(--fg-3)" }}>
        QRMenu · نسخه ۱.۰
      </div>
    </div>
  );
}

function ChangePasswordCard() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const logout = useAuthStore((s) => s.logout);

  async function submit() {
    if (!current || !next || !confirm) {
      toast.error("همه فیلدها را پر کن");
      return;
    }
    if (next.length < 8) {
      toast.error("رمز جدید حداقل ۸ کاراکتر");
      return;
    }
    if (next !== confirm) {
      toast.error("رمز جدید و تکرار آن مطابقت ندارند");
      return;
    }

    setSaving(true);
    try {
      await authApi.changePassword(current, next);
      toast.success("رمز تغییر کرد", "لطفاً دوباره وارد شو");
      setTimeout(async () => {
        await logout();
        window.location.href = "/login";
      }, 1500);
    } catch (e: any) {
      if (e instanceof ApiRequestError && e.code === "invalid_current_password") {
        toast.error("رمز فعلی اشتباه است");
      } else {
        toast.error("خطا", e.message);
      }
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-3 p-3.5 rounded-xl transition-colors hover:bg-white/5"
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: "var(--elevated)" }}
        >
          <Key size={16} strokeWidth={2.2} style={{ color: "var(--fg-3)" }} />
        </div>
        <span className="flex-1 text-[13.5px] font-medium text-right">تغییر رمز عبور</span>
        <span className="text-[11px]" style={{ color: "var(--fg-3)" }}>←</span>
      </button>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="space-y-1.5">
        <Label>رمز فعلی</Label>
        <Input
          type="password"
          dir="ltr"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
        />
      </div>

      <div className="space-y-1.5">
        <Label>رمز جدید</Label>
        <Input
          type="password"
          dir="ltr"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          placeholder="حداقل ۸ کاراکتر"
          autoComplete="new-password"
        />
      </div>

      <div className="space-y-1.5">
        <Label>تکرار رمز جدید</Label>
        <Input
          type="password"
          dir="ltr"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="••••••••"
          autoComplete="new-password"
        />
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={submit}
          disabled={saving}
          className="flex-1 py-2.5 rounded-xl font-bold text-sm"
          style={{ background: "#10b981", color: "#0A0908" }}
        >
          {saving ? <Loader2 size={14} className="inline animate-spin" /> : "ذخیره"}
        </button>
        <button
          onClick={() => {
            setOpen(false);
            setCurrent("");
            setNext("");
            setConfirm("");
          }}
          className="px-5 py-2.5 rounded-xl text-sm"
          style={{ background: "var(--elevated)", color: "var(--fg-2)" }}
        >
          انصراف
        </button>
      </div>
    </div>
  );
}

function Section({ title, children }: any) {
  return (
    <div className="mb-5">
      <div className="text-[11px] font-bold uppercase tracking-wider mb-2 px-2" style={{ color: "var(--fg-3)" }}>
        {title}
      </div>
      <Card className="p-2">{children}</Card>
    </div>
  );
}

function Row({ icon: Icon, label, right }: any) {
  return (
    <div className="flex items-center gap-3 p-3.5">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: "var(--elevated)" }}
      >
        <Icon size={16} strokeWidth={2.2} style={{ color: "var(--fg-3)" }} />
      </div>
      <span className="flex-1 text-[13.5px] font-medium">{label}</span>
      {right}
    </div>
  );
}

function NavRow({ href, icon: Icon, label }: any) {
  return (
    <Link href={href} className="flex items-center gap-3 p-3.5 rounded-xl transition-colors hover:bg-white/5">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: "var(--elevated)" }}
      >
        <Icon size={16} strokeWidth={2.2} style={{ color: "var(--fg-3)" }} />
      </div>
      <span className="flex-1 text-[13.5px] font-medium">{label}</span>
    </Link>
  );
}


"use client";

import { useEffect, useState } from "react";
import { User, Mail, Shield, Smartphone, LogOut, ChevronLeft, Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth";
import { toast } from "@/stores/ui";
import { Card } from "@/components/ui/card";

export default function AccountPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const initial = user.name?.trim()?.[0] || "؟";

  async function handleLogout() {
    if (!confirm("خارج می‌شی؟")) return;
    setBusy(true);
    try {
      await logout();
      toast.info("خارج شدی");
      router.push("/login");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">حساب کاربری</h1>
        <p className="text-sm" style={{ color: "var(--fg-3)" }}>
          اطلاعات پروفایل تو
        </p>
      </div>

      {/* Avatar */}
      <Card className="p-6 mb-4 text-center">
        <div className="relative w-24 h-24 mx-auto mb-4">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-4xl font-black"
            style={{
              background: "color-mix(in srgb, #10b981 15%, transparent)",
              color: "#10b981",
            }}
          >
            {initial}
          </div>
          <button
            onClick={() => toast.info("به‌زودی", "آپلود آواتار در حال ساخت است")}
            aria-label="تغییر آواتار"
            className="absolute bottom-0 right-0 w-8 h-8 rounded-full flex items-center justify-center"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              color: "var(--fg-2)",
            }}
          >
            <Camera size={14} strokeWidth={2.4} />
          </button>
        </div>
        <h2 className="text-xl font-bold mb-1">{user.name || "کاربر"}</h2>
        <p className="text-sm" style={{ color: "var(--fg-3)" }} dir="ltr">
          {user.email}
        </p>
        {user.is_super_admin && (
          <div
            className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full text-[11px] font-bold"
            style={{ background: "color-mix(in srgb, #10b981 15%, transparent)", color: "#10b981" }}
          >
            <Shield size={12} strokeWidth={2.4} />
            سوپر ادمین
          </div>
        )}
      </Card>

      {/* Info */}
      <Card className="p-2 mb-4">
        <InfoRow icon={User} label="نام" value={user.name || "—"} />
        <InfoRow icon={Mail} label="ایمیل" value={user.email} ltr />
        <InfoRow icon={Shield} label="نقش" value={roleLabel(user.role)} />
      </Card>

      {/* Links */}
      <Card className="p-2 mb-4">
        <NavRow href="/install" icon={Smartphone} label="نصب اپلیکیشن" />
        <NavRow href="/billing" icon={User} label="اشتراک‌ها" />
      </Card>

      {/* Logout */}
      <button
        onClick={handleLogout}
        disabled={busy}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-transform active:scale-[0.98] disabled:opacity-50"
        style={{
          background: "color-mix(in srgb, #ef4444 10%, transparent)",
          color: "#ef4444",
          border: "1px solid color-mix(in srgb, #ef4444 25%, transparent)",
        }}
      >
        <LogOut size={16} strokeWidth={2.4} />
        {busy ? "در حال خروج..." : "خروج از حساب"}
      </button>
    </div>
  );
}

function roleLabel(r?: string) {
  switch (r) {
    case "owner": return "مالک";
    case "admin": return "مدیر";
    case "staff": return "کارمند";
    default: return r || "—";
  }
}

function InfoRow({ icon: Icon, label, value, ltr }: any) {
  return (
    <div className="flex items-center gap-3 p-3.5">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: "var(--elevated)" }}
      >
        <Icon size={16} strokeWidth={2.2} style={{ color: "var(--fg-3)" }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[11px] mb-0.5" style={{ color: "var(--fg-3)" }}>{label}</div>
        <div className="text-[13.5px] font-bold truncate" dir={ltr ? "ltr" : undefined}>
          {value}
        </div>
      </div>
    </div>
  );
}

function NavRow({ href, icon: Icon, label }: any) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 p-3.5 rounded-xl transition-colors hover:bg-white/5"
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: "var(--elevated)" }}
      >
        <Icon size={16} strokeWidth={2.2} style={{ color: "var(--fg-3)" }} />
      </div>
      <span className="flex-1 text-[13.5px] font-medium">{label}</span>
      <ChevronLeft size={16} strokeWidth={2.4} style={{ color: "var(--fg-3)" }} />
    </Link>
  );
}

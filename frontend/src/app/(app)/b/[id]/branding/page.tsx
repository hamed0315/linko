
"use client";

import { useState } from "react";
import { Check, ExternalLink, Loader2, Palette } from "lucide-react";
import { useBusinessContext } from "../business-context";
import { Card } from "@/components/ui/card";
import { toast } from "@/stores/ui";
import { mutate } from "swr";
import { swrKeys } from "@/lib/swr/keys";
import * as businessApi from "@/lib/api/business";

const ACCENT_COLORS = [
  { name: "نارنجی", value: "#E27442" },
  { name: "طلایی", value: "#D4A056" },
  { name: "زرشکی", value: "#C25450" },
  { name: "رزگلد", value: "#C77B94" },
  { name: "بنفش", value: "#8B7AB8" },
  { name: "آبی", value: "#5B8FB9" },
  { name: "سبز", value: "#7A9A65" },
  { name: "سنگی", value: "#A8A29E" },
];

export default function BrandingPage() {
  const biz = useBusinessContext();
  const [accent, setAccent] = useState(biz.accent_color || "#E27442");
  const [saving, setSaving] = useState(false);

  const isDirty = accent.toUpperCase() !== (biz.accent_color || "#E27442").toUpperCase();

  async function save() {
    setSaving(true);
    try {
      await businessApi.updateBusiness(biz.id, { accent_color: accent });
      await mutate(swrKeys.business(biz.id));
      toast.success("ذخیره شد", "رنگ کافه به‌روز شد");
    } catch (e: any) {
      toast.error("خطا در ذخیره", e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto pb-24" dir="rtl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">ظاهر کافه</h1>
        <p className="text-sm" style={{ color: "var(--fg-3)" }}>
          رنگ اصلی منوی مشتری
        </p>
      </div>

      {/* پالت */}
      <Card className="p-5 mb-5">
        <div className="flex items-center gap-2 mb-4">
          <Palette size={16} style={{ color: accent }} />
          <span className="font-bold text-[14px]">رنگ اصلی</span>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {ACCENT_COLORS.map((c) => {
            const selected = accent.toUpperCase() === c.value.toUpperCase();
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => setAccent(c.value)}
                className="aspect-square rounded-2xl flex items-center justify-center transition-transform active:scale-95"
                style={{
                  background: c.value,
                  border: selected ? "3px solid #F5F1EC" : "3px solid transparent",
                  boxShadow: selected ? `0 0 0 2px ${c.value}` : undefined,
                }}
                aria-label={c.name}
              >
                {selected && <Check size={20} strokeWidth={3} style={{ color: "#0A0908" }} />}
              </button>
            );
          })}
        </div>

        <div className="text-[11px] mt-3 text-center" style={{ color: "var(--fg-3)" }}>
          کد: <span dir="ltr" className="font-mono">{accent}</span>
        </div>
      </Card>

      {/* پیش‌نمایش */}
      <Card className="p-5 mb-6">
        <div className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: "var(--fg-3)" }}>
          پیش‌نمایش
        </div>

        <div
          className="rounded-3xl overflow-hidden"
          style={{
            background: "#0A0908",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {/* خط تزئینی */}
          <div className="pt-8 pb-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <div style={{ width: 30, height: 1, background: accent, opacity: 0.6 }} />
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: accent }} />
              <div style={{ width: 30, height: 1, background: accent, opacity: 0.6 }} />
            </div>

            <div
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 700,
                fontSize: 28,
                letterSpacing: '0.12em',
                color: '#FFFFFF',
                textTransform: 'uppercase',
                direction: 'ltr',
              }}
            >
              {biz.name_en?.replace(/\s+CAFE$/i, '').trim() || 'CAFE'}
            </div>

            <div
              style={{
                marginTop: 6,
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 600,
                fontSize: 11,
                letterSpacing: '0.4em',
                color: accent,
                textTransform: 'uppercase',
                direction: 'ltr',
              }}
            >
              CAFE
            </div>

            <div
              style={{
                marginTop: 16,
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: 'italic',
                fontSize: 16,
                color: accent,
              }}
            >
              Menu du Jour
            </div>
          </div>

          {/* منوی نمونه */}
          <div className="px-5 pb-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              {['قهوه', 'نوشیدنی گرم', 'دسر'].map((name, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center text-xl"
                    style={{
                      background: `radial-gradient(circle at 50% 35%, color-mix(in srgb, ${accent} 12%, #1F1A17), #151210 75%)`,
                      border: `1px solid color-mix(in srgb, ${accent} 18%, rgba(255,255,255,0.06))`,
                    }}
                  >
                    ☕
                  </div>
                  <span className="text-[10px]" style={{ color: '#F5F1EC' }}>{name}</span>
                </div>
              ))}
            </div>

            <div
              className="rounded-2xl p-3 flex items-center gap-3"
              style={{
                background: '#151210',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                style={{ background: '#1F1A17' }}
              >
                ☕
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-bold" style={{ color: '#F5F1EC' }}>اسپرسو</div>
                <div className="text-[11px]" style={{ color: 'rgba(245,241,236,0.4)' }}>قهوه</div>
              </div>
              <div className="text-[13px] font-bold" style={{ color: accent }}>
                ۱۴,۵۰۰
              </div>
            </div>
          </div>
        </div>

        {/* دکمه مشاهده */}
        <a
          href={`https://qr-menus.ir/${biz.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-transform active:scale-[0.98]"
          style={{
            background: "var(--elevated)",
            border: "1px solid var(--border)",
            color: "var(--fg)",
          }}
        >
          <ExternalLink size={14} strokeWidth={2.4} />
          مشاهده کافه
        </a>
      </Card>

      {/* ذخیره */}
      <div className="fixed md:sticky bottom-20 md:bottom-4 left-3 right-3 md:left-auto md:right-4 z-30">
        <button
          onClick={save}
          disabled={saving || !isDirty}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-transform active:scale-[0.98] disabled:opacity-50 shadow-2xl"
          style={{ background: "#10b981", color: "#0A0908" }}
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : null}
          {saving ? "در حال ذخیره..." : isDirty ? "ذخیره تغییرات" : "بدون تغییر"}
        </button>
      </div>
    </div>
  );
}

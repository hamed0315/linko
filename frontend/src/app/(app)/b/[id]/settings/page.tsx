
"use client";

import { useState } from "react";
import { Loader2, Save, Phone, MapPin, Map, Type, Share2, Send } from "lucide-react";
import { useBusinessContext } from "../business-context";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPicker } from "@/components/forms/map-picker";
import { toast } from "@/stores/ui";
import { mutate } from "swr";
import { swrKeys } from "@/lib/swr/keys";
import * as businessApi from "@/lib/api/business";

export default function BusinessSettingsPage() {
  const biz = useBusinessContext();
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState(biz.name || "");
  const [nameEn, setNameEn] = useState(biz.name_en || "");
  const [phone, setPhone] = useState(biz.phone_public || "");
  const [address, setAddress] = useState(biz.address_public || "");
  const [lat, setLat] = useState<number | null>(biz.latitude);
  const [lng, setLng] = useState<number | null>(biz.longitude);
  const [instagram, setInstagram] = useState(biz.instagram_url || "");
  const [telegram, setTelegram] = useState(biz.telegram_url || "");
  const [whatsapp, setWhatsapp] = useState(biz.whatsapp_url || "");
  const [bale, setBale] = useState(biz.bale_url || "");
  const [xUrl, setXUrl] = useState(biz.x_url || "");

  const isDirty =
    name !== (biz.name || "") ||
    nameEn !== (biz.name_en || "") ||
    phone !== (biz.phone_public || "") ||
    address !== (biz.address_public || "") ||
    lat !== biz.latitude ||
    lng !== biz.longitude ||
    instagram !== (biz.instagram_url || "") ||
    telegram !== (biz.telegram_url || "") ||
    whatsapp !== (biz.whatsapp_url || "") ||
    bale !== (biz.bale_url || "") ||
    xUrl !== (biz.x_url || "");

  async function save() {
    if (!name.trim()) {
      toast.error("نام کافه را وارد کن");
      return;
    }
    setSaving(true);
    try {
      await businessApi.updateBusiness(biz.id, {
        name: name.trim(),
        name_en: nameEn.trim(),
        phone_public: phone.trim(),
        address_public: address.trim(),
        latitude: lat ?? undefined,
        longitude: lng ?? undefined,
        instagram_url: instagram.trim(),
        telegram_url: telegram.trim(),
        whatsapp_url: whatsapp.trim(),
        bale_url: bale.trim(),
        x_url: xUrl.trim(),
      });
      await mutate(swrKeys.business(biz.id));
      await mutate("my-businesses");
      toast.success("ذخیره شد", "اطلاعات کافه به‌روز شد");
    } catch (e: any) {
      toast.error("خطا در ذخیره", e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto pb-24" dir="rtl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">تنظیمات کافه</h1>
        <p className="text-sm" style={{ color: "var(--fg-3)" }}>
          اطلاعات پایه و تماس
        </p>
      </div>

      {/* اطلاعات پایه */}
      <Card className="p-5 mb-5">
        <div className="flex items-center gap-2 mb-4">
          <Type size={16} style={{ color: "var(--fg-3)" }} />
          <span className="font-bold text-[14px]">اطلاعات پایه</span>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">نام کافه (فارسی) *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="کافه دستانه"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name_en">نام انگلیسی (لاتین)</Label>
            <Input
              id="name_en"
              dir="ltr"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value.toUpperCase())}
              placeholder="DASTANEH CAFE"
            />
            <p className="text-[11px]" style={{ color: "var(--fg-3)" }}>
              در قالب منو نمایش داده می‌شود. مثال: DASTANEH CAFE
            </p>
          </div>
        </div>
      </Card>

      {/* تماس */}
      <Card className="p-5 mb-5">
        <div className="flex items-center gap-2 mb-4">
          <Phone size={16} style={{ color: "var(--fg-3)" }} />
          <span className="font-bold text-[14px]">راه‌های تماس</span>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="phone">شماره تماس</Label>
            <Input
              id="phone"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="021-12345678"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="address">آدرس متنی</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="کرج، عظیمیه، خیابان..."
            />
          </div>
        </div>
      </Card>

      {/* شبکه‌های اجتماعی */}
      <Card className="p-5 mb-5">
        <div className="flex items-center gap-2 mb-4">
          <Share2 size={16} style={{ color: "var(--fg-3)" }} />
          <span className="font-bold text-[14px]">شبکه‌های اجتماعی</span>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>اینستاگرام</Label>
            <Input
              dir="ltr"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="https://instagram.com/yourcafe"
            />
          </div>

          <div className="space-y-1.5">
            <Label>تلگرام</Label>
            <Input
              dir="ltr"
              value={telegram}
              onChange={(e) => setTelegram(e.target.value)}
              placeholder="https://t.me/yourcafe"
            />
          </div>

          <div className="space-y-1.5">
            <Label>واتساپ</Label>
            <Input
              dir="ltr"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="https://wa.me/98912..."
            />
          </div>

          <div className="space-y-1.5">
            <Label>بله</Label>
            <Input
              dir="ltr"
              value={bale}
              onChange={(e) => setBale(e.target.value)}
              placeholder="https://ble.ir/yourcafe"
            />
          </div>

          <div className="space-y-1.5">
            <Label>X (توییتر)</Label>
            <Input
              dir="ltr"
              value={xUrl}
              onChange={(e) => setXUrl(e.target.value)}
              placeholder="https://x.com/yourcafe"
            />
          </div>
        </div>
      </Card>

      {/* نقشه */}
      <Card className="p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Map size={16} style={{ color: "var(--fg-3)" }} />
          <span className="font-bold text-[14px]">موقعیت روی نقشه</span>
        </div>

        <div className="text-[12px] leading-6 mb-3" style={{ color: "var(--fg-3)" }}>
          پین را روی نقشه بکشید یا روی نقطه مورد نظر کلیک کنید.
        </div>

        <MapPicker
          lat={lat}
          lng={lng}
          onChange={(la, ln) => {
            setLat(la);
            setLng(ln);
          }}
          onAddress={(addr) => {
            setAddress(addr);
          }}
        />

        {lat && lng && (
          <div className="text-[11px] mt-2 text-center font-mono" style={{ color: "var(--fg-3)" }} dir="ltr">
            {lat.toFixed(4)}, {lng.toFixed(4)}
          </div>
        )}
      </Card>

      {/* ذخیره */}
      <div className="fixed md:sticky bottom-20 md:bottom-4 left-3 right-3 md:left-auto md:right-4 z-30">
        <button
          onClick={save}
          disabled={saving || !isDirty}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm transition-transform active:scale-[0.98] disabled:opacity-50 shadow-2xl"
          style={{ background: "#10b981", color: "#0A0908" }}
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} strokeWidth={2.4} />}
          {saving ? "در حال ذخیره..." : isDirty ? "ذخیره تغییرات" : "بدون تغییر"}
        </button>
      </div>
    </div>
  );
}

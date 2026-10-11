
"use client";
import { Card } from "@/components/ui/card";
import { MessageCircle, Phone, Mail } from "lucide-react";

export default function HelpPage() {
  const faqs = [
    { q: "چطور منوی کافه‌ام رو بسازم؟", a: "از داشبورد → منو → ساخت دسته → افزودن آیتم." },
    { q: "چطور QR میزها رو چاپ کنم؟", a: "منو → میزها → روی QR بزن → دانلود PNG یا چاپ." },
    { q: "چطور ظاهر منو رو تغییر بدم؟", a: "منو → ظاهر → انتخاب رنگ، لوگو، کاور." },
    { q: "اشتراکم رو چطور تمدید کنم؟", a: "از منوی اشتراک‌ها → تمدید → پرداخت." },
  ];
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">راهنما</h1>
        <p className="text-sm" style={{ color: "var(--fg-3)" }}>سوالات پرتکرار و پشتیبانی</p>
      </div>
      <div className="space-y-3 mb-6">
        {faqs.map((f, i) => (
          <Card key={i} className="p-5">
            <div className="font-bold text-[14px] mb-2">{f.q}</div>
            <div className="text-[13px] leading-7" style={{ color: "var(--fg-3)" }}>{f.a}</div>
          </Card>
        ))}
      </div>
      <Card className="p-5">
        <div className="font-bold mb-4">پشتیبانی</div>
        <div className="space-y-2">
          <a href="https://wa.me/989121234567" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5">
            <MessageCircle size={18} /> <span className="text-sm">واتساپ</span>
          </a>
          <a href="tel:+989121234567" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5">
            <Phone size={18} /> <span className="text-sm">۰۹۱۲ ۱۲۳ ۴۵۶۷</span>
          </a>
          <a href="mailto:hi@qr-menus.ir" className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5">
            <Mail size={18} /> <span className="text-sm">hi@qr-menus.ir</span>
          </a>
        </div>
      </Card>
    </div>
  );
}


"use client";
import { Card } from "@/components/ui/card";

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">حریم خصوصی</h1>
      <Card className="p-6 leading-8 text-[13.5px]">
        <ul className="space-y-3 pr-5 list-disc" style={{ color: "var(--fg-2)" }}>
          <li>اطلاعات شما (نام، ایمیل، شماره تماس) فقط برای ارائه سرویس استفاده می‌شود.</li>
          <li>اطلاعات کافه (منو، آیتم‌ها، عکس‌ها) در سرورهای امن ذخیره می‌شود.</li>
          <li>اطلاعات شما به هیچ شخص ثالثی فروخته نمی‌شود.</li>
          <li>می‌توانید در هر زمان درخواست حذف حساب خود را بدهید.</li>
          <li>از کوکی و localStorage فقط برای نگهداری وضعیت ورود استفاده می‌شود.</li>
        </ul>
      </Card>
    </div>
  );
}


"use client";
import { Card } from "@/components/ui/card";

export default function TermsPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">قوانین و شرایط</h1>
      <Card className="p-6 leading-8 text-[13.5px]" >
        <p className="mb-4" style={{ color: "var(--fg-3)" }}>
          استفاده از سرویس QRMenu به معنای پذیرش قوانین زیر است:
        </p>
        <ul className="space-y-3 pr-5 list-disc" style={{ color: "var(--fg-2)" }}>
          <li>مسئولیت محتوای منو و اطلاعات کافه بر عهده صاحب کسب‌وکار است.</li>
          <li>استفاده از سرویس برای فعالیت‌های غیرقانونی ممنوع است.</li>
          <li>هزینه اشتراک به‌صورت ماهانه دریافت می‌شود.</li>
          <li>در صورت عدم تمدید، سرویس به حالت غیرفعال می‌رود.</li>
          <li>QRMenu می‌تواند در قوانین تغییر ایجاد کند؛ تغییرات اطلاع‌رسانی می‌شود.</li>
        </ul>
      </Card>
    </div>
  );
}

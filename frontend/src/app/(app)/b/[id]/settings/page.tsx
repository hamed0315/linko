
"use client";

import { Card } from "@/components/ui/card";
import { Settings } from "lucide-react";

export default function BusinessSettingsPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">تنظیمات کسب‌وکار</h1>
        <p className="text-sm text-muted-foreground">
          اطلاعات و تنظیمات
        </p>
      </div>

      <Card className="p-12 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
          <Settings className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold mb-2">به‌زودی</h2>
        <p className="text-sm text-muted-foreground">
          تنظیمات کامل در حال ساخت است
        </p>
      </Card>
    </div>
  );
}

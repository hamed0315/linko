
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import {
  Loader2,
  ArrowLeft,
  ArrowRight,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as businessApi from "@/lib/api/business";
import { useIsTWA } from "@/hooks/useIsTWA";
import type { BusinessType } from "@/lib/api/business";
import { cn } from "@/lib/utils";

export default function NewBusinessPage() {
  const router = useRouter();
  const isTWA = useIsTWA();

  const { data: types, isLoading } = useSWR("business-types", () =>
    businessApi.listBusinessTypes()
  );

  useEffect(() => {
    if (isTWA === true && typeof window !== "undefined") {
      window.location.replace("/dashboard");
    }
  }, [isTWA]);

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedType, setSelectedType] = useState<BusinessType | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function pickType(t: BusinessType) {
    setSelectedType(t);
    setStep(2);
  }

  function autoSlug(val: string) {
    return val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50);
  }

  async function submit() {
    if (!selectedType) return;
    if (!name.trim()) {
      setError("نام کسب‌وکار الزامی است");
      return;
    }
    if (!slug.trim()) {
      setError("آدرس اختصاصی الزامی است");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const biz = await businessApi.createBusiness({
        business_type_id: selectedType.id,
        name: name.trim(),
        slug: slug.trim(),
      });
      router.push(`/subscription/${biz.id}`);
    } catch (e: any) {
      setError(e.message || "خطا در ساخت کسب‌وکار");
      setSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground p-8">
        <Loader2 className="w-4 h-4 animate-spin" />
        در حال بارگذاری...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => {
          if (step === 2) {
            setStep(1);
            return;
          }
          router.back();
        }}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowRight className="w-4 h-4" />
        بازگشت
      </button>

      <div className="flex items-center gap-3 mb-8">
        <StepBadge num={1} label="نوع" active={step >= 1} />
        <div className="flex-1 h-px bg-border" />
        <StepBadge num={2} label="اطلاعات" active={step >= 2} />
      </div>

      {step === 1 && (
        <>
          <h1 className="text-2xl font-bold mb-2">
            چه نوع کسب‌وکاری داری؟
          </h1>
          <p className="text-sm text-muted-foreground mb-8">
            یکی از انواع زیر را انتخاب کن. هر کسب‌وکار، اشتراک جداگانه دارد.
          </p>

          <div className="grid grid-cols-3 gap-4">
            {types?.map((t) => (
              <button
                key={t.id}
                onClick={() => pickType(t)}
                className="group rounded-2xl border-2 border-border hover:border-primary bg-card p-6 transition-all flex flex-col items-center gap-3"
              >
                <span className="text-5xl">{t.icon}</span>
                <span className="font-bold">{t.name}</span>
                <span className="text-[10px] text-muted-foreground text-center">
                  {t.description}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 2 && selectedType && (
        <>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl">
              {selectedType.icon}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{selectedType.name}</h1>
              <p className="text-xs text-muted-foreground">
                اطلاعات کسب‌وکار
              </p>
            </div>
          </div>

          <Card className="p-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="name">نام کسب‌وکار</Label>
              <Input
                id="name"
                placeholder={
                  selectedType.slug === "cafe"
                    ? "کافه ستاره"
                    : selectedType.slug === "restaurant"
                    ? "رستوران شهرزاد"
                    : "برگر لند"
                }
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (step === 2 && !slug) {
                    const auto = autoSlug(e.target.value);
                    if (auto) setSlug(auto);
                  }
                }}
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="slug">آدرس اختصاصی</Label>
              <div className="flex items-center gap-2" dir="ltr">
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  qr-menus.ir/m/
                </span>
                <Input
                  id="slug"
                  placeholder="cafe-setare"
                  dir="ltr"
                  value={slug}
                  onChange={(e) => setSlug(autoSlug(e.target.value))}
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                فقط حروف کوچک انگلیسی، عدد و خط تیره
              </p>
            </div>

            {error && (
              <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="gap-1"
                disabled={saving}
              >
                <ArrowRight className="w-4 h-4" />
                مرحله قبل
              </Button>
              <Button
                onClick={submit}
                disabled={saving || !name.trim() || !slug.trim()}
                className="flex-1 gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    در حال ساخت...
                  </>
                ) : (
                  <>
                    ساخت و ادامه به پرداخت
                    <ArrowLeft className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

function StepBadge({
  num,
  label,
  active,
}: {
  num: number;
  label: string;
  active: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
          active
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground"
        )}
      >
        {active && num === 1 ? <Check className="w-4 h-4" /> : num}
      </div>
      <span
        className={cn(
          "text-sm font-medium",
          active ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {label}
      </span>
    </div>
  );
}

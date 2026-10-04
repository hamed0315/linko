
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/auth";
import * as tenantApi from "@/lib/api/tenant";

const schema = z.object({
  address: z.string().min(5, "آدرس را کامل وارد کن"),
  phone: z.string().min(7, "شماره تلفن معتبر وارد کن"),
});

type FormValues = z.infer<typeof schema>;

export default function OnboardingPage() {
  const router = useRouter();
  const tenant = useAuthStore((s) => s.tenant);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    if (!tenant) {
      setError("اطلاعات کافه پیدا نشد. دوباره وارد شو.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const branches = await tenantApi.listBranches(tenant.id);
      const branch = branches[0];
      if (branch) {
        await tenantApi.updateBranch(tenant.id, branch.id, {
          name: branch.name,
          address: values.address,
          phone: values.phone,
        });
      }
      router.push("/dashboard");
    } catch (e: any) {
      setError(e?.message || "خطا در ذخیره اطلاعات");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto py-6">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-4">
          <span className="text-3xl">🎉</span>
        </div>
        <h1 className="text-2xl font-bold mb-2">
          خوش آمدی{tenant ? ` به ${tenant.name}` : ""}!
        </h1>
        <p className="text-muted-foreground text-sm">
          اطلاعات کافه را کامل کن تا شروع کنیم
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-2xl border border-border bg-card p-6 space-y-5"
      >
        <div className="space-y-1.5">
          <Label htmlFor="address" className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            آدرس کافه
          </Label>
          <Input
            id="address"
            placeholder="تهران، خیابان ولیعصر، پلاک ۱۲۳"
            {...register("address")}
          />
          {errors.address && (
            <p className="text-xs text-destructive">
              {errors.address.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone" className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-muted-foreground" />
            تلفن
          </Label>
          <Input
            id="phone"
            placeholder="۰۲۱-۱۲۳۴۵۶۷۸"
            dir="ltr"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="text-xs text-destructive">{errors.phone.message}</p>
          )}
        </div>

        {error && (
          <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full gap-2"
          disabled={saving}
        >
          {saving ? "در حال ذخیره..." : "شروع کن"}
          <ArrowLeft className="w-4 h-4" />
        </Button>

        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="w-full text-xs text-muted-foreground hover:text-foreground py-2"
        >
          بعداً پر می‌کنم
        </button>
      </form>
    </div>
  );
}

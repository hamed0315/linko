
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiRequestError } from "@/lib/api/client";
import * as tenantApi from "@/lib/api/tenant";
import { useAuthStore } from "@/stores/auth";
import type { Tenant } from "@/lib/api/types";

const schema = z.object({
  cafeName: z.string().min(2, "نام کافه را وارد کن"),
  slug: z
    .string()
    .min(3, "حداقل ۳ کاراکتر")
    .max(50, "حداکثر ۵۰ کاراکتر")
    .regex(
      /^[a-z0-9][a-z0-9-]*[a-z0-9]$/,
      "فقط حروف کوچک، عدد و خط تیره"
    ),
  name: z.string().min(2, "نام خودت را وارد کن"),
  email: z.string().email("ایمیل معتبر وارد کن"),
  password: z.string().min(8, "رمز حداقل ۸ کاراکتر"),
});

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const registerAndLogin = useAuthStore((s) => s.registerAndLogin);
  const setTenant = useAuthStore((s) => s.setTenant);
  const loading = useAuthStore((s) => s.loading);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { slug: "" },
  });

  const cafeName = watch("cafeName");

  function autoSlug() {
    if (!cafeName) return;
    const slug = cafeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50);
    setValue("slug", slug);
  }

  async function onSubmit(values: FormValues) {
    setError("");
    try {
      const tenant: Tenant = await tenantApi.createTenant({
        name: values.cafeName,
        slug: values.slug,
        type: "cafe",
        owner_email: values.email,
        branch_name: "شعبه اصلی",
      });

      setTenant(tenant);

      await registerAndLogin(
        tenant.id,
        values.email,
        values.password,
        values.name
      );

      router.push("/onboarding");
    } catch (e) {
      if (e instanceof ApiRequestError) {
        if (e.code === "slug_taken") {
          setError("این آدرس قبلاً گرفته شده. یکی دیگر انتخاب کن.");
        } else {
          setError(e.message);
        }
      } else {
        setError("خطای شبکه. اتصال را بررسی کن.");
      }
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-8">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-1">ساخت حساب کافه</h1>
        <p className="text-sm text-muted-foreground">
          برای شروع، اطلاعات کافه‌ات را وارد کن
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="cafeName">نام کافه</Label>
          <Input
            id="cafeName"
            placeholder="کافه ستاره"
            {...register("cafeName")}
            onBlur={autoSlug}
          />
          {errors.cafeName && (
            <p className="text-xs text-destructive">
              {errors.cafeName.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="slug">آدرس اختصاصی</Label>
          <div className="flex items-center gap-2" dir="ltr">
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              linko.ir/m/
            </span>
            <Input
              id="slug"
              placeholder="cafe-setare"
              dir="ltr"
              {...register("slug")}
            />
          </div>
          {errors.slug && (
            <p className="text-xs text-destructive">{errors.slug.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">نام و نام خانوادگی</Label>
          <Input id="name" placeholder="علی رضایی" {...register("name")} />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">ایمیل</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@cafe.com"
            dir="ltr"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">رمز عبور</Label>
          <Input
            id="password"
            type="password"
            placeholder="حداقل ۸ کاراکتر"
            dir="ltr"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-xs text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        {error && (
          <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? "در حال ساخت..." : "ساخت حساب"}
        </Button>
      </form>

      <p className="text-sm text-center text-muted-foreground mt-6">
        حساب داری؟{" "}
        <Link href="/login" className="text-primary hover:underline">
          وارد شو
        </Link>
      </p>
    </div>
  );
}

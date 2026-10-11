
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/auth";
import { useIsTWA } from "@/hooks/useIsTWA";
import { ApiRequestError } from "@/lib/api/client";

const schema = z.object({
  name: z.string().min(2, "نامت را وارد کن"),
  email: z.string().email("ایمیل معتبر وارد کن"),
  password: z.string().min(8, "رمز حداقل ۸ کاراکتر"),
  // Honeypot — کاربر واقعی نمی‌بینه، ربات پر می‌کنه
  website: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

// حداقل زمان لازم برای submit (میلی‌ثانیه)
const MIN_FILL_TIME_MS = 2500;

export default function RegisterPage() {
  const router = useRouter();
  const isTWA = useIsTWA();

  const registerUser = useAuthStore((s) => s.registerUser);
  const loading = useAuthStore((s) => s.loading);
  const [error, setError] = useState("");
  const mountedAt = useRef<number>(0);

  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  // در اپ موبایل → redirect به login
  useEffect(() => {
    if (isTWA === true && typeof window !== "undefined") {
      window.location.replace("/login");
    }
  }, [isTWA]);


  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { website: "" },
  });

  async function onSubmit(values: FormValues) {
    setError("");

    // Anti-bot 1: Honeypot
    if (values.website && values.website.length > 0) {
      // ربات — بی‌صدا شکست می‌خوره (به کاربر نشون نده که چرا)
      setError("خطا در ثبت‌نام. دوباره تلاش کن.");
      return;
    }

    // Anti-bot 2: زمان پر کردن فرم
    const elapsed = Date.now() - mountedAt.current;
    if (elapsed < MIN_FILL_TIME_MS) {
      setError("لطفاً کمی صبر کن و دوباره تلاش کن.");
      return;
    }

    try {
      await registerUser(values.email, values.password, values.name);
      router.push("/dashboard");
    } catch (e) {
      if (e instanceof ApiRequestError) {
        if (e.code === "email_taken") {
          setError("این ایمیل قبلاً ثبت شده. وارد شو یا ایمیل دیگر بزن.");
        } else if (e.code === "weak_password") {
          setError("رمز عبور ضعیفه. حداقل ۸ کاراکتر بزن.");
        } else {
          setError(e.message);
        }
      } else {
        setError("خطای شبکه. اتصال را بررسی کن.");
      }
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-1">ساخت حساب</h1>
        <p className="text-sm text-muted-foreground">
          برای شروع، اطلاعاتت را وارد کن
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Honeypot field — مخفی از کاربر، ربات پر می‌کنه */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 0,
            height: 0,
            overflow: "hidden",
            opacity: 0,
            pointerEvents: "none",
          }}
        >
          <label htmlFor="website">Website (این فیلد را خالی بگذار)</label>
          <input
            id="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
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
            autoComplete="email"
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
            autoComplete="new-password"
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

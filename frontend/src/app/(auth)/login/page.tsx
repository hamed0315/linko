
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
import { useAuthStore } from "@/stores/auth";
import { ApiRequestError } from "@/lib/api/client";

const schema = z.object({
  email: z.string().email("ایمیل معتبر وارد کن"),
  password: z.string().min(8, "رمز حداقل ۸ کاراکتر"),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setError("");
    try {
      await login(values.email, values.password);
      router.push("/dashboard");
    } catch (e) {
      if (e instanceof ApiRequestError) {
        if (e.status === 401) setError("ایمیل یا رمز اشتباه است");
        else if (e.status === 403) setError("حساب غیرفعال است");
        else setError(e.message);
      } else {
        setError("خطای شبکه. اتصال را بررسی کن.");
      }
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-8">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-1">ورود به QRMenu</h1>
        <p className="text-sm text-muted-foreground">
          به پنل مدیریت خوش آمدی
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            placeholder="••••••••"
            autoComplete="current-password"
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
          {loading ? "در حال ورود..." : "ورود"}
        </Button>
      </form>

      <p className="text-sm text-center text-muted-foreground mt-6">
        حساب نداری؟{" "}
        <Link href="/register" className="text-primary hover:underline">
          ثبت‌نام کن
        </Link>
      </p>
    </div>
  );
}

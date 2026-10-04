
import Link from "next/link";
import {
  QrCode,
  Palette,
  Smartphone,
  Zap,
  BarChart3,
  Shield,
  ArrowLeft,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Trust />
      <Features />
      <HowItWorks />
      <CTA />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="container py-20 md:py-32">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-muted/50 text-xs font-medium text-muted-foreground">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            اکنون برای کافه و رستوران
          </div>

          <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-[1.15]">
            منوی دیجیتال کافه شما،
            <br />
            <span className="text-primary">در ۱۰ دقیقه آماده</span>
          </h1>

          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            منو بساز، QR چاپ کن، روی میز بچسبان. مشتری اسکن می‌کند و منو را می‌بیند.
            بدون اپلیکیشن، بدون ثبت‌نام، بدون دردسر.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link href="/register">
              <Button size="lg" className="gap-2 w-full sm:w-auto">
                شروع رایگان
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/cafe">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                مشاهده امکانات
              </Button>
            </Link>
          </div>

          <p className="text-xs text-muted-foreground pt-2">
            بدون کارت بانکی · ۱۴ روز تست رایگان
          </p>
        </div>

        <div className="mt-16 max-w-5xl mx-auto">
          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-lg">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/30">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-400" />
                <span className="w-3 h-3 rounded-full bg-yellow-400" />
                <span className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <span className="text-xs text-muted-foreground mx-auto">
                linko.ir/app/menu
              </span>
            </div>
            <div className="aspect-[16/9] bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center">
              <p className="text-muted-foreground text-sm">نمای پنل مدیر</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Trust() {
  const stats = [
    { value: "۱۰ دقیقه", label: "راه‌اندازی" },
    { value: "۵۰٪", label: "صرفه‌جویی در چاپ" },
    { value: "۲۴/۷", label: "پشتیبانی" },
    { value: "۰", label: "نصب اپلیکیشن" },
  ];

  return (
    <section className="border-y border-border bg-muted/30">
      <div className="container py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-primary">
                {s.value}
              </p>
              <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: QrCode,
      title: "QR اختصاصی هر میز",
      desc: "برای هر میز یک QR جدا. مشتری اسکن می‌کند، منو باز می‌شود.",
    },
    {
      icon: Palette,
      title: "۶ قالب آماده",
      desc: "قالب منو را انتخاب کن، با رنگ کافه‌ات هماهنگ کن.",
    },
    {
      icon: Smartphone,
      title: "بدون نصب اپلیکیشن",
      desc: "مشتری فقط QR را اسکن می‌کند. تمام.",
    },
    {
      icon: Zap,
      title: "تغییر فوری منو",
      desc: "قیمت را عوض کن، مشتری همان لحظه می‌بیند. دیگر چاپ نکن.",
    },
    {
      icon: BarChart3,
      title: "آمار بازدید",
      desc: "ببین کدام آیتم بیشتر دیده می‌شود. تصمیم هوشمندانه بگیر.",
    },
    {
      icon: Shield,
      title: "امنیت و پشتیبان",
      desc: "داده‌های کافه‌ات محفوظ است. پشتیبان روزانه.",
    },
  ];

  return (
    <section id="features" className="container py-20 md:py-28">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          همه چیزی که کافه‌ات لازم دارد
        </h2>
        <p className="text-muted-foreground">
          بدون تجهیزات گران، بدون آموزش پیچیده. فقط یک QR روی میز.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.title}
              className="p-6 rounded-2xl border border-border bg-card hover:border-primary/50 transition-colors group"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {f.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      num: "۰۱",
      title: "ثبت‌نام کن",
      desc: "با ایمیل، در ۳۰ ثانیه. کارت بانکی لازم نیست.",
    },
    {
      num: "۰۲",
      title: "منو بساز",
      desc: "دسته‌بندی، آیتم، قیمت، عکس. با یک ویرایشگر ساده.",
    },
    {
      num: "۰۳",
      title: "QR چاپ کن",
      desc: "QR هر میز را دانلود کن، چاپ کن، روی میز بچسبان.",
    },
  ];

  return (
    <section className="border-t border-border bg-muted/30">
      <div className="container py-20 md:py-28">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            فقط ۳ مرحله
          </h2>
          <p className="text-muted-foreground">
            از ثبت‌نام تا QR روی میز، کمتر از ۱۰ دقیقه.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {steps.map((s) => (
            <div key={s.num} className="text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-background border border-border flex items-center justify-center mb-4">
                <span className="text-2xl font-bold text-primary">{s.num}</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="container py-20 md:py-28">
      <div className="rounded-3xl border border-border bg-gradient-to-br from-primary/5 via-background to-accent/5 p-12 md:p-16 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          آماده‌ای کافه‌ات را هوشمند کنی؟
        </h2>
        <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
          ۱۴ روز رایگان امتحان کن. بدون کارت بانکی. اگر راضی نبودی، ادامه نده.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/register">
            <Button size="lg" className="gap-2">
              شروع رایگان
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/contact">
            <Button size="lg" variant="outline">
              صحبت با ما
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

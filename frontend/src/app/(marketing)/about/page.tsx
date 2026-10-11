
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div dir="rtl" className="bg-[#0A0908] text-[#F5F1EC]">
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#10B981] opacity-[0.06] blur-3xl" />
        </div>

        <div className="relative container max-w-3xl text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#10B981]/10 text-[#10B981] text-xs font-bold border border-[#10B981]/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            درباره QRMenu
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-4xl md:text-6xl font-black leading-tight"
          >
            ما یک تیم
            <br />
            <span className="text-[#10B981]">سه‌نفره‌ایم.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8 text-lg text-[#A39A8E] leading-relaxed"
          >
            QRMenu توسط یک تیم سه‌نفره ساخته شده —
            طراح، برنامه‌نویس و پشتیبان.
            همه چیز از صفر، برای کافه‌های ایران.
          </motion.p>
        </div>
      </section>

      <section className="py-20 md:py-24 border-t border-white/[0.06]">
        <div className="container max-w-2xl text-center">
          <h2 className="text-2xl md:text-3xl font-black leading-tight">
            چرا QRMenu؟
          </h2>
          <p className="mt-6 text-[#A39A8E] leading-relaxed">
            دیدیم کافه‌دارها هر ماه برای تغییر قیمت، هزینه چاپ می‌دن.
            دیدیم منوی کاغذی محدودیت داره. دیدیم رقبا محصولات پیچیده و
            گرون می‌فروشن.
            <br />
            <br />
            پس ساختیم: یک ابزار ساده، ارزان، و کامل —
            با پشتیبانی فارسی که همیشه در دسترسه.
          </p>
        </div>
      </section>

      <section className="py-20 md:py-24 bg-[#FAF8F5] text-[#1A1714]">
        <div className="container max-w-2xl text-center">
          <h2 className="text-2xl md:text-3xl font-black leading-tight">
            تماس با ما
          </h2>
          <p className="mt-6 text-[#6B6258] leading-relaxed">
            سوالی دارید؟ می‌خواید مشورت بگیرید؟ با ما حرف بزنید.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#10B981] text-white font-bold hover:bg-[#0EA371] transition"
            >
              فرم تماس
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-[#ECE7DF] text-[#1A1714] font-bold hover:bg-white transition"
            >
              شروع ۷ روز رایگان
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

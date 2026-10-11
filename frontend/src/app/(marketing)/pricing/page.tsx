
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Check,
  X,
  ArrowLeft,
  Sparkles,
  Clock,
  Shield,
  Zap,
  Plus,
  Users,
  FileText,
  TrendingUp,
  Palette,
  Headphones,
} from "lucide-react";

const features = [
  { icon: Users, text: "تعداد نامحدود آیتم و دسته‌بندی" },
  { icon: Plus, text: "QR اختصاصی هر میز" },
  { icon: Palette, text: "۴۵ آیکون سه‌بعدی اختصاصی" },
  { icon: FileText, text: "تصویر اختصاصی برای هر آیتم" },
  { icon: Zap, text: "ویرایش آنی قیمت و موجودی" },
  { icon: TrendingUp, text: "آمار بازدید و محبوب‌ترین‌ها" },
  { icon: Headphones, text: "پشتیبانی فارسی در واتساپ و تلگرام" },
  { icon: Clock, text: "ساخت و راه‌اندازی توسط تیم ما" },
];

const comparison = [
  { label: "هزینه چاپ مجدد", paper: "دارد", ours: "ندارد" },
  { label: "هزینه هر تغییر قیمت", paper: "دارد", ours: "ندارد" },
  { label: "زمان آماده‌سازی", paper: "۳-۷ روز", ours: "۲۴ ساعت" },
  { label: "عکس و توضیح غذا", paper: "محدود", ours: "نامحدود" },
  { label: "آمار بازدید", paper: "ندارد", ours: "کامل" },
  { label: "ویرایش لحظه‌ای", paper: "غیرممکن", ours: "آنی" },
];

const faqs = [
  {
    q: "قیمت شامل چه چیزهایی است؟",
    a: "شامل ساخت منو توسط تیم ما، QR اختصاصی هر میز، پنل مدیریت، پشتیبانی و آپدیت‌های رایگان. هیچ هزینه پنهانی نداریم.",
  },
  {
    q: "پرداخت ماهانه است یا سالانه؟",
    a: "هر دو حالت داریم. ماهانه راحت‌تر است، سالانه ۲۰٪ تخفیف دارد. با هرکدام راحت‌تر بودید.",
  },
  {
    q: "اگر نخواستم ادامه دهم چه می‌شود؟",
    a: "هر زمان لغو می‌کنید. ۷ روز اول کاملاً رایگان است. بعد از پرداخت هم تا ۷ روز وجه شما برگردانده می‌شود.",
  },
  {
    q: "چطور پرداخت کنم؟",
    a: "بعد از تست رایگان، با کارت به کارت یا درگاه پرداخت. راه‌های دیگر را در پنل ببینید.",
  },
];

export default function PricingPage() {
  return (
    <div dir="rtl" className="bg-[#0A0908] text-[#F5F1EC]">
      <section className="relative py-20 md:py-28 overflow-hidden">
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
            قیمت شفاف، بدون هزینه پنهان
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-4xl md:text-6xl font-black leading-tight"
          >
            یک پلن،
            <br />
            <span className="text-[#10B981]">همه چیز نامحدود.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-lg text-[#A39A8E] leading-relaxed"
          >
            ۷ روز تست کامل رایگان. بدون پرداخت، بدون کارت بانکی.
            <br />
            بعد از اون، ماهی کمتر از یه قهوه در روز.
          </motion.p>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <div className="container max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="relative"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-[#10B981]/20 via-[#10B981]/10 to-[#10B981]/20 rounded-[40px] blur-2xl" />

            <div className="relative rounded-[32px] border-2 border-[#10B981]/30 bg-[#151210] p-8 md:p-12">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black">
                    پلن کافه
                  </h2>
                  <p className="mt-2 text-sm text-[#A39A8E]">
                    برای کافه‌ها و رستوران‌های تک‌شعبه
                  </p>
                </div>
                <span className="px-4 py-2 rounded-full bg-[#10B981] text-white text-xs font-bold">
                  پیشنهاد ما
                </span>
              </div>

              <div className="mt-10 pb-10 border-b border-white/[0.08]">
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl md:text-6xl font-black font-mono tracking-tight">
                    849,000
                  </span>
                  <span className="text-lg text-[#A39A8E]">تومان / ماه</span>
                </div>
                <p className="mt-3 text-sm text-[#7A7268]">
                  شامل مالیات بر ارزش افزوده
                </p>
              </div>

              <div className="mt-10">
                <h3 className="text-xs font-bold text-[#7A7268] tracking-wider uppercase mb-6">
                  چه چیزهایی شامل می‌شه
                </h3>

                <ul className="grid sm:grid-cols-2 gap-4">
                  {features.map((feature, i) => (
                    <motion.li
                      key={feature.text}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-3 text-sm"
                    >
                      <span className="w-7 h-7 rounded-xl bg-[#10B981]/10 flex items-center justify-center shrink-0">
                        <feature.icon className="w-3.5 h-3.5 text-[#10B981]" />
                      </span>
                      <span className="text-[#F5F1EC] leading-snug pt-1.5">
                        {feature.text}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="mt-10 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/register"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#10B981] text-white font-bold hover:bg-[#0EA371] transition"
                >
                  شروع ۷ روز رایگان
                  <ArrowLeft className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-white/15 text-[#F5F1EC] font-bold hover:bg-white/5 transition"
                >
                  تماس با ما
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-[#7A7268]">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#10B981]" />
                  ضمانت بازگشت وجه ۷ روزه
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  لغو در هر زمان
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-[#FAF8F5] text-[#1A1714]">
        <div className="container max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <span className="text-xs font-bold text-[#10B981] tracking-wider uppercase">
              مقایسه واقعی
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-black leading-tight">
              منوی کاغذی vs QRMenu
            </h2>
            <p className="mt-4 text-[#6B6258] leading-relaxed">
              بذار واقعیت رو ببینیم.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-12 rounded-3xl border border-[#ECE7DF] bg-white overflow-hidden"
          >
            <div className="grid grid-cols-3 bg-[#FAF8F5] border-b border-[#ECE7DF]">
              <div className="p-4 text-xs font-bold text-[#6B6258]" />
              <div className="p-4 text-center text-xs font-bold text-[#6B6258]">
                منوی کاغذی
              </div>
              <div className="p-4 text-center text-xs font-bold text-[#10B981] bg-[#10B981]/5">
                QRMenu
              </div>
            </div>

            {comparison.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-3 border-b border-[#ECE7DF] last:border-b-0"
              >
                <div className="p-4 text-sm text-[#1A1714]">
                  {row.label}
                </div>
                <div className="p-4 text-center text-sm text-[#6B6258] flex items-center justify-center">
                  <span className="flex items-center gap-1.5">
                    <X className="w-3.5 h-3.5 text-[#E5584F]" />
                    {row.paper}
                  </span>
                </div>
                <div className="p-4 text-center text-sm text-[#1A1714] bg-[#10B981]/5 font-bold flex items-center justify-center">
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    {row.ours}
                  </span>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <span className="text-xs font-bold text-[#10B981] tracking-wider uppercase">
              سوالات پرتکرار
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-black leading-tight">
              راجع به قیمت
            </h2>
          </motion.div>

          <div className="mt-12 space-y-3">
            {faqs.map((item, i) => (
              <motion.details
                key={item.q}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group p-6 rounded-2xl border border-white/[0.08] bg-[#151210] cursor-pointer hover:border-[#10B981]/30 transition"
              >
                <summary className="font-bold text-[#F5F1EC] list-none flex items-center justify-between gap-4">
                  <span className="text-sm md:text-base">{item.q}</span>
                  <span className="text-[#10B981] text-2xl leading-none group-open:rotate-45 transition-transform shrink-0">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-sm text-[#A39A8E] leading-relaxed pr-2">
                  {item.a}
                </p>
              </motion.details>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#10B981] opacity-[0.06] blur-3xl" />
        </div>

        <div className="relative container max-w-2xl text-center">
          <h2 className="text-3xl md:text-5xl font-black leading-tight">
            آماده‌ای شروع کنی؟
          </h2>
          <p className="mt-6 text-[#A39A8E] leading-relaxed">
            ۷ روز رایگان، بدون پرداخت، بدون تعهد.
          </p>

          <Link
            href="/register"
            className="mt-10 inline-flex items-center gap-2 px-9 py-4 rounded-full bg-[#10B981] text-white font-bold text-base hover:bg-[#0EA371] transition shadow-lg shadow-[#10B981]/30"
          >
            شروع ۷ روز رایگان
            <ArrowLeft className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}

"use client";


import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import {
  QrCode,
  MapPin,
  Phone,
  Camera,
  Share2,
  Image as ImageIcon,
  Smartphone,
  Gauge,
  ShieldCheck,
  RefreshCw,
  LayoutGrid,
  Headphones,
  Check,
  ArrowLeft,
  Clock,
  TrendingUp,
  Sparkles,
  Layers,
  Palette,
  Send,
  Zap,
  Star,
  Users,
  CreditCard,
  MessageCircle,
  Play,
  Eye,
} from "lucide-react";

const heroStats = [
  {
    type: "text",
    value: "10",
    unit: "دقیقه",
    label: "زمان راه‌اندازی",
    color: "#3B82F6",
    Icon: Clock,
  },
  {
    type: "text",
    value: "45",
    unit: "آیکون",
    label: "سه‌بعدی اختصاصی",
    color: "#10B981",
    Icon: Layers,
  },
  {
    type: "text",
    value: "24",
    unit: "ساعت",
    label: "تحویل منو",
    color: "#8B5CF6",
    Icon: Clock,
  },
  {
    type: "text",
    value: "8",
    unit: "پالت",
    label: "رنگ اختصاصی",
    color: "#F97316",
    Icon: Palette,
  },
];

const trustBadges = [
  "۷ روز آزمایشی رایگان",
  "لغو در هر زمان",
  "راه‌اندازی توسط تیم ما",
  "پاسخ زیر ۳۰ دقیقه",
];

const problems = [
  {
    icon: RefreshCw,
    title: "هر تغییر قیمت، هزینه چاپ مجدد",
    desc: "افزایش قیمت مواد اولیه؟ باید کل منو را از نو چاپ و لمینت کنید. سالانه میلیون‌ها تومان هزینه پنهان.",
  },
  {
    icon: LayoutGrid,
    title: "منوی فرسوده، تصویر نامناسب برند",
    desc: "منوی کاغذی لک‌دار یا پاره، اولین تصویری است که مشتری از کافه شما می‌بیند. برند شما شایسته بهتر است.",
  },
  {
    icon: Headphones,
    title: "پرسش‌های تکراری، فشار روی پرسنل",
    desc: "هر سوالی که در منو نیست، ده بار در روز از پرسنل پرسیده می‌شود. زمان ارزشمند تیم تلف می‌شود.",
  },
];

const solutions = [
  {
    icon: Zap,
    title: "ویرایش آنی قیمت",
    desc: "قیمت را در پنل عوض کنید، مشتری بعدی قیمت جدید را می‌بیند. بدون چاپ، بدون هزینه.",
  },
  {
    icon: Eye,
    title: "منوی همیشه تازه",
    desc: "منوی دیجیتال هیچ‌وقت لک نمی‌شود، پاره نمی‌شود، قدیمی نمی‌شود.",
  },
  {
    icon: MessageCircle,
    title: "پرسنل آزاد",
    desc: "مشتری همه چیز را در منو می‌بیند. تیم شما روی خدمت‌رسانی تمرکز می‌کند.",
  },
  {
    icon: TrendingUp,
    title: "آمار و بینش",
    desc: "دقیقاً بدانید کدام آیتم محبوب‌تر است و کجا باید سرمایه‌گذاری کنید.",
  },
];

const steps = [
  {
    num: "۰۱",
    title: "عکس منو را ارسال کنید",
    desc: "از منوی فعلی عکس بگیرید و برای ما بفرستید. لوگو و رنگ برند را هم اعلام کنید.",
  },
  {
    num: "۰۲",
    title: "ما آن را آماده می‌کنیم",
    desc: "منو را با تمام جزئیات، تصاویر و قیمت‌ها در پنل شما بارگذاری می‌کنیم. ظرف ۲۴ ساعت.",
  },
  {
    num: "۰۳",
    title: "QR را نصب کنید",
    desc: "کد اختصاصی هر میز را چاپ و روی میزها نصب کنید. تمام.",
  },
];

const features = [
  {
    icon: QrCode,
    title: "QR اختصاصی هر میز",
    desc: "هر میز کد مستقل خود را دارد تا مشتری دقیقاً منوی همان شعبه را ببیند.",
  },
  {
    icon: RefreshCw,
    title: "ویرایش آنی قیمت و آیتم",
    desc: "بدون چاپ مجدد. تغییرات در لحظه روی گوشی مشتری اعمال می‌شود.",
  },
  {
    icon: Layers,
    title: "دسته‌بندی با آیکون‌های سه‌بعدی",
    desc: "۴۵ آیکون اختصاصی سه‌بعدی برای دسته‌های مختلف منو.",
  },
  {
    icon: MapPin,
    title: "نقشه و شبکه‌های اجتماعی",
    desc: "موقعیت کافه روی نقشه، آدرس و لینک شبکه‌های اجتماعی در منو.",
  },
  {
    icon: TrendingUp,
    title: "آمار بازدید و محبوب‌ترین‌ها",
    desc: "دقیقاً بدانید کدام آیتم بیشتر دیده می‌شود و کجا باید تمرکز کنید.",
  },
  {
    icon: Gauge,
    title: "سرعت بالا و پایداری",
    desc: "بهینه‌شده برای اینترنت ضعیف. آپ‌تایم بالا روی سرورهای داخلی.",
  },
];

const mobileFeatures = [
  {
    icon: RefreshCw,
    title: "ویرایش قیمت در لحظه",
    desc: "قیمت را از روی گوشی تغییر دهید. تغییرات بلافاصله اعمال می‌شود.",
  },
  {
    icon: ImageIcon,
    title: "افزودن آیتم جدید",
    desc: "در هر ساعت از شبانه‌روز، آیتم جدید اضافه کنید یا حذف کنید.",
  },
  {
    icon: LayoutGrid,
    title: "موجود / ناموجود کردن",
    desc: "وقتی آیتمی تمام شد، با یک کلیک آن را ناموجود کنید.",
  },
  {
    icon: TrendingUp,
    title: "دیدن آمار فروش",
    desc: "آمار اسکن و محبوب‌ترین آیتم‌ها، همه در گوشی شما.",
  },
];

const comparison = [
  {
    feature: "ساخت منو توسط تیم",
    paper: false,
    free: false,
    ours: true,
  },
  {
    feature: "طراحی اختصاصی با برند شما",
    paper: false,
    free: false,
    ours: true,
  },
  {
    feature: "آیکون‌های سه‌بعدی",
    paper: false,
    free: false,
    ours: true,
  },
  {
    feature: "پشتیبانی فارسی انسانی",
    paper: false,
    free: false,
    ours: true,
  },
  {
    feature: "تغییر قیمت بدون چاپ مجدد",
    paper: false,
    free: true,
    ours: true,
  },
  {
    feature: "آمار بازدید و پرفروش‌ها",
    paper: false,
    free: false,
    ours: true,
  },
  {
    feature: "صفحه گوگل برای کافه",
    paper: false,
    free: false,
    ours: true,
  },
];

const portfolio = [
  { name: "کافه البرز", slug: "alborz", city: "کرج", color: "#D4A056" },
  { name: "کافه ژانت", slug: "zhanet", city: "کرج", color: "#C25450" },
  { name: "کافه گندم", slug: "gandom", city: "کرج", color: "#7A9A65" },
];

const planFeatures = [
  "ساخت و راه‌اندازی منو توسط تیم QRMenu",
  "تعداد نامحدود آیتم و دسته‌بندی",
  "QR اختصاصی هر میز، آماده چاپ",
  "۴۵ آیکون سه‌بعدی اختصاصی",
  "تصویر اختصاصی برای هر آیتم",
  "ویرایش آنی قیمت و موجودی",
  "نقشه، آدرس و شبکه‌های اجتماعی",
  "پنل مدیریت روی موبایل",
  "آمار بازدید و پرفروش‌ها",
  "پشتیبانی فارسی در واتساپ، تلگرام و بله",
];

const faqs = [
  {
    q: "منو QR دیجیتال کافه چطور ساخته می‌شه؟",
    a: "کار خاصی نمی‌خواد. از منوی فعلی عکس می‌گیری و برای ما می‌فرستی. ما وارد می‌کنیم، با رنگ و لوگوی کافه‌ات هماهنگ می‌کنیم و QR آماده چاپ تحویلت می‌دیم. می‌تونی خودت هم از پنل، منو رو بسازی.",
  },
  {
    q: "ساخت منو QR دیجیتال رایگانه یا پولیه؟",
    a: "هفت روز اولش کاملاً رایگانه. بدون پرداخت، بدون کارت بانکی. همه امکانات پنل بازه. اگه پسندیدی ادامه می‌دی، اگه نه هیچی ازت کم نمی‌شه.",
  },
  {
    q: "چطور منو QR دیجیتال کافه‌ام رو آنلاین کنم؟",
    a: "عکس منو، لوگو و رنگ کافه‌ات رو برای ما می‌فرستی. ما منو رو آنلاین می‌کنیم و لینکش رو بهت می‌دیم. مشتری با اسکن QR، منو رو تو مرورگر گوشی خودش می‌بینه.",
  },
  {
    q: "منو QR دیجیتال چه فرقی با منوی کاغذی داره؟",
    a: "هر وقت قیمت عوض شد، تو ۱۰ ثانیه از گوشی تغییرش می‌دی. بدون چاپ، بدون لمینت، بدون هزینه اضافه. مشتری هم عکس و توضیح کامل رو می‌بینه. QR روی میز هم همیشه همونه؛ لازم نیست دوباره چاپ کنی.",
  },
  {
    q: "چه کسی منو QR دیجیتال رو می‌سازه و چقدر طول می‌کشه؟",
    a: "خودمون. فقط عکس منو، لوگو و رنگ کافه‌ات رو بفرست. معمولاً ظرف ۱ تا ۲ روز کاری آماده‌ست و QR چاپی رو هم تحویل می‌گیری.",
  },
  {
    q: "مشتری برای دیدن منو QR دیجیتال باید اپ نصب کنه؟",
    a: "نه. دوربین گوشی رو باز می‌کنه، QR رو اسکن می‌کنه، منو تو مرورگر باز می‌شه. بدون اپ، بدون ثبت‌نام، بدون معطلی.",
  },
  {
    q: "تست ۷ روزه منو QR دیجیتال چیه و بعدش چی می‌شه؟",
    a: "۷ روز کامل رایگان. بدون پرداخت، بدون کارت بانکی. همه امکانات پنل بازه که تست کنی. اگه پسندیدی، ادامه می‌دی. اگه نه، هیچی ازت کم نمی‌شه.",
  },
];

const previewItems = [
  { name: "کاپوچینو", price: "۸۵,۰۰۰", cat: "نوشیدنی گرم" },
  { name: "آیس لاته", price: "۹۵,۰۰۰", cat: "نوشیدنی سرد" },
  { name: "چیزکیک", price: "۱۲۰,۰۰۰", cat: "دسر" },
  { name: "چای ماسالا", price: "۶۵,۰۰۰", cat: "دمنوش" },
];

function StatCard({
  value,
  unit,
  label,
  color,
  Icon,
}: {
  value: string;
  unit?: string;
  label: string;
  color: string;
  Icon: any;
}) {
  return (
    <div className="relative p-5 md:p-6 rounded-2xl bg-white border border-[#ECE7DF] overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
      <div
        className="absolute top-0 right-0 left-0 h-[3px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        }}
      />

      <div
        className="absolute -top-12 -left-12 w-32 h-32 rounded-full blur-3xl opacity-10 group-hover:opacity-25 transition-opacity duration-500"
        style={{ background: color }}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="font-mono text-2xl md:text-3xl font-black text-[#1A1714] tracking-tight">
            {value}
            {unit && (
              <span className="text-sm font-bold text-[#6B6258] mr-1">
                {unit}
              </span>
            )}
          </div>
          <div className="text-xs text-[#6B6258] mt-2">{label}</div>
        </div>

        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: `${color}15` }}
        >
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
      </div>
    </div>
  );
}

const templateCategories = ["کافه", "رستوران", "فست‌فود"];

const templates = [
  {
    name: "ژانت",
    slug: "zhanet",
    style: "مینیمال تیره",
    fit: "کافه‌های شیک",
    color: "#E27442",
    category: "کافه",
  },
];

const colorPalettes = [
  { name: "نارنجی", code: "#E27442", tone: "گرم و پرانرژی" },
  { name: "طلایی", code: "#D4A056", tone: "لوکس و شیک" },
  { name: "شرابی", code: "#C25450", tone: "کلاسیک و عمیق" },
  { name: "رزگلد", code: "#C77B94", tone: "ملایم و زنانه" },
  { name: "بنفش", code: "#8B7AB8", tone: "مدرن و خلاق" },
  { name: "آبی", code: "#5B8FB9", tone: "آرام و مطمئن" },
  { name: "سبز", code: "#7A9A65", tone: "طبیعی و تازه" },
  { name: "خاکستری", code: "#A8A29E", tone: "مینیمال و سرد" },
];

function ColorPaletteShowcase() {
  const [selected, setSelected] = useState(0);
  const current = colorPalettes[selected];

  return (
    <div className="mt-12 max-w-3xl mx-auto">
      <div className="relative rounded-3xl border border-[#ECE7DF] bg-white overflow-hidden p-8 md:p-10">
        <motion.div
          animate={{ background: `radial-gradient(circle at 30% 50%, ${current.code}15, transparent 70%)` }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0 pointer-events-none"
        />

        <div className="relative">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="text-xs text-[#6B6258]">پالت فعال</div>
              <div className="mt-1 text-lg font-bold text-[#1A1714]">
                {current.name}
              </div>
              <div className="text-xs text-[#6B6258] mt-0.5">
                {current.tone}
              </div>
            </div>

            <motion.div
              animate={{
                scale: [1, 1.05, 1],
                boxShadow: [
                  `0 0 0 0 ${current.code}00`,
                  `0 0 0 12px ${current.code}20`,
                  `0 0 0 0 ${current.code}00`,
                ],
              }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="w-16 h-16 rounded-2xl"
              style={{ background: current.code }}
            />
          </div>

          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {colorPalettes.map((p, i) => (
              <button
                key={p.name}
                onClick={() => setSelected(i)}
                aria-label={p.name}
                className="group relative aspect-square rounded-xl transition-transform hover:scale-110"
                style={{
                  background: p.code,
                  boxShadow:
                    i === selected
                      ? `0 0 0 3px #fff, 0 0 0 5px ${p.code}`
                      : "none",
                }}
              >
                {i === selected && (
                  <motion.span
                    layoutId="palette-check"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Check className="w-5 h-5 text-white drop-shadow-lg" />
                  </motion.span>
                )}
              </button>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-[#6B6258] leading-relaxed">
            رنگ منوی دیجیتال کافه شما، هماهنگ با هویت برندتان انتخاب می‌شود.
          </p>
        </div>
      </div>
    </div>
  );
}

function TemplateCarousel() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);
  const [activeCategory, setActiveCategory] = useState("کافه");

  const filteredTemplates = templates.filter(
    (t) => t.category === activeCategory
  );

  const goTo = (index: number) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const next = () => {
    setDirection(1);
    setCurrent((c) => (c + 1) % filteredTemplates.length);
  };

  const prev = () => {
    setDirection(-1);
    setCurrent((c) => (c - 1 + filteredTemplates.length) % filteredTemplates.length);
  };

  useEffect(() => {
    setCurrent(0);
  }, [activeCategory]);

  const tpl = filteredTemplates[current] || filteredTemplates[0];

  return (
    <div className="mt-16 max-w-4xl mx-auto">
      <div className="flex justify-center gap-2 mb-10">
        {templateCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2.5 rounded-full text-sm font-bold transition ${
              activeCategory === cat
                ? "bg-[#1A1714] text-white"
                : "bg-white border border-[#ECE7DF] text-[#6B6258] hover:border-[#10B981]/30"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {!tpl ? (
        <div className="text-center py-16">
          <p className="text-[#6B6258] text-lg">
            به‌زودی قالب‌های {activeCategory} اضافه می‌شود.
          </p>
        </div>
      ) : (
      <>
      <div className="relative grid md:grid-cols-2 gap-10 items-center">
        <div className="flex justify-center order-2 md:order-1">
          <div className="relative w-full max-w-[340px] h-[420px] rounded-3xl border-2 border-[#ECE7DF] bg-white overflow-hidden shadow-xl mx-auto">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 40 : -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -40 : 40 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <iframe
                  src={`https://menu.qr-menus.ir/${tpl.slug}`}
                  className="w-full h-full border-0 block"
                  style={{ scrollbarWidth: "none" }}
                  title={tpl.name}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="order-1 md:order-2">
          <span className="text-xs font-bold text-[#10B981] tracking-wider uppercase">
            قالب شماره {current + 1} از {filteredTemplates.length}
          </span>

          <h3 className="mt-4 text-3xl md:text-4xl font-black text-[#1A1714]">
            {tpl.name}
          </h3>

          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `${tpl.color}15` }}
              >
                <Palette className="w-5 h-5" style={{ color: tpl.color }} />
              </div>
              <div>
                <div className="text-xs text-[#6B6258]">سبک طراحی</div>
                <div className="text-sm font-bold text-[#1A1714] mt-1">
                  {tpl.style}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `${tpl.color}15` }}
              >
                <Users className="w-5 h-5" style={{ color: tpl.color }} />
              </div>
              <div>
                <div className="text-xs text-[#6B6258]">مناسب برای</div>
                <div className="text-sm font-bold text-[#1A1714] mt-1">
                  {tpl.fit}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <button
              onClick={prev}
              className="w-11 h-11 rounded-full border border-[#ECE7DF] bg-white hover:bg-[#FAF8F5] transition flex items-center justify-center"
              aria-label="قبلی"
            >
              <ArrowLeft className="w-4 h-4 text-[#1A1714] rotate-180" />
            </button>
            <button
              onClick={next}
              className="w-11 h-11 rounded-full border border-[#ECE7DF] bg-white hover:bg-[#FAF8F5] transition flex items-center justify-center"
              aria-label="بعدی"
            >
              <ArrowLeft className="w-4 h-4 text-[#1A1714]" />
            </button>

            <Link
              href={`https://menu.qr-menus.ir/${tpl.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 rounded-full bg-[#10B981] text-white text-sm font-bold hover:bg-[#0EA371] transition"
            >
              مشاهده زنده
              <ArrowLeft className="w-4 h-4 rotate-180" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-10 flex justify-center gap-2">
        {filteredTemplates.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`قالب ${i + 1}`}
            className="transition-all duration-300"
          >
            <span
              className={`block rounded-full transition-all duration-300 ${
                i === current
                  ? "w-8 h-2 bg-[#10B981]"
                  : "w-2 h-2 bg-[#ECE7DF] hover:bg-[#D1CBC1]"
              }`}
            />
          </button>
        ))}
      </div>
      </>
      )}
    </div>
  );
}

function ContactForm() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [phoneFocus, setPhoneFocus] = useState(false);
  const [nameFocus, setNameFocus] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return;
    setStatus("loading");

    try {
      const res = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, name }),
      });
      if (!res.ok) throw new Error();
      setStatus("success");
      setPhone("");
      setName("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative p-8 md:p-10 rounded-3xl bg-[#151210] border border-[#10B981]/30 text-center overflow-hidden"
      >
        <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-[#10B981] opacity-10 blur-3xl" />

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="relative w-16 h-16 mx-auto rounded-full bg-[#10B981]/15 flex items-center justify-center"
        >
          <motion.div
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-[#10B981]/20"
          />
          <Check className="relative w-8 h-8 text-[#10B981]" />
        </motion.div>

        <h4 className="relative mt-6 text-xl font-bold text-[#F5F1EC]">
          دریافت شد
        </h4>
        <p className="relative mt-3 text-sm text-[#A39A8E] leading-relaxed">
          تیم ما در کوتاه‌ترین زمان باهات تماس می‌گیره.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      onSubmit={handleSubmit}
      className="relative p-6 md:p-8 rounded-3xl bg-[#151210]/80 backdrop-blur border border-white/[0.08] shadow-[0_20px_60px_-20px_rgba(16,185,129,0.15)]"
    >
      <div className="space-y-5">
        <div className="relative">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onFocus={() => setPhoneFocus(true)}
            onBlur={() => setPhoneFocus(false)}
            required
            dir="ltr"
            className="peer w-full px-4 pt-6 pb-2 rounded-xl bg-[#0A0908] border border-white/[0.08] text-[#F5F1EC] text-sm focus:outline-none focus:border-[#10B981]/50 transition"
          />
          <label
            className={`absolute right-4 pointer-events-none transition-all duration-200 ${
              phoneFocus || phone
                ? "top-2 text-[10px] text-[#10B981]"
                : "top-1/2 -translate-y-1/2 text-sm text-[#7A7268]"
            }`}
          >
            شماره موبایل
          </label>
        </div>

        <div className="relative">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={() => setNameFocus(true)}
            onBlur={() => setNameFocus(false)}
            className="peer w-full px-4 pt-6 pb-2 rounded-xl bg-[#0A0908] border border-white/[0.08] text-[#F5F1EC] text-sm focus:outline-none focus:border-[#10B981]/50 transition"
          />
          <label
            className={`absolute right-4 pointer-events-none transition-all duration-200 ${
              nameFocus || name
                ? "top-2 text-[10px] text-[#10B981]"
                : "top-1/2 -translate-y-1/2 text-sm text-[#7A7268]"
            }`}
          >
            نام کافه <span className="text-[#7A7268]">(اختیاری)</span>
          </label>
        </div>
      </div>

      <motion.button
        type="submit"
        disabled={status === "loading" || !phone.trim()}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        animate={
          status === "idle" && phone.trim()
            ? {
                boxShadow: [
                  "0 0 0 0 rgba(16,185,129,0.4)",
                  "0 0 0 12px rgba(16,185,129,0)",
                  "0 0 0 0 rgba(16,185,129,0)",
                ],
              }
            : {}
        }
        transition={{
          boxShadow: { duration: 2, repeat: Infinity },
        }}
        className="mt-7 w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#10B981] text-white font-bold text-sm hover:bg-[#0EA371] disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {status === "loading" ? "در حال ارسال..." : "تماس بگیرید"}
        {status !== "loading" && <ArrowLeft className="w-4 h-4" />}
      </motion.button>

      {status === "error" && (
        <p className="mt-3 text-xs text-[#E5584F] text-center">
          خطایی رخ داد. لطفاً دوباره تلاش کن.
        </p>
      )}

      <p className="mt-5 text-[10px] text-[#7A7268] text-center leading-relaxed">
        شماره‌ات فقط برای هماهنگی راه‌اندازی استفاده می‌شه.
      </p>
    </motion.form>
  );
}

export default function HomePage() {
  return (
    <div dir="rtl">
      <section className="bg-[#0A0908] text-[#F5F1EC] pt-20 pb-24 md:pt-28 md:pb-32">
        <div className="container grid md:grid-cols-2 gap-16 items-center">
          <div>
            <h1 className="mt-4 text-4xl md:text-6xl font-black leading-tight tracking-tight">
              <span className="block">منو QR دیجیتال</span>
              <span className="block mt-3 md:mt-4 text-[#10B981]">
                برای کافه شما
              </span>
            </h1>

            <p className="mt-8 text-lg md:text-xl text-[#A39A8E] leading-loose max-w-xl">
              ساخت منو توسط تیم ما، بدون دانش فنی.
              <br />
              قیمت، آیتم و دسته‌بندی را هر زمان از پنل تلفن همراه تغییر دهید.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#10B981] text-white font-bold text-base shadow-lg shadow-[#10B981]/30 hover:bg-[#0EA371] transition"
              >
                شروع ۷ روز رایگان
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <Link
                href="/cafe"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-white/15 text-[#F5F1EC] font-medium hover:bg-white/5 transition"
              >
                مشاهده نمونه منوها
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#7A7268]">
              {trustBadges.map((badge, i) => (
                <motion.span
                  key={badge}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.4,
                    delay: 0.3 + i * 0.15,
                    ease: "easeOut",
                  }}
                  className="flex items-center gap-1.5"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <motion.path
                      d="M5 12l5 5L20 7"
                      stroke="#10B981"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.5,
                        delay: 0.5 + i * 0.15,
                        ease: "easeOut",
                      }}
                    />
                  </svg>
                  {badge}
                </motion.span>
              ))}
            </div>
          </div>

          <div className="flex justify-center md:justify-end">
            <img
              src="/images/hero-qrmenu.png"
              alt="منوی دیجیتال QRMenu روی میز کافه"
              className="w-full rounded-3xl shadow-2xl"
            />
          </div>
        </div>
      </section>

      <section className="bg-[#FAF8F5] py-12 border-b border-[#ECE7DF]">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {heroStats.map((stat) => (
              <StatCard
                key={stat.label}
                value={stat.value as string}
                unit={stat.unit}
                label={stat.label}
                color={stat.color}
                Icon={stat.Icon}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold text-[#10B981] tracking-wider uppercase">
              امکانات
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-black text-[#1A1714] leading-tight">
              همه چیز، برای یک منوی حرفه‌ای
            </h2>
            <p className="mt-4 text-[#6B6258] leading-relaxed">
              تمام ابزارهایی که برای ارائه منوی دیجیتال حرفه‌ای، جذب مشتری و
              افزایش فروش نیاز دارید.
            </p>
          </div>

          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl border border-[#ECE7DF] bg-white hover:border-[#10B981]/30 hover:shadow-sm transition"
              >
                <div className="w-11 h-11 rounded-xl bg-[#10B981]/8 flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-[#10B981]" />
                </div>
                <h3 className="mt-5 text-base font-bold text-[#1A1714]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-[#6B6258] leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>


      <section className="py-24 bg-[#FAF8F5]">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold text-[#10B981] tracking-wider uppercase">
              قالب‌های آماده
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-black text-[#1A1714] leading-tight">
              قالب‌های حرفه‌ای، آماده استفاده
            </h2>
            <p className="mt-4 text-[#6B6258] leading-relaxed">
              هر کافه سبک خودش را دارد. قالب را انتخاب کنید، محتوای شما جایگزین می‌شود.
            </p>
          </div>

          <TemplateCarousel />
          <ColorPaletteShowcase />
        </div>
      </section>

      <section className="py-24 bg-[#0A0908] text-[#F5F1EC]">
        <div className="container grid md:grid-cols-2 gap-16 items-center">
          <div className="flex justify-center md:order-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative"
              >
                <div className="absolute inset-0 -z-10 blur-3xl opacity-40 bg-[#10B981] rounded-full scale-90" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/panel-mockup.png"
                  alt="پنل مدیریت QRMenu روی گوشی"
                  className="w-[280px] md:w-[340px] h-auto"
                />
              </motion.div>
            </motion.div>
          </div>

          <div className="md:order-1">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#10B981]/10 text-[#10B981] text-xs font-bold border border-[#10B981]/20">
              <Smartphone className="w-3.5 h-3.5" />
              پنل مدیریت موبایل
            </span>

            <h2 className="mt-6 text-3xl md:text-4xl font-black leading-tight">
              پنل مدیریت،
              <br />
              <span className="text-[#10B981]">در گوشی شما</span>
            </h2>

            <p className="mt-6 text-[#A39A8E] leading-relaxed">
              بدون نیاز به کامپیوتر یا لپ‌تاپ. مدیریت منو، قیمت‌ها و موجودی از
              روی گوشی شما. هر جا که باشید، هر زمان که بخواهید.
            </p>

            <div className="mt-10 space-y-5">
              {mobileFeatures.map((feature) => (
                <div key={feature.title} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#10B981]/10 flex items-center justify-center shrink-0">
                    <feature.icon className="w-5 h-5 text-[#10B981]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">{feature.title}</h3>
                    <p className="mt-1 text-xs text-[#A39A8E] leading-relaxed">
                      {feature.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      <section className="py-24 bg-[#FAF8F5]">
        <div className="container max-w-3xl">
          <div className="text-center">
            <span className="text-xs font-bold text-[#10B981] tracking-wider uppercase">
              تعرفه
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-black text-[#1A1714] leading-tight">
              یک پلن، همه چیز نامحدود
            </h2>
            <p className="mt-4 text-[#6B6258]">
              ۷ روز رایگان. پس از آن، در صورت تمایل ادامه دهید.
            </p>
          </div>

          <div className="mt-12 p-8 md:p-10 rounded-3xl bg-white border-2 border-[#10B981] shadow-[0_20px_60px_-20px_rgba(16,185,129,0.3)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black text-[#1A1714]">
                  پلن کافه
                </h3>
                <p className="mt-1 text-sm text-[#6B6258]">
                  مناسب کافه‌ها و رستوران‌های تک‌شعبه
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#10B981] text-white text-xs font-bold whitespace-nowrap">
                پیشنهاد ما
              </span>
            </div>

            <div className="mt-8 pb-8 border-b border-[#ECE7DF]">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-[#1A1714] tracking-tight">
                  ۸۴۹,۰۰۰
                </span>
                <span className="text-base text-[#6B6258]">تومان / ماه</span>
              </div>
              <p className="mt-3 text-xs text-[#6B6258]">
                شامل مالیات بر ارزش افزوده · پرداخت ماهانه
              </p>
            </div>

            <ul className="mt-8 grid sm:grid-cols-2 gap-x-6 gap-y-3">
              {planFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm">
                  <Check className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span className="text-[#1A1714] leading-snug">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href="/register"
              className="mt-10 w-full inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#10B981] text-white font-bold hover:bg-[#0EA371] transition"
            >
              شروع ۷ روز رایگان
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <p className="mt-4 text-center text-xs text-[#6B6258]">
              ۷ روز تست کامل · بدون پرداخت · دسترسی به همه امکانات بدون محدودیت
            </p>
          </div>
        </div>
      </section>

      <section className="py-24 bg-white">
        <div className="container max-w-3xl">
          <div className="text-center">
            <span className="text-xs font-bold text-[#10B981] tracking-wider uppercase">
              سوالات متداول
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-black text-[#1A1714] leading-tight">
              سوالات پرتکرار
            </h2>
          </div>

          <div className="mt-12 space-y-3">
            {faqs.map((item, index) => (
              <details
                key={index}
                className="group p-6 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] cursor-pointer hover:border-[#10B981]/30 transition"
              >
                <summary className="font-bold text-[#1A1714] list-none flex items-center justify-between gap-4">
                  <span className="text-sm md:text-base">{item.q}</span>
                  <span className="text-[#10B981] text-2xl leading-none group-open:rotate-45 transition-transform shrink-0">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-sm text-[#6B6258] leading-relaxed pr-2">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-24 bg-[#0A0908] text-[#F5F1EC] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-[#10B981] opacity-[0.07] blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] rounded-full bg-[#10B981] opacity-[0.05] blur-3xl" />
        </div>

        <div className="relative container max-w-5xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#10B981]/10 text-[#10B981] text-xs font-bold border border-[#10B981]/20">
                <Zap className="w-3.5 h-3.5" />
                پاسخ زیر ۳۰ دقیقه
              </span>

              <h2 className="mt-6 text-3xl md:text-5xl font-black leading-tight">
                منوی کافه‌ات رو
                <br />
                <span className="text-[#10B981]">آنلاین کنیم؟</span>
              </h2>

              <p className="mt-6 text-[#A39A8E] leading-relaxed max-w-lg">
                شماره‌ات رو بذار. تیم ما در سریع‌ترین زمان باهات تماس
                می‌گیره و همه چیز رو راه‌اندازی می‌کنه.
              </p>

              <ul className="mt-8 space-y-4">
                {[
                  "۷ روز تست کامل رایگان",
                  "لغو در هر زمان، بدون سوال",
                  "دسترسی به همه امکانات بدون محدودیت",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 text-sm text-[#F5F1EC]"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#10B981]/15 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
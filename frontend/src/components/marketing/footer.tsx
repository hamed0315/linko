import Link from "next/link";
import {
  Camera,
  Send,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";

const productLinks = [
  { href: "/pricing", label: "قیمت‌ها" },
  { href: "/cafe", label: "کافه و رستوران" },
  { href: "/blog", label: "وبلاگ" },
];

const companyLinks = [
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس" },
  { href: "/changelog", label: "به‌روزرسانی‌ها" },
];

const legalLinks = [
  { href: "/terms", label: "شرایط استفاده" },
  { href: "/privacy", label: "حریم خصوصی" },
];

const socialLinks = [
  {
    href: "https://instagram.com/qrmenus",
    label: "اینستاگرام",
    Icon: Camera,
  },
  {
    href: "https://t.me/qrmenus",
    label: "تلگرام",
    Icon: Send,
  },
];

export function Footer() {
  return (
    <footer className="relative bg-[#0A0908] text-[#F5F1EC] border-t border-white/[0.06] overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-[#10B981] opacity-[0.04] blur-3xl" />
      </div>

      <div className="relative container py-16">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10 md:gap-8">
          <div className="col-span-2 md:col-span-5">
            <Logo />

            <p className="mt-5 text-sm text-[#A39A8E] leading-relaxed max-w-xs">
              منوی QR دیجیتال برای کافه، رستوران و فست‌فود.
              راه‌اندازی توسط تیم ما، در کمتر از یک روز.
            </p>

            <div className="mt-7 flex items-center gap-2">
              {socialLinks.map(({ href, label, Icon }) => (
                <Link
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 rounded-xl border border-white/[0.08] bg-white/[0.02] hover:bg-[#10B981]/10 hover:border-[#10B981]/30 transition flex items-center justify-center text-[#A39A8E] hover:text-[#10B981]"
                >
                  <Icon className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-bold text-[#F5F1EC] tracking-wider mb-5">
              محصول
            </h3>
            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-[#A39A8E] hover:text-[#10B981] transition"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-bold text-[#F5F1EC] tracking-wider mb-5">
              شرکت
            </h3>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-[#A39A8E] hover:text-[#10B981] transition"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold text-[#F5F1EC] tracking-wider mb-5">
              تماس
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-[#A39A8E]">
                <Phone className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                <span dir="ltr">۰۹۰۵۶۲۰۸۲۰۲</span>
              </li>

              <li className="flex items-center gap-2 text-sm text-[#A39A8E]">
                <MapPin className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                <span>کرج، ایران</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/[0.06] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs text-[#7A7268] hover:text-[#F5F1EC] transition"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <p className="text-xs text-[#7A7268]">
            © ۱۴۰۴ QRMENU — تمام حقوق محفوظ است.
          </p>
        </div>
      </div>
    </footer>
  );
}

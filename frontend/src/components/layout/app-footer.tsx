
"use client";

import Link from "next/link";
import { Send, MessageCircle, Phone, Mail, Globe } from "lucide-react";

const InstagramIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

export function AppFooter() {
  const year = new Date().getFullYear();

  const socials = [
    { href: "https://instagram.com/qrmenus", label: "اینستاگرام", icon: InstagramIcon },
    { href: "https://t.me/qrmenus", label: "تلگرام", icon: Send },
    { href: "https://wa.me/989121234567", label: "واتساپ", icon: MessageCircle },
  ];

  return (
    <footer
      className="mt-12 pt-8 pb-4"
      style={{ borderTop: "1px solid var(--border)" }}
      dir="rtl"
    >
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="text-xl font-black tracking-tight">QRMENU</div>
          <p className="text-[12px] leading-6 max-w-md" style={{ color: "var(--fg-3)" }}>
            منوی دیجیتال کافه‌ها، رستوران‌ها و فست‌فودهای ایران
          </p>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            {socials.map((s) => {
              const Icon = s.icon;
              return (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors hover:bg-white/5"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    color: "var(--fg-2)",
                  }}
                >
                  <Icon size={16} />
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-[12px] flex-wrap justify-center"
            style={{ color: "var(--fg-3)" }}>
            <a href="tel:+989121234567" className="hover:text-white transition-colors inline-flex items-center gap-1.5">
              <Phone size={12} />
              <span dir="ltr">۰۹۱۲ ۱۲۳ ۴۵۶۷</span>
            </a>
            <span>·</span>
            <a href="mailto:hi@qr-menus.ir" className="hover:text-white transition-colors inline-flex items-center gap-1.5">
              <Mail size={12} />
              <span dir="ltr">hi@qr-menus.ir</span>
            </a>
          </div>

          <div className="flex items-center gap-3 text-[11px] flex-wrap justify-center"
            style={{ color: "var(--fg-3)" }}>
            <Link href="/help" className="hover:text-white transition-colors">راهنما</Link>
            <span>·</span>
            <Link href="/terms" className="hover:text-white transition-colors">قوانین</Link>
            <span>·</span>
            <Link href="/privacy" className="hover:text-white transition-colors">حریم خصوصی</Link>
            <span>·</span>
            <Link href="/contact" className="hover:text-white transition-colors">تماس</Link>
          </div>

          <div className="text-[10.5px]" style={{ color: "var(--fg-3)" }}>
            © {year} — QRMenu · همه حقوق محفوظ
          </div>
        </div>
      </div>
    </footer>
  );
}

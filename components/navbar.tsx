import Link from "next/link";
import { ArrowUpLeft, Menu, QrCode } from "lucide-react";
import { whatsappLink } from "@/lib/site";

const links = [
  ["مزیت‌ها", "/#benefits"],
  ["قالب‌ها", "/#templates"],
  ["نمونه‌کار", "/#work"],
  ["تعرفه", "/pricing/"],
  ["سوالات", "/#faq"],
];

export function Navbar() {
  return (
    <header className="site-header">
      <div className="container nav-inner">
        <Link href="/" className="brand" aria-label="QRMenu صفحه اصلی">
          <span className="brand-mark"><QrCode size={22} strokeWidth={2.2} /></span>
          <span className="brand-copy"><strong>QRMENU</strong><small>منوی دیجیتال، به سبک شما</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="ناوبری اصلی">
          {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <a className="nav-cta" href={whatsappLink("سلام، برای راه‌اندازی منوی دیجیتال QRMenu راهنمایی می‌خواستم.")} target="_blank" rel="noreferrer">
          مشاوره در واتساپ <ArrowUpLeft size={16} />
        </a>
        <details className="mobile-menu">
          <summary aria-label="باز کردن منو"><Menu size={23} /></summary>
          <div className="mobile-menu-panel">
            {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
            <a href={whatsappLink("سلام، برای منوی دیجیتال QRMenu راهنمایی می‌خواستم.")} target="_blank" rel="noreferrer">مشاوره در واتساپ</a>
          </div>
        </details>
      </div>
    </header>
  );
}

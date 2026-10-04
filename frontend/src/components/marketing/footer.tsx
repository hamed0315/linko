
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

const sections = [
  {
    title: "محصول",
    links: [
      { href: "/cafe", label: "کافه و رستوران" },
      { href: "/pricing", label: "قیمت‌ها" },
      { href: "/changelog", label: "به‌روزرسانی‌ها" },
    ],
  },
  {
    title: "شرکت",
    links: [
      { href: "/about", label: "درباره ما" },
      { href: "/contact", label: "تماس" },
      { href: "/blog", label: "وبلاگ" },
    ],
  },
  {
    title: "پشتیبانی",
    links: [
      { href: "/help", label: "راهنما" },
      { href: "/docs", label: "مستندات" },
      { href: "/status", label: "وضعیت سرویس" },
    ],
  },
  {
    title: "قانونی",
    links: [
      { href: "/terms", label: "شرایط استفاده" },
      { href: "/privacy", label: "حریم خصوصی" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border mt-20">
      <div className="container py-12">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
          <div className="col-span-2">
            <Logo />
            <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
              پلتفرم هوشمند کسب‌وکارهای خدماتی.
              <br />
              اول از کافه‌ها شروع کردیم.
            </p>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold text-sm mb-3">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © ۱۴۰۴ Linko. تمام حقوق محفوظ است.
          </p>
          <p className="text-xs text-muted-foreground">
            ساخته شده با ❤️ در ایران
          </p>
        </div>
      </div>
    </footer>
  );
}

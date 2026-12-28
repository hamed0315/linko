
import { BadgeCheck, Globe2, Sparkles, Zap } from "lucide-react";

const items = [
  { icon: BadgeCheck, title: "۰ تومان هزینه اشتراک", desc: "بدون اجاره ماهانه و سالانه هاست و سرور" },
  { icon: Sparkles, title: "پرداخت یک‌باره طراحی", desc: "منوی دیجیتال برای همیشه مال شماست" },
  { icon: Globe2, title: "دامنه اختصاصی برند", desc: "به نام کافه یا رستوران خودتان" },
  { icon: Zap, title: "تغییر آنی قیمت", desc: "با پنل اختصاصی و بدون واسطه" },
];

export function TrustStrip() {
  return (
    <section className="trust-strip" aria-label="مزیت‌های کلیدی منوی دیجیتال QRMenu">
      <div className="container trust-grid">
        {items.map(({ icon: Icon, title, desc }) => (
          <div className="trust-item" key={title} data-reveal>
            <span className="trust-icon"><Icon size={20} /></span>
            <div>
              <b>{title}</b>
              <small>{desc}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

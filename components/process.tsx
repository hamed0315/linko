
import { FileText, Palette, QrCode, Rocket } from "lucide-react";

const steps = [
  {
    n: "۰۱",
    title: "ارسال منو و هویت برند",
    desc: "آیتم‌ها، قیمت‌ها و لوگو را در واتساپ بفرستید مشاوره و برآورد پرداخت یک‌باره را همان‌جا می‌گیرید.",
    icon: FileText,
  },
  {
    n: "۰۲",
    title: "طراحی اختصاصی منوی دیجیتال",
    desc: "قالب منو QR بر اساس رنگ و برند شما طراحی می‌شود و پنل تغییر آنی قیمت آماده می‌گردد.",
    icon: Palette,
  },
  {
    n: "۰۳",
    title: "تحویل QR میزها و دامنه اختصاصی",
    desc: "QR اختصاصی هر میز آماده چاپ تحویل می‌شود و منوی دیجیتال روی دامنه برند شما منتشر می‌گردد.",
    icon: QrCode,
  },
  {
    n: "۰۴",
    title: "آنلاین برای همیشه (۰ تومان ماهانه)",
    desc: "از این به بعد بدون هزینه اشتراک ماهانه هاست و سرور، منو فعال می‌ماند و قیمت‌ها را در لحظه به‌روز می‌کنید.",
    icon: Rocket,
  },
];

export function Process() {
  return (
    <section className="section process-section" id="process">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker">مراحل راه‌اندازی منوی دیجیتال</span>
          <h2>
            از سفارش تا QR روی میز<br />
            <em>در ۴ قدم شفاف</em>
          </h2>
        </div>

        <div className="process-grid">
          {steps.map(({ n, title, desc, icon: Icon }) => (
            <article className="process-step" key={n} data-reveal>
              <div className="process-step-top">
                <span>{n}</span>
                <i><Icon size={18} /></i>
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

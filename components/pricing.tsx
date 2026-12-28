import Link from "next/link";
import { ArrowLeft, BadgeCheck, Check, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { whatsappLink } from "@/lib/site";

const packages = [
  {
    name: "پکیج پایه منوی دیجیتال",
    desc: "مناسب شروع سریع کافه و فست‌فود؛ یک‌بار طراحی، بدون هزینه اشتراک ماهانه.",
    features: [
      "طراحی اختصاصی منوی دیجیتال و منو QR",
      "دسته‌بندی کامل آیتم‌ها + عکس و توضیح",
      "QR اختصاصی هر میز (آماده چاپ)",
      "میزبانی سریع و پایدار",
      "۰ تومان هزینه اشتراک ماهانه/سالانه",
    ],
    featured: false,
  },
  {
    name: "پکیج حرفه‌ای + پنل تغییر آنی قیمت",
    desc: "محبوب‌ترین انتخاب با دامنه اختصاصی برند و پنل اختصاصی تغییر آنی قیمت و آیتم‌ها.",
    features: [
      "همه موارد پکیج پایه",
      "پنل اختصاصی تغییر آنی قیمت و موجودی",
      "دامنه اختصاصی به نام برند شما (مثل cafe-name.ir)",
      "طراحی قالب لوکس هماهنگ با لوگو و رنگ برند",
      "پشتیبانی و راه‌اندازی کامل QR میزها",
      "۰ تومان هزینه اشتراک ماهانه/سالانه",
    ],
    featured: true,
  },
  {
    name: "پکیج برند + چند شعبه",
    desc: "مناسب مجموعه‌های چندشعبه‌ای؛ دامنه‌ها و منوهای اختصاصی برای هر شعبه.",
    features: [
      "همه موارد پکیج حرفه‌ای",
      "چند منوی اختصاصی برای شعب مختلف",
      "ساختاردهی صفحات و بهینه‌سازی سئو منوی آنلاین",
      "پنل متمرکز تغییر آنی قیمت‌ها",
      "تحویل QR اختصاصی برای تمام میزها",
    ],
    featured: false,
  },
];

export function Pricing({ showDetailsLink = true, compact = false }: { showDetailsLink?: boolean; compact?: boolean }) {
  if (compact) {
    return (
      <section className="section pricing-section" id="pricing">
        <div className="container">
          <div className="compact-price-box" data-reveal>
            <div>
              <span className="section-kicker"><Sparkles size={15} /> تعرفه شفاف و پرداخت یک‌باره</span>
              <h2 style={{ margin: "10px 0 8px", fontSize: "clamp(28px,3.4vw,42px)" }}>
                یک‌بار هزینه طراحی، <em>بدون هزینه اشتراک ماهانه</em>
              </h2>
              <p style={{ margin: "0 auto", maxWidth: 640, color: "var(--muted)", fontSize: 13 }}>
                برخلاف پلتفرم‌های اشتراکی که سالانه چند میلیون تومان می‌گیرند، منوی QRMenu را یک‌بار سفارش می‌دهید
                و مالک دائمی آن روی دامنه برند خودتان هستید.
              </p>
            </div>

            <div className="compact-price-chips">
              <span className="compact-chip">پکیج پایه کافه و فست‌فود</span>
              <span className="compact-chip">پکیج حرفه‌ای + دامنه اختصاصی</span>
              <span className="compact-chip">پکیج برند چندشعبه</span>
              <span className="compact-chip">۰ تومان اشتراک ماهانه/سالانه</span>
            </div>

            <div className="compact-actions">
              <Link className="button button-primary" href="/pricing/">
                مشاهده تعرفه کامل و مقایسه هزینه‌ها <ArrowLeft size={16} />
              </Link>
              <a
                className="button button-outline"
                href={whatsappLink("سلام، برای انتخاب پکیج منوی دیجیتال QRMenu راهنمایی می‌خواهم.")}
                target="_blank"
                rel="noreferrer"
              >
                دریافت برآورد قیمت <MessageCircle size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section pricing-section" id="pricing">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker">تعرفه شفاف و پرداخت یک‌باره</span>
          <h2>
            یک‌بار هزینه طراحی
            <br />
            <em>بدون هزینه اشتراک ماهانه و سالانه</em>
          </h2>
          <p>
            برخلاف پلتفرم‌های اشتراکی که سالانه چند میلیون تومان از شما می‌گیرند،
            منوی دیجیتال QRMenu را یک‌بار سفارش می‌دهید و برای همیشه مال شماست.
          </p>
        </div>

        <div className="pricing-grid">
          {packages.map((p) => (
            <article className={p.featured ? "price-card featured" : "price-card"} key={p.name} data-reveal>
              {p.featured && <span className="popular-label">پیشنهاد محبوب</span>}
              <div className="price-card-head">
                <span>{p.name}</span>
                <span className="price-spark">{p.featured ? <Sparkles size={20} /> : <BadgeCheck size={20} />}</span>
              </div>
              <p>{p.desc}</p>
              <div className="price-amount">پرداخت یک‌باره · ۰ تومان اشتراک ماهانه</div>
              <div className="price-divider" />
              <ul>
                {p.features.map((f) => (
                  <li key={f}><Check size={15} /> {f}</li>
                ))}
              </ul>
              <a
                className={p.featured ? "button button-primary" : "button button-outline"}
                href={whatsappLink(`سلام، برای ${p.name} در QRMenu برآورد قیمت و مشاوره می‌خواهم.`)}
                target="_blank"
                rel="noreferrer"
              >
                دریافت برآورد قیمت یک‌باره <ArrowLeft size={16} />
              </a>
            </article>
          ))}
        </div>

        <div className="pricing-note" data-reveal>
          <ShieldCheck size={18} />
          <span>
            هزینه سالانه پلتفرم‌های اشتراکی معمولاً ۲ تا ۷ میلیون تومان است؛ در QRMenu
            فقط یک‌بار هزینه طراحی می‌پردازید و خبری از هزینه ماهانه هاست و سرور نیست.
          </span>
          <a
            href={whatsappLink("سلام، برای انتخاب پکیج منوی دیجیتال QRMenu راهنمایی می‌خواهم.")}
            target="_blank"
            rel="noreferrer"
          >
            گفت‌وگو با ما <MessageCircle size={15} />
          </a>
        </div>

        {showDetailsLink && (
          <div style={{ textAlign: "center", marginTop: 24 }}>
            <Link className="button button-outline" href="/pricing/">
              مشاهده صفحه کامل تعرفه و مقایسه هزینه‌ها <ArrowLeft size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

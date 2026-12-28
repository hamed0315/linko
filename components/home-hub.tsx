import Link from "next/link";
import { ArrowLeft, Check, Coffee, Flame, QrCode, RefreshCw, ScanLine, ShieldCheck, Smartphone, Sparkles, UtensilsCrossed, X } from "lucide-react";
import { whatsappLink } from "@/lib/site";

const industries = [
  {
    title: "منوی QR کافه",
    desc: "نمایش جذاب قهوه، چای، شیک و دسر؛ تغییر آنی قیمت نوشیدنی‌ها بدون چاپ مجدد.",
    href: "/qr-menu-cafe/",
    icon: <Coffee size={20} />,
    badge: "کافه و کافی‌شاپ",
  },
  {
    title: "منوی QR رستوران",
    desc: "پیش‌غذا، غذای اصلی و نوشیدنی با تصویر و توضیح؛ مناسب رستوران‌های تک‌شعبه و چندشعبه.",
    href: "/qr-menu-restaurant/",
    icon: <UtensilsCrossed size={20} />,
    badge: "رستوران",
  },
  {
    title: "منوی QR فست‌فود",
    desc: "برگر، پیتزا، ساندویچ و کمبوها با QR میز و پیشخوان؛ انتخاب سریع‌تر و شلوغی کمتر.",
    href: "/qr-menu-fastfood/",
    icon: <Flame size={20} />,
    badge: "فست‌فود و پیتزا",
  },
];

const differentiators = [
  {
    title: "پرداخت یک‌باره، ۰ تومان اشتراک ماهانه",
    desc: "یک‌بار هزینه طراحی می‌کنید و دیگر قبض ماهانه یا سالانه هاست و پلتفرم نمی‌پردازید.",
  },
  {
    title: "دامنه اختصاصی به نام برند شما",
    desc: "منوی شما روی دامنه خودتان (مثل cafe-name.ir) منتشر می‌شود، نه زیردامنه اجاره‌ای رقبا.",
  },
  {
    title: "پنل تغییر آنی قیمت و موجودی",
    desc: "قیمت‌ها و آیتم‌ها را در لحظه خودتان به‌روزرسانی می‌کنید؛ بدون تماس با پشتیبانی و بدون چاپ مجدد.",
  },
];

const compareRows = [
  { label: "مدل پرداخت", us: "یک‌بار هزینه طراحی", them: "اشتراک ماهانه یا سالانه" },
  { label: "هزینه سالانه", us: "۰ تومان پس از تحویل", them: "معمولاً ۲ تا ۷ میلیون تومان" },
  { label: "مالکیت دامنه و منو", us: "دامنه اختصاصی برند شما", them: "زیردامنه پلتفرم" },
];

const steps = [
  { title: "اسکن QR روی میز", desc: "مشتری با دوربین گوشی QR اختصاصی میز را اسکن می‌کند؛ بدون نصب اپلیکیشن." },
  { title: "مشاهده منوی دیجیتال", desc: "منو با عکس، توضیح و دسته‌بندی کامل روی موبایل باز می‌شود." },
  { title: "تغییر آنی قیمت توسط شما", desc: "از پنل اختصاصی، قیمت‌ها و آیتم‌ها را در لحظه به‌روزرسانی می‌کنید." },
];

const homeFaqs = [
  {
    q: "واقعاً هزینه اشتراک ماهانه یا سالانه ندارد؟",
    a: "خیر؛ در QRMenu هزینه طراحی یک‌باره است و پس از تحویل، هزینه ماهانه هاست و سرور یا تمدید اشتراک ندارید.",
  },
  {
    q: "دامنه منو به نام خودمان است یا زیردامنه پلتفرم؟",
    a: "دامنه اختصاصی به نام برند خودتان (مثل cafe-name.ir) ثبت و منو روی همان منتشر می‌شود.",
  },
  {
    q: "برای تغییر قیمت‌ها باید هزینه جداگانه بدهیم؟",
    a: "در پکیج‌های حرفه‌ای و برند، پنل تغییر آنی قیمت دارید و خودتان در لحظه قیمت‌ها را به‌روزرسانی می‌کنید.",
  },
];

export function IndustryGateway() {
  return (
    <section className="section" id="industries">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker"><Sparkles size={15} /> راهکار مخصوص هر صنف</span>
          <h2>
            کافه هستی، رستوران یا فست‌فود؟
            <br />
            <em>منوی اختصاصی خودت را ببین</em>
          </h2>
          <p>هر صنف نیازهای متفاوتی در دسته‌بندی، عکس و سرعت انتخاب دارد؛ صفحه مخصوص صنف خودت را باز کن.</p>
        </div>
        <div className="hub-grid">
          {industries.map((item) => (
            <Link className="hub-card" href={item.href} key={item.href} data-reveal>
              <div className="hub-card-top">
                <span className="hub-icon">{item.icon}</span>
                <span className="hero-pill">{item.badge}</span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <span className="hub-link">مشاهده صفحه اختصاصی <ArrowLeft size={15} /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GoldenDifferentiators() {
  return (
    <section className="section" id="benefits">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker"><ShieldCheck size={15} /> تمایز اصلی QRMenu</span>
          <h2>
            چرا کسب‌وکارها
            <br />
            <em>QRMenu را انتخاب می‌کنند؟</em>
          </h2>
        </div>
        <div className="diff-grid">
          {differentiators.map((item) => (
            <article className="diff-card" key={item.title} data-reveal>
              <b>{item.title}</b>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CompactCompareAndProcess() {
  return (
    <section className="section" id="compare">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker"><QrCode size={15} /> مقایسه سریع و مسیر راه‌اندازی</span>
          <h2>
            یک‌بار طراحی QRMenu
            <br />
            <em>در برابر اجاره ماهانه پلتفرم‌ها</em>
          </h2>
        </div>

        <div className="compact-compare">
          {compareRows.map((row) => (
            <div className="compare-pill highlight" key={row.label} data-reveal>
              <small>{row.label}</small>
              <b><Check size={14} style={{ display: "inline", marginLeft: 6 }} /> {row.us}</b>
              <span style={{ fontSize: 11, color: "var(--muted)" }}>
                <X size={12} style={{ display: "inline", marginLeft: 4 }} /> رقبا: {row.them}
              </span>
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center", marginBottom: 26 }}>
          <Link className="button button-outline" href="/pricing/#compare-cost">
            مشاهده جدول کامل مقایسه هزینه‌ها <ArrowLeft size={16} />
          </Link>
        </div>

        <div className="micro-steps" id="process">
          {steps.map((step, idx) => (
            <article className="micro-step" key={step.title} data-reveal>
              <span>0{idx + 1}</span>
              <b>{step.title}</b>
              <p>{step.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeFaq() {
  return (
    <section className="section faq-section" id="faq">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker"><RefreshCw size={15} /> پاسخ سریع به ۳ سؤال اصلی</span>
          <h2>
            قبل از سفارش
            <br />
            <em>این سه نکته را بدانید</em>
          </h2>
        </div>
        <div style={{ display: "grid", gap: 12, maxWidth: 820 }} data-reveal>
          {homeFaqs.map((item) => (
            <details key={item.q} className="faq-details">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
        <div style={{ marginTop: 20 }}>
          <a
            className="button button-primary"
            href={whatsappLink("سلام، سؤال بیشتری درباره منوی دیجیتال QRMenu دارم.")}
            target="_blank"
            rel="noreferrer"
          >
            سؤال دیگری دارید؟ در واتساپ بپرسید <Smartphone size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

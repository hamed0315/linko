import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MessageCircle, QrCode, Sparkles, UtensilsCrossed } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { siteConfig, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "منوی QR رستوران | منوی دیجیتال رستوران بدون اشتراک ماهانه",
  description:
    "طراحی اختصاصی منوی QR رستوران و منوی دیجیتال رستوران؛ پرداخت یک‌باره بدون هزینه اشتراک ماهانه، QR اختصاصی هر میز، دامنه به نام برند رستوران و پنل تغییر آنی قیمت غذاها.",
  alternates: { canonical: "/qr-menu-restaurant/" },
  openGraph: {
    title: "منوی QR رستوران | QRMenu",
    description:
      "منوی دیجیتال رستوران با QR اختصاصی هر میز، بدون اپلیکیشن و بدون هزینه اشتراک ماهانه.",
    url: `${siteConfig.url}/qr-menu-restaurant/`,
    siteName: "QRMenu",
    locale: "fa_IR",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "منوی QR رستوران و منوی دیجیتال رستوران" }],
  },
};

const restaurantFaqs = [
  {
    q: "منوی QR رستوران چگونه کار می‌کند؟",
    a: "برای هر میز یک QR اختصاصی چاپ می‌شود؛ مشتری با دوربین گوشی اسکن می‌کند و منوی دیجیتال رستوران شامل پیش‌غذا، غذای اصلی، نوشیدنی و دسر بدون نصب اپلیکیشن باز می‌شود.",
  },
  {
    q: "آیا قیمت غذاها و پیش‌غذاها را خودمان می‌توانیم تغییر دهیم؟",
    a: "بله؛ در پکیج‌های حرفه‌ای و برند پنل اختصاصی تغییر آنی قیمت دارید و قیمت غذاها، موجودی و آیتم‌های جدید را در لحظه به‌روزرسانی می‌کنید.",
  },
  {
    q: "منوی QR رستوران هزینه اشتراک ماهانه دارد؟",
    a: "خیر؛ در QRMenu هزینه طراحی یک‌باره است و هزینه اشتراک ماهانه یا سالانه هاست و سرور ندارید. منو روی دامنه اختصاصی برند رستوران شما قرار می‌گیرد.",
  },
  {
    q: "چرا منوی QR از منوی کاغذی و PDF بهتر است؟",
    a: "منوی کاغذی نیاز به چاپ مکرر دارد و منوی PDF روی موبایل سخت خوانده می‌شود. منوی QR اختصاصی روی موبایل سریع باز می‌شود، عکس و توضیح دارد، در لحظه تغییر می‌کند و هزینه چاپ را حذف می‌کند.",
  },
  {
    q: "برای رستوران‌های چندشعبه هم امکان‌پذیر است؟",
    a: "بله؛ در پکیج برند چند منوی اختصاصی برای شعب مختلف و پنل متمرکز تغییر قیمت‌ها در نظر گرفته شده است.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "صفحه اصلی", item: "https://qr-menus.ir/" },
        { "@type": "ListItem", position: 2, name: "منوی QR رستوران", item: "https://qr-menus.ir/qr-menu-restaurant/" },
      ],
    },
    {
      "@type": "Service",
      name: "طراحی منوی QR رستوران و منوی دیجیتال رستوران",
      provider: { "@type": "Organization", name: "QRMenu", url: "https://qr-menus.ir/" },
      areaServed: "IR",
      description: "طراحی اختصاصی منوی QR رستوران با پرداخت یک‌باره و بدون هزینه اشتراک ماهانه.",
    },
    {
      "@type": "FAQPage",
      mainEntity: restaurantFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

const restaurantBenefits = [
  {
    title: "QR اختصاصی هر میز",
    desc: "مشتری بدون اپلیکیشن و بدون انتظار برای منوی کاغذی، منوی کامل رستوران را روی موبایل می‌بیند.",
  },
  {
    title: "حذف هزینه چاپ مکرر منو",
    desc: "با تغییر قیمت‌ها یا اضافه شدن غذای جدید، دیگر نیازی به چاپ مجدد منو ندارید.",
  },
  {
    title: "نمایش عکس و توضیح غذاها",
    desc: "پیش‌غذا، غذای اصلی، پیتزا، کباب و دسر با تصویر و توضیح کامل برای انتخاب سریع‌تر مشتری.",
  },
  {
    title: "بدون هزینه اشتراک ماهانه",
    desc: "یک‌بار طراحی، مالکیت کامل روی دامنه اختصاصی رستوران شما.",
  },
];

export default function QrMenuRestaurantPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main>
        <section className="section" style={{ paddingBottom: 36 }}>
          <div className="container">
            <div className="section-heading" style={{ marginBottom: 28 }}>
              <span className="section-kicker">
                <UtensilsCrossed size={15} /> مخصوص رستوران‌ها
              </span>
              <h1
                style={{
                  fontSize: "clamp(34px,4.6vw,58px)",
                  lineHeight: 1.35,
                  letterSpacing: "-1.8px",
                  fontWeight: 900,
                  margin: "13px 0",
                }}
              >
                منوی QR رستوران
                <br />
                <em style={{ fontStyle: "normal", color: "var(--green)" }}>
                  منوی دیجیتال رستوران بدون اشتراک ماهانه
                </em>
              </h1>
              <p>
                منوی رستوران خود را با QR اختصاصی هر میز دیجیتال کنید؛ مشتری با اسکن QR منوی کامل غذاها را می‌بیند،
                شما قیمت‌ها را در لحظه تغییر می‌دهید و دیگر هزینه چاپ مکرر منو یا اشتراک ماهانه پرداخت نمی‌کنید.
              </p>
              <div className="hero-actions" style={{ marginTop: 22 }}>
                <a
                  className="button button-primary"
                  href={whatsappLink(
                    "سلام، برای طراحی منوی QR رستوران و منوی دیجیتال رستوران مشاوره می‌خواهم."
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  مشاوره منوی QR رستوران <ArrowLeft size={16} />
                </a>
                <Link className="button button-secondary" href="/pricing/">
                  مشاهده قیمت‌ها
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 20 }}>
          <div className="container">
            <div className="section-heading">
              <span className="section-kicker">
                <Sparkles size={15} /> مزیت‌های منوی دیجیتال رستوران
              </span>
              <h2>
                چرا رستوران‌ها
                <br />
                <em>منوی QR اختصاصی می‌خواهند؟</em>
              </h2>
            </div>
            <div className="benefit-grid">
              {restaurantBenefits.map((b, i) => (
                <article className="benefit-card" key={b.title}>
                  <span className="card-index">0{i + 1}</span>
                  <div className="benefit-icon">
                    <QrCode size={20} />
                  </div>
                  <h3>{b.title}</h3>
                  <p>{b.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section faq-section">
          <div className="container">
            <div className="section-heading">
              <span className="section-kicker">سوالات متداول منوی QR رستوران</span>
              <h2>
                هر سوالی درباره
                <br />
                <em>منوی دیجیتال رستوران دارید</em>
              </h2>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {restaurantFaqs.map((item) => (
                <details key={item.q} className="faq-details">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="final-cta-section">
          <div className="container">
            <div className="final-cta">
              <div className="cta-content">
                <span className="cta-kicker">راه‌اندازی سریع منوی QR رستوران</span>
                <h2>
                  منوی رستوران‌تان را همین امروز
                  <br />
                  <em>دیجیتال و اختصاصی</em> کنید
                </h2>
                <p>در واتساپ بگویید چند دسته غذایی و چند شعبه دارید تا برآورد قیمت و زمان تحویل را بگوییم.</p>
                <a
                  className="button button-light"
                  href={whatsappLink(
                    "سلام، برای منوی QR رستوران در QRMenu برآورد قیمت می‌خواهم."
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  گفت‌وگو در واتساپ <MessageCircle size={16} />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

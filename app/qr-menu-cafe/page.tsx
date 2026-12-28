import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, Coffee, MessageCircle, QrCode, Sparkles } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { siteConfig, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "منوی QR کافه | منوی دیجیتال کافه بدون اشتراک ماهانه",
  description:
    "طراحی اختصاصی منوی QR کافه و منوی دیجیتال کافه؛ پرداخت یک‌باره بدون هزینه اشتراک ماهانه، QR اختصاصی هر میز، دامنه به نام برند کافه و پنل تغییر آنی قیمت.",
  alternates: { canonical: "/qr-menu-cafe/" },
  openGraph: {
    title: "منوی QR کافه | QRMenu",
    description:
      "منوی دیجیتال کافه با QR اختصاصی هر میز، بدون اپلیکیشن و بدون هزینه اشتراک ماهانه.",
    url: `${siteConfig.url}/qr-menu-cafe/`,
    siteName: "QRMenu",
    locale: "fa_IR",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "منوی QR کافه و منوی دیجیتال کافه" }],
  },
};

const cafeFaqs = [
  {
    q: "منوی QR کافه چگونه کار می‌کند؟",
    a: "برای هر میز یک QR اختصاصی چاپ می‌شود؛ مشتری با دوربین گوشی اسکن می‌کند و منوی دیجیتال کافه بدون نیاز به نصب اپلیکیشن باز می‌شود.",
  },
  {
    q: "آیا می‌توانم قیمت قهوه و کیک‌ها را خودم تغییر بدهم؟",
    a: "بله؛ در پکیج‌های حرفه‌ای و برند، پنل اختصاصی تغییر آنی قیمت دارید و قیمت نوشیدنی‌ها، دسرها و موجودی آیتم‌ها را در لحظه به‌روزرسانی می‌کنید.",
  },
  {
    q: "منوی QR کافه هزینه اشتراک ماهانه دارد؟",
    a: "خیر؛ در QRMenu هزینه طراحی یک‌باره است و هزینه اشتراک ماهانه یا سالانه هاست و سرور ندارید. منو روی دامنه اختصاصی برند کافه شما قرار می‌گیرد.",
  },
  {
    q: "برای کافه‌های کوچک هم مناسب است؟",
    a: "بله؛ پکیج پایه برای شروع سریع کافه‌ها و فست‌فودها طراحی شده و بدون پیچیدگی اضافه، منوی دیجیتال اختصاصی را تحویل می‌دهد.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "صفحه اصلی", item: "https://qr-menus.ir/" },
        { "@type": "ListItem", position: 2, name: "منوی QR کافه", item: "https://qr-menus.ir/qr-menu-cafe/" },
      ],
    },
    {
      "@type": "Service",
      name: "طراحی منوی QR کافه و منوی دیجیتال کافه",
      provider: { "@type": "Organization", name: "QRMenu", url: "https://qr-menus.ir/" },
      areaServed: "IR",
      description: "طراحی اختصاصی منوی QR کافه با پرداخت یک‌باره و بدون هزینه اشتراک ماهانه.",
    },
    {
      "@type": "FAQPage",
      mainEntity: cafeFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

const cafeBenefits = [
  {
    title: "QR اختصاصی هر میز",
    desc: "مشتری بدون اپلیکیشن و بدون تماس با گارسون، منوی کافه را روی موبایل می‌بیند.",
  },
  {
    title: "تغییر آنی قیمت نوشیدنی و دسر",
    desc: "قیمت قهوه، چای، شیک و کیک‌ها را خودتان در لحظه تغییر می‌دهید.",
  },
  {
    title: "نمایش جذاب عکس قهوه و دسر",
    desc: "دسته‌بندی نوشیدنی گرم، سرد، شیک و دسر با تصویر و توضیح کامل.",
  },
  {
    title: "بدون هزینه اشتراک ماهانه",
    desc: "یک‌بار طراحی، مالکیت کامل روی دامنه اختصاصی کافه شما.",
  },
];

export default function QrMenuCafePage() {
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
                <Coffee size={15} /> مخصوص کافه‌ها و کافی‌شاپ‌ها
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
                منوی QR کافه
                <br />
                <em style={{ fontStyle: "normal", color: "var(--green)" }}>
                  منوی دیجیتال کافه بدون اشتراک ماهانه
                </em>
              </h1>
              <p>
                منوی کافه خود را با QR اختصاصی هر میز دیجیتال کنید؛ مشتری با اسکن QR منو را می‌بیند،
                شما قیمت‌ها را در لحظه تغییر می‌دهید و خبری از هزینه چاپ مکرر یا اشتراک ماهانه نیست.
              </p>
              <div className="hero-actions" style={{ marginTop: 22 }}>
                <a
                  className="button button-primary"
                  href={whatsappLink(
                    "سلام، برای طراحی منوی QR کافه و منوی دیجیتال کافه مشاوره می‌خواهم."
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  مشاوره منوی QR کافه <ArrowLeft size={16} />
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
                <Sparkles size={15} /> مزیت‌های منوی دیجیتال کافه
              </span>
              <h2>
                چرا کافه‌ها
                <br />
                <em>منوی QR اختصاصی می‌خواهند؟</em>
              </h2>
            </div>
            <div className="benefit-grid">
              {cafeBenefits.map((b, i) => (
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
              <span className="section-kicker">سوالات متداول منوی QR کافه</span>
              <h2>
                هر سوالی درباره
                <br />
                <em>منوی دیجیتال کافه دارید</em>
              </h2>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {cafeFaqs.map((item) => (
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
                <span className="cta-kicker">راه‌اندازی سریع منوی QR کافه</span>
                <h2>
                  منوی کافه‌تان را همین امروز
                  <br />
                  <em>دیجیتال و اختصاصی</em> کنید
                </h2>
                <p>در واتساپ بگویید چند دسته نوشیدنی و دسر دارید تا برآورد قیمت و زمان تحویل را بگوییم.</p>
                <a
                  className="button button-light"
                  href={whatsappLink(
                    "سلام، برای منوی QR کافه در QRMenu برآورد قیمت می‌خواهم."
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

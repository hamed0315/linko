import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Flame, MessageCircle, QrCode, Sparkles } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { siteConfig, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "منوی QR فست‌فود | منوی دیجیتال فست‌فود بدون اشتراک ماهانه",
  description:
    "طراحی اختصاصی منوی QR فست‌فود و منوی دیجیتال فست‌فود؛ پرداخت یک‌باره بدون هزینه اشتراک ماهانه، QR اختصاصی هر میز و پیشخوان، دامنه به نام برند و پنل تغییر آنی قیمت برگر، پیتزا و سوخاری.",
  alternates: { canonical: "/qr-menu-fastfood/" },
  openGraph: {
    title: "منوی QR فست‌فود | QRMenu",
    description:
      "منوی دیجیتال فست‌فود با QR اختصاصی هر میز و پیشخوان، بدون اپلیکیشن و بدون هزینه اشتراک ماهانه.",
    url: `${siteConfig.url}/qr-menu-fastfood/`,
    siteName: "QRMenu",
    locale: "fa_IR",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "منوی QR فست‌فود و منوی دیجیتال فست‌فود" }],
  },
};

const fastfoodFaqs = [
  {
    q: "منوی QR فست‌فود چگونه کار می‌کند؟",
    a: "برای هر میز یا پیشخوان یک QR اختصاصی چاپ می‌شود؛ مشتری با دوربین گوشی اسکن می‌کند و منوی دیجیتال شامل برگر، پیتزا، ساندویچ، سوخاری، سیب‌زمینی و نوشیدنی بدون نصب اپلیکیشن باز می‌شود.",
  },
  {
    q: "آیا قیمت کمبوها و آیتم‌ها را خودمان در لحظه تغییر می‌دهیم؟",
    a: "بله؛ در پکیج‌های حرفه‌ای و برند پنل اختصاصی تغییر آنی قیمت دارید و قیمت کمبوها، آیتم‌های جدید و موجودی را در لحظه به‌روزرسانی می‌کنید.",
  },
  {
    q: "منوی QR فست‌فود هزینه اشتراک ماهانه دارد؟",
    a: "خیر؛ در QRMenu هزینه طراحی یک‌باره است و هزینه اشتراک ماهانه یا سالانه هاست و سرور ندارید. منو روی دامنه اختصاصی برند فست‌فود شما قرار می‌گیرد.",
  },
  {
    q: "برای سفارش‌گیری در پیشخوان هم قابل استفاده است؟",
    a: "بله؛ QR اختصاصی پیشخوان را می‌توانید کنار صندوق قرار دهید تا مشتریان سریع‌تر منو را ببینند و انتخاب کنند.",
  },
  {
    q: "برای فست‌فودهای چندشعبه چطور؟",
    a: "در پکیج برند چند منوی اختصاصی برای شعب مختلف، دامنه‌ها و QRهای جداگانه و پنل متمرکز تغییر قیمت‌ها در نظر گرفته شده است.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "صفحه اصلی", item: "https://qr-menus.ir/" },
        { "@type": "ListItem", position: 2, name: "منوی QR فست‌فود", item: "https://qr-menus.ir/qr-menu-fastfood/" },
      ],
    },
    {
      "@type": "Service",
      name: "طراحی منوی QR فست‌فود و منوی دیجیتال فست‌فود",
      provider: { "@type": "Organization", name: "QRMenu", url: "https://qr-menus.ir/" },
      areaServed: "IR",
      description: "طراحی اختصاصی منوی QR فست‌فود با پرداخت یک‌باره و بدون هزینه اشتراک ماهانه.",
    },
    {
      "@type": "FAQPage",
      mainEntity: fastfoodFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

const fastfoodBenefits = [
  {
    title: "QR اختصاصی میز و پیشخوان",
    desc: "مشتری بدون اپلیکیشن و بدون معطل شدن، منوی کامل فست‌فود را روی موبایل می‌بیند.",
  },
  {
    title: "تغییر آنی قیمت کمبوها",
    desc: "قیمت برگر، پیتزا، سوخاری و کمبوها را خودتان در لحظه به‌روزرسانی می‌کنید.",
  },
  {
    title: "عکس‌های اشتهابرانگیز و دسته‌بندی سریع",
    desc: "دسته‌بندی برگر، پیتزا، ساندویچ، سوخاری و نوشیدنی با تصویر و توضیح کامل.",
  },
  {
    title: "بدون هزینه چاپ و بدون اشتراک ماهانه",
    desc: "یک‌بار طراحی، حذف هزینه چاپ مکرر و مالکیت کامل روی دامنه اختصاصی برند.",
  },
];

export default function QrMenuFastfoodPage() {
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
                <Flame size={15} /> مخصوص فست‌فودها و پیتزا و برگر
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
                منوی QR فست‌فود
                <br />
                <em style={{ fontStyle: "normal", color: "var(--green)" }}>
                  منوی دیجیتال فست‌فود بدون اشتراک ماهانه
                </em>
              </h1>
              <p>
                منوی فست‌فود خود را با QR اختصاصی میز و پیشخوان دیجیتال کنید؛ مشتری با اسکن QR برگر، پیتزا، ساندویچ و کمبوها را می‌بیند،
                شما قیمت‌ها را در لحظه تغییر می‌دهید و هزینه چاپ مکرر منو یا اشتراک ماهانه نمی‌پردازید.
              </p>
              <div className="hero-actions" style={{ marginTop: 22 }}>
                <a
                  className="button button-primary"
                  href={whatsappLink(
                    "سلام، برای طراحی منوی QR فست‌فود و منوی دیجیتال فست‌فود مشاوره می‌خواهم."
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  مشاوره منوی QR فست‌فود <ArrowLeft size={16} />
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
                <Sparkles size={15} /> مزیت‌های منوی دیجیتال فست‌فود
              </span>
              <h2>
                چرا فست‌فودها
                <br />
                <em>منوی QR اختصاصی می‌خواهند؟</em>
              </h2>
            </div>
            <div className="benefit-grid">
              {fastfoodBenefits.map((b, i) => (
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
              <span className="section-kicker">سوالات متداول منوی QR فست‌فود</span>
              <h2>
                هر سوالی درباره
                <br />
                <em>منوی دیجیتال فست‌فود دارید</em>
              </h2>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {fastfoodFaqs.map((item) => (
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
                <span className="cta-kicker">راه‌اندازی سریع منوی QR فست‌فود</span>
                <h2>
                  منوی فست‌فودتان را همین امروز
                  <br />
                  <em>دیجیتال و اختصاصی</em> کنید
                </h2>
                <p>در واتساپ بگویید چند دسته غذایی و چند شعبه دارید تا برآورد قیمت و زمان تحویل را بگوییم.</p>
                <a
                  className="button button-light"
                  href={whatsappLink(
                    "سلام، برای منوی QR فست‌فود در QRMenu برآورد قیمت می‌خواهم."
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

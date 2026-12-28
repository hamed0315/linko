import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check, MessageCircle, Sparkles, X } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Pricing } from "@/components/pricing";
import { PricingCalculator } from "@/components/pricing-calculator";
import { siteConfig, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "قیمت منوی دیجیتال و منوی QR | پرداخت یک‌باره بدون اشتراک ماهانه",
  description:
    "تعرفه شفاف طراحی منوی دیجیتال و منوی QR برای کافه، رستوران و فست‌فود؛ پرداخت یک‌باره بدون هزینه اشتراک ماهانه و سالانه، دامنه اختصاصی به نام برند و پنل تغییر آنی قیمت.",
  alternates: { canonical: "/pricing/" },
  openGraph: {
    title: "قیمت منوی دیجیتال و منوی QR | QRMenu",
    description:
      "پرداخت یک‌باره بدون اشتراک ماهانه؛ مقایسه هزینه منوی QR اختصاصی با پلتفرم‌های اشتراکی.",
    url: `${siteConfig.url}/pricing/`,
    siteName: "QRMenu",
    locale: "fa_IR",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "قیمت منوی دیجیتال و منوی QR" }],
  },
};

const pricingFaqs = [
  {
    q: "آیا برای منوی QR باید هر ماه یا سال هزینه اشتراک بپردازم؟",
    a: "خیر. در QRMenu هزینه طراحی یک‌باره است و هزینه اشتراک ماهانه یا سالانه ندارید. دامنه و میزبانی منو نیز بدون وابستگی به اشتراک ماهانه مدیریت می‌شود.",
  },
  {
    q: "تفاوت قیمت منوی QR اختصاصی با پلتفرم‌های اشتراکی چیست؟",
    a: "پلتفرم‌های اشتراکی معمولاً سالانه بین ۲ تا ۷ میلیون تومان هزینه اشتراک دریافت می‌کنند و منو روی زیردامنه آن‌هاست. در QRMenu یک‌بار هزینه طراحی می‌پردازید، منو روی دامنه اختصاصی برند خودتان قرار می‌گیرد و مالکیت کامل با شماست.",
  },
  {
    q: "عوامل مؤثر بر قیمت منوی دیجیتال چیست؟",
    a: "تعداد دسته‌بندی و آیتم‌ها، تعداد عکس‌ها، نیاز به پنل تغییر آنی قیمت، دامنه اختصاصی و تعداد شعب. بعد از بررسی نیاز شما در واتساپ، برآورد قیمت یک‌باره و شفاف اعلام می‌شود.",
  },
  {
    q: "برای تغییر قیمت‌های منو بعد از تحویل چه هزینه‌ای دارم؟",
    a: "در پکیج حرفه‌ای و برند، پنل اختصاصی تغییر آنی قیمت و موجودی دارید و خودتان بدون هزینه اضافه در لحظه قیمت‌ها را به‌روزرسانی می‌کنید.",
  },
  {
    q: "آیا QR هر میز جداگانه تحویل داده می‌شود؟",
    a: "بله. برای هر میز QR اختصاصی آماده چاپ تحویل می‌دهیم و می‌توانید بدون اپلیکیشن، منوی دیجیتال را به مشتری نشان دهید.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "صفحه اصلی", item: "https://qr-menus.ir/" },
        { "@type": "ListItem", position: 2, name: "قیمت منوی دیجیتال", item: "https://qr-menus.ir/pricing/" },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: pricingFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default function PricingPage() {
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
                <Sparkles size={15} /> تعرفه شفاف و بدون هزینه پنهان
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
                قیمت منوی دیجیتال و منوی QR
                <br />
                <em style={{ fontStyle: "normal", color: "var(--green)" }}>
                  پرداخت یک‌باره، بدون اشتراک ماهانه
                </em>
              </h1>
              <p>
                منوی دیجیتال QRMenu را یک‌بار سفارش می‌دهید و برای همیشه روی دامنه اختصاصی برند خودتان مالک آن هستید؛
                خبری از هزینه ماهانه هاست، سرور یا تمدید سالانه پلتفرم‌های اشتراکی نیست.
              </p>
              <div className="hero-actions" style={{ marginTop: 22 }}>
                <a
                  className="button button-primary"
                  href={whatsappLink(
                    "سلام، برای قیمت منوی دیجیتال و منوی QR در QRMenu برآورد قیمت می‌خواهم."
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  دریافت برآورد قیمت یک‌باره <ArrowLeft size={16} />
                </a>
                <Link className="button button-secondary" href="/">
                  بازگشت به صفحه اصلی
                </Link>
              </div>
            </div>
          </div>
        </section>

        <Pricing showDetailsLink={false} />

        <PricingCalculator />

        <section className="section compare-section" id="compare-cost">
          <div className="container">
            <div className="section-heading">
              <span className="section-kicker">مقایسه واقعی هزینه‌ها</span>
              <h2>
                منوی QR اختصاصی QRMenu
                <br />
                <em>در برابر پلتفرم‌های اشتراک ماهانه</em>
              </h2>
              <p>
                وقتی منو را ماهانه اجاره می‌کنید، در طول سال چند میلیون تومان هزینه اشتراک می‌پردازید و در پایان مالک منو نیستید.
              </p>
            </div>
            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>معیار</th>
                    <th className="highlight-col">QRMenu (پرداخت یک‌باره)</th>
                    <th>پلتفرم‌های اشتراکی</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>مدل پرداخت</th>
                    <td className="highlight-col">
                      <span className="table-positive"><Check size={13} /></span> یک‌بار هزینه طراحی
                    </td>
                    <td>
                      <span className="table-neutral"><X size={13} /></span> اشتراک ماهانه یا سالانه
                    </td>
                  </tr>
                  <tr>
                    <th>هزینه سالانه تقریبی</th>
                    <td className="highlight-col">
                      <span className="table-positive"><Check size={13} /></span> ۰ تومان پس از تحویل
                    </td>
                    <td>معمولاً ۲ تا ۷ میلیون تومان در سال</td>
                  </tr>
                  <tr>
                    <th>مالکیت دامنه و منو</th>
                    <td className="highlight-col">
                      <span className="table-positive"><Check size={13} /></span> دامنه اختصاصی برند شما
                    </td>
                    <td>زیردامنه پلتفرم یا اجاره‌ای</td>
                  </tr>
                  <tr>
                    <th>تغییر آنی قیمت‌ها</th>
                    <td className="highlight-col">
                      <span className="table-positive"><Check size={13} /></span> پنل اختصاصی بدون هزینه ماهانه
                    </td>
                    <td>وابسته به پلن اشتراکی</td>
                  </tr>
                  <tr>
                    <th>QR اختصاصی هر میز</th>
                    <td className="highlight-col">
                      <span className="table-positive"><Check size={13} /></span> آماده چاپ برای تمام میزها
                    </td>
                    <td>معمولاً محدود یا در پلن بالاتر</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="table-note">
              اعداد هزینه سالانه بر اساس تعرفه‌های رایج پلتفرم‌های اشتراکی منوی دیجیتال در ایران است.
            </p>
          </div>
        </section>

        <section className="section faq-section" id="pricing-faq">
          <div className="container">
            <div className="section-heading">
              <span className="section-kicker">سوالات متداول درباره قیمت</span>
              <h2>
                هر سوالی درباره
                <br />
                <em>هزینه منوی دیجیتال دارید</em>
              </h2>
            </div>
            <div className="pricing-faq-list" style={{ display: "grid", gap: 12 }}>
              {pricingFaqs.map((item) => (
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
                <span className="cta-kicker">برآورد قیمت در کمتر از چند دقیقه</span>
                <h2>
                  آماده‌اید منوی دیجیتال اختصاصی
                  <br />
                  <em>بدون هزینه اشتراک ماهانه</em> داشته باشید؟
                </h2>
                <p>در واتساپ بگویید چند آیتم و چند شعبه دارید تا قیمت دقیق و زمان تحویل را اعلام کنیم.</p>
                <a
                  className="button button-light"
                  href={whatsappLink(
                    "سلام، برای قیمت منوی دیجیتال QRMenu و برآورد هزینه پیام می‌دهم."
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

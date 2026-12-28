
import Image from "next/image";
import { ArrowLeft, Check, MoveUpLeft, Sparkles } from "lucide-react";
import { whatsappLink } from "@/lib/site";

const marqueeItems = [
  "منوی دیجیتال کافه و رستوران",
  "منو QR اختصاصی هر میز",
  "پرداخت یک‌باره، بدون اشتراک ماهانه",
  "دامنه اختصاصی به نام برند شما",
  "پنل اختصاصی تغییر آنی قیمت",
  "بدون نیاز به اپلیکیشن برای مشتری",
  "سرعت بالا روی موبایل",
];

export function Hero() {
  return (
    <section className="hero-section" id="top">
      <div className="hero-bg-shape" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-icon"><Sparkles size={14} /></span>
            طراحی اختصاصی منوی دیجیتال و منو QR · پرداخت یک‌باره
          </div>
          <h1>
            منوی دیجیتال کافه و رستوران
            <br />
            <em>یک‌بار طراحی بدون اشتراک ماهانه</em>
          </h1>
          <p className="hero-lead">
            منوی QR اختصاصی با دامنه به نام برند شما و پنل تغییر آنی قیمت.
            برخلاف پلتفرم‌های اشتراکی، هیچ هزینه ماهانه یا سالانه‌ای بابت هاست و سرور
            نمی‌پردازید منو برای همیشه مال خودتان است.
          </p>
          <div className="hero-actions">
            <a
              className="button button-primary"
              href={whatsappLink("سلام، برای طراحی منوی دیجیتال و منو QR اختصاصی کافه/رستورانم مشاوره و قیمت می‌خواهم.")}
              target="_blank"
              rel="noreferrer"
            >
              سفارش و مشاوره در واتساپ <ArrowLeft size={18} />
            </a>
            <a className="button button-secondary" href="#templates">
              دیدن نمونه منوی دیجیتال <MoveUpLeft size={17} />
            </a>
          </div>
          <div className="hero-checks">
            <span><Check size={15} /> بدون هزینه اشتراک ماهانه و سالانه</span>
            <span><Check size={15} /> دامنه اختصاصی به نام برند شما</span>
            <span><Check size={15} /> پنل اختصاصی تغییر آنی قیمت</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-gradient-orb" />
          <div className="hero-photo">
            <Image
              src="/images/qr-hero.webp"
              alt="اسکن منو QR روی میز کافه برای مشاهده منوی دیجیتال"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 52vw"
            />
          </div>
        </div>
      </div>

      <div className="container hero-bottom-note">
        <span>برای کسب‌وکارهایی که به تجربه مشتری اهمیت می‌دهند</span>
        <span className="note-line" />
        <span>QRMenu Studio</span>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((g) => (
            <div className="marquee-group" key={g}>
              {marqueeItems.map((t, i) => (
                <span key={`${g}-${i}`}>
                  <Check size={13} /> {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

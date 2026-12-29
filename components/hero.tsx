import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, Coffee, Flame, QrCode, Sparkles, UtensilsCrossed } from "lucide-react";
import { whatsappLink } from "@/lib/site";

export function Hero() {
  return (
    <section className="hero-section" id="top">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-icon"><Sparkles size={13} /></span>
              طراحی اختصاصی منو QR · پرداخت یک‌باره
            </span>

            <h1>
              منوی دیجیتال کافه، رستوران و فست‌فود
              <br />
              <em>بدون اشتراک ماهانه</em>
            </h1>

            <p className="hero-lead">
              منو روی دامنه برند خودت، با پنل تغییر آنی قیمت و ۰ تومان هزینه اشتراک؛
              مشتری فقط با یک اسکن QR وارد منو می‌شود.
            </p>

            <div className="hero-actions">
              <a
                className="button button-primary"
                href={whatsappLink("سلام، برای طراحی منوی دیجیتال QRMenu برآورد قیمت می‌خواهم.")}
                target="_blank"
                rel="noreferrer"
              >
                برآورد قیمت <ArrowUpLeft size={15} />
              </a>
              <Link className="button button-secondary" href="/pricing/">
                تعرفه‌ها <ArrowLeft size={15} />
              </Link>
            </div>

            <div className="hero-quick-industries" aria-label="راهکارهای صنفی">
              <Link className="hero-pill" href="/qr-menu-cafe/"><Coffee size={13} /> منوی QR کافه</Link>
              <Link className="hero-pill" href="/qr-menu-restaurant/"><UtensilsCrossed size={13} /> منوی QR رستوران</Link>
              <Link className="hero-pill" href="/qr-menu-fastfood/"><Flame size={13} /> منوی QR فست‌فود</Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-photo">
              <Image
                src="/images/qr-hero.webp"
                alt="منوی دیجیتال و اسکن QR روی میز کافه و رستوران"
                fill
                priority
                sizes="(max-width: 820px) 100vw, 520px"
              />
              <span className="hero-scan-line" aria-hidden="true" />
              <div className="hero-badges">
                <span className="hero-badge"><QrCode size={12} /> QR اختصاصی هر میز</span>
                <span className="hero-badge"><Sparkles size={12} /> بدون اپلیکیشن</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft, Check, Coffee, Flame, QrCode, Sparkles, UtensilsCrossed } from "lucide-react";
import { whatsappLink } from "@/lib/site";

export function Hero() {
  return (
    <section className="hero-section" id="top">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-icon"><Sparkles size={13} /></span>
              طراحی اختصاصی منوی دیجیتال و منو QR · پرداخت یک‌باره
            </span>

            <h1>
              منوی دیجیتال
              <br />
              کافه و رستوران
              <br />
              <em>یک‌بار طراحی، بدون اشتراک</em>
            </h1>

            <p className="hero-lead">
              منوی QR اختصاصی با دامنه به نام برند خودت، پنل تغییر آنی قیمت و ۰ تومان هزینه اشتراک ماهانه یا سالانه؛
              مشتری فقط با یک اسکن وارد منو می‌شود.
            </p>

            <div className="hero-actions">
              <a
                className="button button-primary"
                href={whatsappLink("سلام، برای طراحی منوی دیجیتال QRMenu برآورد قیمت می‌خواهم.")}
                target="_blank"
                rel="noreferrer"
              >
                دریافت برآورد قیمت یک‌باره <ArrowUpLeft size={16} />
              </a>
              <Link className="button button-secondary" href="/pricing/">
                تعرفه و مقایسه هزینه‌ها <ArrowLeft size={16} />
              </Link>
            </div>

            <div className="hero-quick-industries" aria-label="راهکارهای صنفی">
              <Link className="hero-pill" href="/qr-menu-cafe/"><Coffee size={14} /> منوی QR کافه</Link>
              <Link className="hero-pill" href="/qr-menu-restaurant/"><UtensilsCrossed size={14} /> منوی QR رستوران</Link>
              <Link className="hero-pill" href="/qr-menu-fastfood/"><Flame size={14} /> منوی QR فست‌فود</Link>
            </div>

            <div className="hero-checks">
              <span><Check size={14} /> ۰ تومان اشتراک ماهانه</span>
              <span><Check size={14} /> دامنه اختصاصی برند شما</span>
              <span><Check size={14} /> پنل تغییر آنی قیمت</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-gradient-orb" aria-hidden="true" />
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
                <span className="hero-badge"><QrCode size={13} /> QR اختصاصی هر میز</span>
                <span className="hero-badge"><Sparkles size={13} /> بدون نیاز به اپلیکیشن</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

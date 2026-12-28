
import { ArrowLeft, MessageCircle, QrCode } from "lucide-react";
import { whatsappLink } from "@/lib/site";

export function FinalCta() {
  return (
    <section className="final-cta-section" id="contact">
      <div className="container">
        <div className="final-cta" data-reveal>
          <div className="cta-conic-border" aria-hidden="true" />
          <div className="cta-orbit orbit-one" aria-hidden="true" />
          <div className="cta-orbit orbit-two" aria-hidden="true" />
          <div className="cta-radar radar-one" aria-hidden="true" />
          <div className="cta-radar radar-two" aria-hidden="true" />

          <div className="cta-content">
            <span className="cta-kicker"><QrCode size={16} /> QRMenu Studio · منوی دیجیتال بدون اشتراک ماهانه</span>
            <h2>
              منوی بعدی شما<br />
              <em>می‌تواند همین‌جا شروع شود</em>
            </h2>
            <p>
              از کافه‌ای دنج تا فست‌فودی شلوغ منوی دیجیتال و QR اختصاصی خود را با
              پرداخت یک‌باره راه‌اندازی کنید و برای همیشه بدون هزینه ماهانه هاست و سرور داشته باشید.
            </p>
            <a
              className="button button-light"
              href={whatsappLink("سلام، برای طراحی منوی دیجیتال QRMenu و راه‌اندازی QR میزها مشاوره می‌خواهم.")}
              target="_blank"
              rel="noreferrer"
            >
              شروع گفت‌وگو در واتساپ <ArrowLeft size={18} />
            </a>
          </div>

          <div className="cta-stamp">
            <MessageCircle size={26} />
            <b>در دسترس<br />برای گفت‌وگو</b>
          </div>
        </div>
      </div>
    </section>
  );
}

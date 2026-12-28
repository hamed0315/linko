
import Image from "next/image";
import { ArrowLeft, Check, ExternalLink, MapPin, Phone, QrCode } from "lucide-react";
import { whatsappLink } from "@/lib/site";

export function PizzaPaz() {
  return (
    <section className="section work-section" id="work">
      <div className="container">
        <div className="work-topline" data-reveal>
          <span className="project-tag"><QrCode size={14} /> نمونه‌کار واقعی</span>
          <span className="work-count">CASE STUDY · PIZZA PAZ</span>
        </div>

        <div className="work-feature">
          <div className="work-visual pizzapaz-visual" data-reveal>
            <div className="pizzapaz-glow" aria-hidden="true" />
            <div className="pizzapaz-brand-card">
              <div className="pizzapaz-logo-ring">
                <Image
                  src="/images/pizzapaz-chef.webp"
                  alt="لوگوی برند پیتزا پاز"
                  width={220}
                  height={220}
                />
              </div>
              <div className="pizzapaz-brand-meta">
                <span className="pizzapaz-brand-tag">
                  <Check size={13} /> منوی دیجیتال · بدون هزینه ماهانه
                </span>
                <b>پیتزا پاز</b>
                <small>منو QR اختصاصی · پرداخت یک‌باره</small>
              </div>
              <div className="pizzapaz-qr-chip">
                <QrCode size={17} />
                <span>QR اختصاصی هر میز</span>
              </div>
            </div>
          </div>

          <div className="work-copy" data-reveal>
            <span className="project-tag">پروژه واقعی · بدون هزینه اشتراک ماهانه</span>
            <h2>
              منوی دیجیتال پیتزا پاز
              <br />
              <em>سریع و سبک برای همیشه</em>
            </h2>
            <p>
              برای پیتزا پاز یک منوی دیجیتال QR اختصاصی با هویت بصری خودشان طراحی کردیم.
              بدون نیاز به سرور ماهانه، بدون وابستگی به پنل‌های اشتراکی و با پرداخت یک‌باره.
              مشتری با اسکن QR روی میز، منوی آنلاین را همان لحظه می‌بیند.
            </p>

            <div className="project-details">
              <div>
                <small>مدل هزینه</small>
                <b>پرداخت یک‌باره طراحی · ۰ تومان اشتراک ماهانه</b>
              </div>
              <div>
                <small>زیرساخت</small>
                <b>فوق‌سریع، بدون هزینه هاست و سرور</b>
              </div>
            </div>

            <div className="pizzapaz-actions">
              <a
                className="button button-primary"
                href="https://pizza-paz.ir/"
                target="_blank"
                rel="noreferrer"
              >
                مشاهده سایت و منوی پیتزا پاز <ExternalLink size={16} />
              </a>
              <a
                className="button button-outline"
                href={whatsappLink("سلام، منویی مثل نمونه‌کار پیتزا پاز برای کسب‌وکارم می‌خواهم. لطفاً قیمت طراحی یک‌باره را بگویید.")}
                target="_blank"
                rel="noreferrer"
              >
                من هم منویی مثل پیتزا پاز می‌خواهم <ArrowLeft size={16} />
              </a>
            </div>

            <span className="project-footnote">
              <Phone size={12} /> مشاوره مستقیم در واتساپ · <MapPin size={12} /> پشتیبانی راه‌اندازی QR میزها
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

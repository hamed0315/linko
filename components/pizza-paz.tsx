import { ArrowLeft, ExternalLink, MapPin, Phone, QrCode } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import { PizzaPazRail } from "@/components/pizza-paz-rail";

export function PizzaPaz() {
  return (
    <section className="section work-section" id="work">
      <div className="container">
        <div className="work-topline" data-reveal>
          <span className="project-tag"><QrCode size={14} /> نمونه‌کار واقعی</span>
          <span className="work-count">CASE STUDY · PIZZA PAZ</span>
        </div>

        <div className="work-feature">
          <PizzaPazRail />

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


import { BadgeCheck, Gauge, Globe2, QrCode, RefreshCw, Smartphone } from "lucide-react";

const items = [
  {
    icon: QrCode,
    title: "منوی QR اختصاصی هر میز",
    desc: "هر میز کد QR جداگانه دارد مشتری اسکن می‌کند و منوی دیجیتال همان لحظه باز می‌شود.",
  },
  {
    icon: RefreshCw,
    title: "پنل اختصاصی تغییر آنی قیمت",
    desc: "قیمت‌ها، توضیحات و موجود بودن آیتم‌ها را در لحظه به‌روز کنید بدون چاپ مجدد منو.",
  },
  {
    icon: Smartphone,
    title: "بدون نیاز به اپلیکیشن",
    desc: "مشتری فقط با دوربین موبایل منو QR را اسکن می‌کند بدون نصب و بدون ثبت‌نام.",
  },
  {
    icon: BadgeCheck,
    title: "بدون هزینه اشتراک ماهانه",
    desc: "یک‌بار هزینه طراحی منوی دیجیتال را می‌پردازید دیگر خبری از هزینه ماهانه و سالانه هاست و سرور نیست.",
  },
  {
    icon: Globe2,
    title: "دامنه و هویت اختصاصی برند",
    desc: "منوی دیجیتال روی دامنه به نام برند شما منتشر می‌شود و مالکیت کامل با خودتان است.",
  },
  {
    icon: Gauge,
    title: "سرعت بالا و نمایش حرفه‌ای",
    desc: "بارگذاری سریع روی موبایل، عکس و توضیح غذاها و دسته‌بندی مرتب آماده برای سئو.",
  },
];

export function Benefits() {
  return (
    <section className="section benefits-section" id="benefits">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker">چرا QRMenu؟</span>
          <h2>
            منوی دیجیتال حرفه‌ای<br />
            <em>بدون اجاره ماهانه</em>
          </h2>
          <p>
            همه‌چیز برای یک منوی دیجیتال و منو QR کامل با پرداخت یک‌باره طراحی،
            دامنه اختصاصی برند و پنل تغییر آنی قیمت.
          </p>
        </div>
        <div className="benefit-grid">
          {items.map(({ icon: Icon, title, desc }, i) => (
            <article className="benefit-card" key={title} data-reveal>
              <span className="card-index">{`۰${i + 1}`}</span>
              <span className="benefit-icon"><Icon size={21} /></span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

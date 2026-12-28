"use client";

import Image from "next/image";
import { useRef } from "react";
import { Check, ChevronLeft, ChevronRight, QrCode } from "lucide-react";

export function PizzaPazRail() {
  const railRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.querySelector(".pizzapaz-rail-card") as HTMLElement | null;
    const width = card ? card.offsetWidth + 14 : 400;
    const isRtl = typeof document !== "undefined" && document.dir === "rtl";
    const amount = dir * width * (isRtl ? -1 : 1);
    rail.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <div className="pizzapaz-rail-wrap" data-reveal>
      <div className="pizzapaz-rail" ref={railRef}>
        {/* کارت ۱: برند پیتزا پاز (طراحی فعلی حفظ شده) */}
        <div className="work-visual pizzapaz-visual pizzapaz-rail-card">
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

        {/* کارت ۲: پیش‌نمایش منوی موبایل */}
        <div className="pizzapaz-rail-card pizzapaz-menu-card">
          <div className="pizzapaz-phone">
            <div className="pizzapaz-phone-notch" aria-hidden="true" />
            <div className="pizzapaz-phone-screen">
              <div className="pizzapaz-phone-top">
                <span className="pizzapaz-phone-logo">🍕</span>
                <div>
                  <b>پیتزا پاز</b>
                  <small>منوی دیجیتال · آنلاین</small>
                </div>
                <span className="pizzapaz-phone-open">باز است</span>
              </div>
              <div className="pizzapaz-phone-cats">
                <span className="active">پیتزا</span>
                <span>پیش‌غذا</span>
                <span>نوشیدنی</span>
                <span>دسر</span>
              </div>
              <div className="pizzapaz-phone-list">
                <div className="pizzapaz-phone-item">
                  <span className="pizzapaz-phone-item-icon">🍕</span>
                  <div>
                    <b>پیتزا مخصوص</b>
                    <small>پنیر، قارچ، فلفل دلمه، زیتون</small>
                  </div>
                  <strong>۲۲۰٬۰۰۰</strong>
                </div>
                <div className="pizzapaz-phone-item">
                  <span className="pizzapaz-phone-item-icon">🍕</span>
                  <div>
                    <b>پیتزا پپرونی</b>
                    <small>پنیر، پپرونی، سس مخصوص</small>
                  </div>
                  <strong>۱۹۵٬۰۰۰</strong>
                </div>
                <div className="pizzapaz-phone-item">
                  <span className="pizzapaz-phone-item-icon">🍟</span>
                  <div>
                    <b>سیب‌زمینی سرخ‌کرده</b>
                    <small>با سس مخصوص</small>
                  </div>
                  <strong>۸۵٬۰۰۰</strong>
                </div>
                <div className="pizzapaz-phone-item">
                  <span className="pizzapaz-phone-item-icon">🥤</span>
                  <div>
                    <b>نوشیدنی</b>
                    <small>قوطی ۳۳۰ میلی‌لیتر</small>
                  </div>
                  <strong>۳۵٬۰۰۰</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* کارت ۳: شاخص‌ها */}
        <div className="pizzapaz-rail-card pizzapaz-stats-card">
          <div className="pizzapaz-stats">
            <div className="pizzapaz-stats-head">
              <span className="project-tag">
                <Check size={13} /> نتیجه برای پیتزا پاز
              </span>
              <b>منوی دیجیتال، بدون هزینه ماهانه</b>
            </div>
            <div className="pizzapaz-stat-grid">
              <div className="pizzapaz-stat">
                <b>۰ تومان</b>
                <small>اشتراک ماهانه</small>
              </div>
              <div className="pizzapaz-stat">
                <b>دامنه اختصاصی</b>
                <small>به نام برند شما</small>
              </div>
              <div className="pizzapaz-stat">
                <b>تغییر آنی</b>
                <small>قیمت‌ها و آیتم‌ها</small>
              </div>
              <div className="pizzapaz-stat">
                <b>QR هر میز</b>
                <small>آماده چاپ</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pizzapaz-rail-controls">
        <button type="button" onClick={() => scroll(-1)} aria-label="کارت قبلی">
          <ChevronRight size={18} />
        </button>
        <span className="pizzapaz-rail-hint">برای دیدن ادامه بکشید</span>
        <button type="button" onClick={() => scroll(1)} aria-label="کارت بعدی">
          <ChevronLeft size={18} />
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Calculator, Check, X } from "lucide-react";

const competitorPerBranch = 3_500_000; // برآورد میانگین سالانه هر شعبه به تومان

export function PricingCalculator() {
  const [branches, setBranches] = useState(1);
  const competitor = branches * competitorPerBranch;
  const max = 3 * competitorPerBranch;
  const fmt = (n: number) => n.toLocaleString("fa-IR");

  return (
    <section className="section" style={{ paddingTop: 10 }}>
      <div className="container">
        <div className="pricing-calc" data-reveal>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span className="section-kicker" style={{ margin: 0 }}>
              <Calculator size={15} /> ماشین‌حساب شفاف هزینه
            </span>
          </div>
          <h3>هزینه سالانه اجاره پلتفرم اشتراکی در برابر QRMenu</h3>
          <p>تعداد شعب را انتخاب کنید و تفاوت هزینه سالانه را ببینید؛ اعداد تقریبی و بر اساس تعرفه‌های رایج بازار ایران است.</p>

          <div className="calc-switch" role="group" aria-label="تعداد شعب">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                className={branches === n ? "calc-btn active" : "calc-btn"}
                onClick={() => setBranches(n)}
                aria-pressed={branches === n}
              >
                {n.toLocaleString("fa-IR")} شعبه
              </button>
            ))}
          </div>

          <div className="calc-bars">
            <div className="calc-bar-row">
              <span><X size={13} style={{ display: "inline", marginLeft: 5 }} /> پلتفرم اشتراکی</span>
              <div className="calc-bar">
                <div
                  className="calc-bar-fill competitor"
                  style={{ width: `${Math.max(8, (competitor / max) * 100)}%` }}
                />
              </div>
              <b>{fmt(competitor)} تومان / سال</b>
            </div>

            <div className="calc-bar-row">
              <span><Check size={13} style={{ display: "inline", marginLeft: 5 }} /> QRMenu</span>
              <div className="calc-bar">
                <div className="calc-bar-fill qrmenu" style={{ width: "6%" }} />
              </div>
              <b>۰ تومان پس از تحویل</b>
            </div>
          </div>

          <p className="calc-note">
            هزینه سالانه پلتفرم‌های اشتراکی معمولاً بین ۲ تا ۷ میلیون تومان برای هر شعبه است؛ در QRMenu فقط یک‌بار هزینه طراحی می‌پردازید.
          </p>
        </div>
      </div>
    </section>
  );
}

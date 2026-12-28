"use client";

import { useEffect, useRef, useState } from "react";
import { BadgeCheck, CreditCard, Globe, ShieldCheck, Sparkles } from "lucide-react";

const steps = [
  {
    title: "زیردامنه اجاره‌ای پلتفرم رقبا",
    desc: "منوی شما روی دامنه پلتفرم است؛ ماهانه اجاره می‌دهید و مالک منو و دامنه نیستید.",
    icon: <Globe size={19} />,
    url: "menuchee.ir/cafe-name",
  },
  {
    title: "۱۲ قبض ماهانه در سال",
    desc: "هزینه اشتراک ماهانه یا سالانه ادامه دارد؛ حتی در ماه‌های کم‌فروش هم باید بپردازید.",
    icon: <CreditCard size={19} />,
    url: "panel.monthly/cafe-name",
  },
  {
    title: "دامنه اختصاصی برند شما + پرداخت یک‌باره",
    desc: "یک‌بار طراحی می‌کنید، منو روی دامنه خودتان است و ۰ تومان اشتراک ماهانه یا سالانه می‌دهید.",
    icon: <ShieldCheck size={19} />,
    url: "cafe-name.ir",
  },
];

export function OwnershipScene() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(idx)) setActive(idx);
          }
        });
      },
      { threshold: 0.55, rootMargin: "-15% 0px -15% 0px" }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const current = steps[active] ?? steps[0];
  const owned = active === 2;

  return (
    <section className="section ownership-section" id="ownership">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="section-kicker"><Sparkles size={15} /> مالکیت منو، نه اجاره ماهانه</span>
          <h2>
            تفاوت QRMenu با پلتفرم‌های اشتراکی
            <br />
            <em>در یک نگاه</em>
          </h2>
          <p>
            با اسکرول ببینید چطور «اجاره ماهانه و زیردامنه پلتفرم» به «دامنه اختصاصی برند و پرداخت یک‌باره» تبدیل می‌شود.
          </p>
        </div>

        <div className="ownership-grid">
          <div className="ownership-left" aria-live="polite">
            <div className="mock-browser">
              <div className="mock-browser-bar" aria-hidden="true">
                <span className="mock-dot" />
                <span className="mock-dot" />
                <span className="mock-dot" />
              </div>
              <div className={owned ? "mock-url owned" : "mock-url"}>
                {owned && (
                  <span className="check-badge" aria-hidden="true">
                    <BadgeCheck size={13} />
                  </span>
                )}
                <span>{current.url}</span>
              </div>

              <div className="bills-row" aria-hidden="true">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className={active >= 1 ? "bill-chip cleared" : "bill-chip"}
                  >
                    ماه {i + 1}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="ownership-steps">
            {steps.map((step, idx) => (
              <div
                key={step.title}
                className={active === idx ? "ownership-step active" : "ownership-step"}
                data-index={idx}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span className="ownership-step-icon">{step.icon}</span>
                  <span className="ownership-step-index">0{idx + 1}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

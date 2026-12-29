"use client";

import { useEffect, useRef, useState } from "react";
import { CreditCard, Globe, ShieldCheck, Sparkles } from "lucide-react";

const steps = [
  {
    index: "01",
    tag: "ریسک اجاره‌ای",
    badge: "زیردامنه پلتفرم",
    title: "زیردامنه اجاره‌ای پلتفرم رقبا",
    desc: "منوی شما روی دامنه پلتفرم است؛ ماهانه اجاره می‌دهید و مالک منو و دامنه نیستید.",
    metric: "مالکیت: پلتفرم",
    icon: <Globe size={19} />,
  },
  {
    index: "02",
    tag: "هزینه پنهان",
    badge: "۱۲ قبض در سال",
    title: "۱۲ قبض ماهانه در سال",
    desc: "هزینه اشتراک ماهانه یا سالانه ادامه دارد؛ حتی در ماه‌های کم‌فروش هم باید بپردازید.",
    metric: "هزینه سالانه: ۲ تا ۷ میلیون+",
    icon: <CreditCard size={19} />,
  },
  {
    index: "03",
    tag: "مالکیت کامل",
    badge: "دامنه اختصاصی شما",
    title: "دامنه اختصاصی برند شما + پرداخت یک‌باره",
    desc: "یک‌بار طراحی می‌کنید، منو روی دامنه خودتان است و ۰ تومان اشتراک ماهانه یا سالانه می‌دهید.",
    metric: "۰ تومان پس از تحویل · دائمی",
    icon: <ShieldCheck size={19} />,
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
      { threshold: 0.45, rootMargin: "-20% 0px -25% 0px" }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className="section ownership-section" id="benefits" aria-label="مقایسه اجاره ماهانه و مالکیت دامنه">
      <span id="ownership" className="anchor-offset" aria-hidden="true" />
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

        <div className="ownership-single">
          <div className="ownership-steps">
            {steps.map((step, idx) => {
              const stateClass =
                idx === active
                  ? "ownership-step is-active"
                  : idx < active
                  ? "ownership-step is-passed"
                  : "ownership-step";

              return (
                <div
                  key={step.title}
                  className={stateClass}
                  data-index={idx}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  style={{ ["--stack-i" as string]: idx }}
                >
                  <div className="ownership-step-top">
                    <span className="ownership-step-icon">{step.icon}</span>
                    <div className="ownership-step-meta">
                      <span className="ownership-step-tag">{step.tag}</span>
                      <span className="ownership-step-index">{step.index}</span>
                    </div>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                  <div className="ownership-step-foot">
                    <span>{step.metric}</span>
                    <span className="ownership-step-badge">{step.badge}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

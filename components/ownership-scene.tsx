"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Check, CreditCard, Globe, ShieldCheck, Sparkles, X } from "lucide-react";

type Tone = "warn" | "amber" | "ok";

const steps: Array<{
  index: string;
  tone: Tone;
  tag: string;
  badge: string;
  title: string;
  desc: string;
  metric: string;
  icon: ReactNode;
  url?: string;
  urlOk?: boolean;
}> = [
  {
    index: "01",
    tone: "warn",
    tag: "ریسک اجاره‌ای",
    badge: "زیردامنه پلتفرم",
    title: "زیردامنه اجاره‌ای پلتفرم رقبا",
    desc: "منوی شما روی دامنه پلتفرم است؛ ماهانه اجاره می‌دهید و مالک منو و دامنه نیستید.",
    metric: "مالکیت: پلتفرم",
    icon: <Globe size={19} />,
    url: "menuchee.ir/cafe-name",
    urlOk: false,
  },
  {
    index: "02",
    tone: "amber",
    tag: "هزینه پنهان",
    badge: "۱۲ قبض در سال",
    title: "۱۲ قبض ماهانه در سال",
    desc: "هزینه اشتراک ماهانه یا سالانه ادامه دارد؛ حتی در ماه‌های کم‌فروش هم باید بپردازید.",
    metric: "هزینه سالانه: ۲ تا ۷ میلیون+",
    icon: <CreditCard size={19} />,
  },
  {
    index: "03",
    tone: "ok",
    tag: "مالکیت کامل",
    badge: "دامنه اختصاصی شما",
    title: "دامنه اختصاصی برند شما + پرداخت یک‌باره",
    desc: "یک‌بار طراحی می‌کنید، منو روی دامنه خودتان است و ۰ تومان اشتراک ماهانه یا سالانه می‌دهید.",
    metric: "۰ تومان پس از تحویل · دائمی",
    icon: <ShieldCheck size={19} />,
    url: "cafe-name.ir",
    urlOk: true,
  },
];

export function OwnershipScene() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const beamRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    stepRefs.current.forEach((el) => {
      if (el) {
        el.style.setProperty("--tilt-x", "0");
        el.style.setProperty("--tilt-y", "0");
      }
    });
  }, [active]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.82;
      const end = -rect.height + vh * 0.22;
      const denom = start - end;
      const p = denom !== 0 ? Math.min(1, Math.max(0, (start - rect.top) / denom)) : 0;
      const travel = Math.max(0, rect.height - 140);

      if (beamRef.current) {
        beamRef.current.style.transform = `translate3d(0, ${(p * travel).toFixed(1)}px, 0)`;
        beamRef.current.style.opacity = p > 0.01 && p < 0.99 ? "1" : "0.35";
      }
      wrap.style.setProperty("--beam", `${(p * 100).toFixed(1)}%`);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (typeof window === "undefined") return;
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const el = stepRefs.current[active];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--tilt-x", (-py * 4.5).toFixed(2));
      el.style.setProperty("--tilt-y", (px * 6).toFixed(2));
    },
    [active]
  );

  const onPointerLeave = useCallback(() => {
    const el = stepRefs.current[active];
    if (el) {
      el.style.setProperty("--tilt-x", "0");
      el.style.setProperty("--tilt-y", "0");
    }
  }, [active]);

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

        <div
          className="ownership-single"
          ref={wrapRef}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
        >
          <div className="ownership-rail" aria-hidden="true">
            <div className="ownership-beam-head" ref={beamRef} />
          </div>

          <div className="ownership-steps">
            {steps.map((step, idx) => {
              const stateClass =
                idx === active ? "is-active" : idx < active ? "is-passed" : "";

              return (
                <div
                  key={step.title}
                  className={`ownership-step ${stateClass}`.trim()}
                  data-index={idx}
                  data-tone={step.tone}
                  style={{ ["--stack-i" as string]: idx }}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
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

                  {step.url && (
                    <div className={step.urlOk ? "ownership-url ok" : "ownership-url warn"}>
                      {step.urlOk ? <Check size={13} /> : <X size={13} />}
                      <span>{step.url}</span>
                      <span className="url-tag">
                        {step.urlOk ? "دامنه متعلق به شما" : "زیردامنه پلتفرم"}
                      </span>
                    </div>
                  )}

                  {idx === 1 && (
                    <div className="ownership-bills" aria-hidden="true">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <span
                          key={i}
                          className={
                            active === 1
                              ? "ob-chip is-billing"
                              : active > 1
                              ? "ob-chip is-cleared"
                              : "ob-chip"
                          }
                          style={{ transitionDelay: `${i * 35}ms` }}
                        >
                          ماه {i + 1}
                        </span>
                      ))}
                    </div>
                  )}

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

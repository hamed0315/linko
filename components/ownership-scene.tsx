"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowDown, BadgeCheck, Check, CreditCard, Globe, ShieldCheck, Sparkles, X } from "lucide-react";

type Tone = "warn" | "amber" | "ok";

type Step = {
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
  bills?: boolean;
  points?: string[];
};

const steps: Step[] = [
  {
    index: "01",
    tone: "warn",
    tag: "ریسک اجاره‌ای",
    badge: "بدون مالکیت دامنه",
    title: "زیردامنه اجاره‌ای پلتفرم رقبا",
    desc: "منوی شما روی دامنه پلتفرم است؛ ماهانه اجاره می‌دهید و مالک منو و دامنه نیستید.",
    metric: "مالکیت: پلتفرم",
    icon: <Globe size={19} />,
    url: "menuchee.ir/cafe-name",
    urlOk: false,
    points: ["پرداخت ماهانه یا سالانه", "وابستگی به پنل پلتفرم"],
  },
  {
    index: "02",
    tone: "amber",
    tag: "هزینه پنهان",
    badge: "هزینه مستمر",
    title: "12 قبض ماهانه در سال",
    desc: "هزینه اشتراک ماهانه یا سالانه ادامه دارد؛ حتی در ماه‌های کم‌فروش هم باید بپردازید.",
    metric: "هزینه سالانه: 2 تا 7 میلیون+",
    icon: <CreditCard size={19} />,
    bills: true,
  },
  {
    index: "03",
    tone: "ok",
    tag: "مالکیت کامل",
    badge: "بدون اشتراک ماهانه",
    title: "دامنه اختصاصی برند شما + پرداخت یک‌باره",
    desc: "یک‌بار طراحی می‌کنید، منو روی دامنه خودتان است و 0 تومان اشتراک ماهانه یا سالانه می‌دهید.",
    metric: "0 تومان پس از تحویل · دائمی",
    icon: <ShieldCheck size={19} />,
    url: "cafe-name.ir",
    urlOk: true,
    points: ["مالکیت دائمی دامنه", "تغییر آنی قیمت"],
  },
];

const TOTAL = "03";

export function OwnershipScene() {
  const [active, setActive] = useState(0);
  const [billCount, setBillCount] = useState(12);
  const [cleared, setCleared] = useState(false);
  const [typedChars, setTypedChars] = useState(12);
  const [stamped, setStamped] = useState(true);

  const activeRef = useRef(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const jumpTo = (idx: number) => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    if (!wrap || !stage) return;
    const stickyTop = window.innerWidth <= 820 ? 70 : 92;
    const rect = wrap.getBoundingClientRect();
    const wrapTop = window.scrollY + rect.top;
    const travel = Math.max(1, rect.height - stage.offsetHeight);
    const targetP = (idx + 0.5) / steps.length;
    window.scrollTo({ top: wrapTop + travel * targetP - stickyTop, behavior: "smooth" });
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const stage = stageRef.current;
      if (!stage) return;

      const rect = wrap.getBoundingClientRect();
      const stickyTop = window.innerWidth <= 820 ? 70 : 92;
      const travel = Math.max(1, rect.height - stage.offsetHeight);
      const p = Math.min(1, Math.max(0, (stickyTop - rect.top) / travel));

      wrap.style.setProperty("--ownership-p", `${(p * 100).toFixed(1)}%`);

      const raw = p * 3;
      const idx = Math.min(2, Math.max(0, Math.floor(raw)));
      const sub = Math.min(1, Math.max(0, raw - idx));

      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
      }

      if (idx === 1) {
        const count = Math.min(12, Math.max(1, Math.ceil(sub * 12)));
        setBillCount(count);
        setCleared(sub > 0.8);
      } else if (idx === 2) {
        setCleared(true);
        const chars = Math.min(12, Math.max(0, Math.ceil(sub * 14)));
        setTypedChars(chars);
        setStamped(sub > 0.28);
      } else {
        setBillCount(12);
        setCleared(false);
        setTypedChars(0);
        setStamped(false);
      }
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

  const step = steps[active];
  const prev = active > 0 ? steps[active - 1] : null;
  const next = active < steps.length - 1 ? steps[active + 1] : null;

  const fullUrl = step.url ?? "";
  const shownUrl =
    active === 2 ? fullUrl.slice(0, Math.max(1, typedChars)) : fullUrl;
  const costMax = Math.max(2, Math.round(2 + (billCount / 12) * 5));

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * 100;
    const my = ((e.clientY - r.top) / r.height) * 100;
    el.style.setProperty("--mx", `${mx.toFixed(1)}%`);
    el.style.setProperty("--my", `${my.toFixed(1)}%`);
  };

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

        <div className="ov-wrap" ref={wrapRef}>
          <div className="ov-stage" ref={stageRef}>
            <div className="ov-deck">
              <div className="ov-rail-steps" role="tablist" aria-label="مراحل مقایسه">
                <span className="ov-rail-track" aria-hidden="true"><i /></span>
                {steps.map((s, i) => (
                  <button
                    key={s.index}
                    type="button"
                    role="tab"
                    aria-selected={active === i}
                    className={active === i ? "ov-rail-btn is-active" : "ov-rail-btn"}
                    data-tone={s.tone}
                    onClick={() => jumpTo(i)}
                  >
                    <span dir="ltr">{s.index}</span>
                  </button>
                ))}
              </div>

              <div className="ov-shell">
                {prev && (
                  <div className="ov-layer ov-prev" data-tone={prev.tone} aria-hidden="true" />
                )}

                <article
                  key={step.index}
                  className="ov-card"
                  data-tone={step.tone}
                  onPointerMove={handleMove}
                >
                  <span className="ov-big ov-st" style={{ ["--st" as string]: 0 }} aria-hidden="true">
                    {step.index}
                  </span>

                  <div className="ov-top ov-st" style={{ ["--st" as string]: 1 }}>
                    <div className="ov-top-right">
                      <span className="ov-icon">{step.icon}</span>
                      <span className="ov-tag">{step.tag}</span>
                    </div>
                    <span className="ov-step-badge">
                      مرحله <b dir="ltr">{step.index}</b> از <b dir="ltr">{TOTAL}</b>
                    </span>
                  </div>

                  <h3 className="ov-st" style={{ ["--st" as string]: 2 }}>{step.title}</h3>
                  <p className="ov-st" style={{ ["--st" as string]: 3 }}>{step.desc}</p>

                  {step.url && (
                    <div
                      className={`${step.urlOk ? "ov-url ok" : "ov-url warn"} ov-st`}
                      style={{ ["--st" as string]: 4 }}
                    >
                      {step.urlOk ? <Check size={13} /> : <X size={13} />}
                      <span dir="ltr">
                        {shownUrl}
                        {step.urlOk && typedChars < fullUrl.length && (
                          <i className="ov-caret" aria-hidden="true" />
                        )}
                      </span>
                      <span className="ov-url-tag">
                        {step.urlOk ? "دامنه متعلق به شما" : "زیردامنه پلتفرم"}
                      </span>
                    </div>
                  )}

                  {step.points && (
                    <ul className="ov-points ov-st" style={{ ["--st" as string]: 5 }}>
                      {step.points.map((pt) => (
                        <li key={pt}>
                          {step.urlOk ? <Check size={13} /> : <X size={13} />} {pt}
                        </li>
                      ))}
                    </ul>
                  )}

                  {step.bills && (
                    <div className="ov-bills-wrap ov-st" style={{ ["--st" as string]: 5 }}>
                      <div className="ov-bills" aria-hidden="true">
                        {Array.from({ length: 12 }).map((_, i) => {
                          const isStamped = i < billCount;
                          const isCleared = cleared;
                          return (
                            <span
                              key={i}
                              className={
                                isCleared
                                  ? "ov-chip is-cleared"
                                  : isStamped
                                  ? "ov-chip is-stamped"
                                  : "ov-chip"
                              }
                              style={{ transitionDelay: `${i * 26}ms` }}
                            >
                              ماه {i + 1}
                            </span>
                          );
                        })}
                      </div>
                      <div className="ov-cost-meter">
                        <div className="ov-cost-head">
                          <span>شمارش قبض سالانه</span>
                          <b dir="ltr">{billCount} / 12</b>
                        </div>
                        <div className="ov-cost-track">
                          <i style={{ width: `${(billCount / 12) * 100}%` }} />
                        </div>
                        <div className="ov-cost-foot">
                          <span>هزینه تقریبی سالانه</span>
                          <b>{costMax}+ میلیون تومان</b>
                        </div>
                      </div>
                    </div>
                  )}

                  {active === 2 && (
                    <>
                      <div className="ov-wave-clear ov-st" style={{ ["--st" as string]: 5 }} aria-hidden="true">
                        {Array.from({ length: 12 }).map((_, i) => (
                          <span key={i} style={{ animationDelay: `${i * 34}ms` }}>
                            {i + 1}
                          </span>
                        ))}
                      </div>

                      <div
                        className={stamped ? "ov-stamp is-stamped" : "ov-stamp"}
                        aria-hidden="true"
                      >
                        <BadgeCheck size={16} />
                        <span>مالکیت دائمی · 0 تومان</span>
                      </div>
                    </>
                  )}

                  <div className="ov-foot ov-st" style={{ ["--st" as string]: 6 }}>
                    <span className="ov-metric">{step.metric}</span>
                    <span className="ov-badge">{step.badge}</span>
                  </div>
                </article>

                {next && (
                  <div className="ov-layer ov-next" data-tone={next.tone} aria-hidden="true">
                    <span className="ov-big">{next.index}</span>
                  </div>
                )}

                {next && (
                  <button
                    type="button"
                    className="ov-next-pill"
                    data-tone={next.tone}
                    onClick={() => jumpTo(active + 1)}
                  >
                    <span>مرحله بعد:</span>
                    <b dir="ltr">{next.index}</b>
                    <span>{next.tag}</span>
                    <ArrowDown size={13} />
                  </button>
                )}
              </div>

              <div className="ov-progress" aria-hidden="true"><i /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Check, CreditCard, Globe, ShieldCheck, Sparkles, X } from "lucide-react";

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
};

const steps: Step[] = [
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
    bills: true,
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
  const activeRef = useRef(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const beamRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const stage = stageRef.current;
      const shell = shellRef.current;
      if (!stage || !shell) return;

      const rect = wrap.getBoundingClientRect();
      const stickyTop = window.innerWidth <= 820 ? 72 : 96;
      const stageH = stage.offsetHeight || 1;
      const total = Math.max(1, rect.height - stageH);
      const p = Math.min(1, Math.max(0, (stickyTop - rect.top) / total));

      wrap.style.setProperty("--ownership-p", `${(p * 100).toFixed(1)}%`);

      if (beamRef.current) {
        const travel = Math.max(0, shell.offsetHeight - 120);
        beamRef.current.style.transform = `translate3d(0, ${(p * travel).toFixed(1)}px, 0)`;
      }

      const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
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

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--tilt-x", (-py * 3).toFixed(2));
    el.style.setProperty("--tilt-y", (px * 4).toFixed(2));
  };

  const handleLeave = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--tilt-x", "0");
    el.style.setProperty("--tilt-y", "0");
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
              <div className="ov-rail" aria-hidden="true">
                <div className="ov-beam" ref={beamRef} />
              </div>

              <div className="ov-shell" ref={shellRef}>
                {prev && (
                  <div className="ov-layer ov-prev" data-tone={prev.tone} aria-hidden="true">
                    <span className="ov-big">{prev.index}</span>
                  </div>
                )}

                <article
                  key={step.index}
                  className="ov-card"
                  data-tone={step.tone}
                  onPointerMove={handleMove}
                  onPointerLeave={handleLeave}
                >
                  <span className="ov-big" aria-hidden="true">{step.index}</span>

                  <div className="ov-top">
                    <span className="ov-icon">{step.icon}</span>
                    <div className="ov-top-meta">
                      <span className="ov-tag">{step.tag}</span>
                      <span className="ov-step">مرحله {step.index} از ۰۳</span>
                    </div>
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>

                  {step.url && (
                    <div className={step.urlOk ? "ov-url ok" : "ov-url warn"}>
                      {step.urlOk ? <Check size={13} /> : <X size={13} />}
                      <span dir="ltr">{step.url}</span>
                      <span className="ov-url-tag">{step.urlOk ? "دامنه متعلق به شما" : "زیردامنه پلتفرم"}</span>
                    </div>
                  )}

                  {step.bills && (
                    <div className="ov-bills" aria-hidden="true">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <span
                          key={i}
                          className="ov-chip"
                          style={{ animationDelay: `${i * 32}ms` }}
                        >
                          ماه {i + 1}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="ov-foot">
                    <span>{step.metric}</span>
                    <span className="ov-badge">{step.badge}</span>
                  </div>
                </article>

                {next && (
                  <div className="ov-layer ov-next" data-tone={next.tone} aria-hidden="true">
                    <span className="ov-big">{next.index}</span>
                    <div className="ov-next-peek">
                      <span>مرحله بعد</span>
                      <b>{next.index}</b>
                      <span>{next.tag}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="ov-progress" aria-hidden="true"><i /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

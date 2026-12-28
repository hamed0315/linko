
"use client";
import { useEffect } from "react";

export function ScrollSkate() {
  useEffect(() => {
    const bar = document.createElement("div");
    bar.className = "skate-progress";
    document.body.appendChild(bar);

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        const p = max > 0 ? h.scrollTop / max : 0;
        bar.style.transform = `scaleX(${p})`;

        // پارالاکس ملایم روی عکس هیرو
        const hero = document.querySelector<HTMLElement>(".hero-photo");
        if (hero) {
          const y = Math.min(window.scrollY * 0.08, 40);
          hero.style.transform = `translate3d(0, ${y}px, 0)`;
        }
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      bar.remove();
    };
  }, []);
  return null;
}

"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Scroll-linked fill for an element: how many px of it lie above a "reading line"
 * (a fixed fraction of the viewport height). Smoothed per frame so it eases instead of jumping.
 * Returns `null` until mounted, and `Infinity` when the user prefers reduced motion (show everything).
 */
export function useScrollFill<T extends HTMLElement>(readingLine = 0.6) {
  const ref = useRef<T>(null);
  const [fill, setFill] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, cur = -1, last = 0;

    const target = () => {
      const r = el.getBoundingClientRect();
      return Math.min(r.height, Math.max(0, window.innerHeight * readingLine - r.top));
    };
    const tick = (now: number) => {
      const t = target();
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1;
      last = now;
      cur = cur < 0 ? t : cur + (t - cur) * (1 - Math.exp(-dt / 0.08)); // ~0.2 s to settle
      if (Math.abs(t - cur) < 0.5) cur = t;
      setFill(cur);
      raf = cur === t ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
    const start = () => {
      cancelAnimationFrame(raf); raf = 0;
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      if (reduce.matches) { setFill(Infinity); return; }
      cur = -1;
      window.addEventListener("scroll", kick, { passive: true });
      window.addEventListener("resize", kick);
      kick();
    };
    start();
    reduce.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      reduce.removeEventListener("change", start);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [readingLine]);

  return [ref, fill] as const;
}

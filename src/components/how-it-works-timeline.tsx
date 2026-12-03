"use client";
/* eslint-disable @next/next/no-img-element */
import { useLayoutEffect, useRef, useState } from "react";
import { useScrollFill } from "@/lib/use-scroll-fill";
import { tones } from "@/lib/tones";

const t = tones.dark;
const HEIGHT = 759; // desktop (1440+): Figma's absolute layout
const CARD_STEP = 277;
const DOT_TOPS = [40, 317, 594]; // from Figma; dots are 18px
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

type Step = { label: string; title: string; body: string };

/**
 * How it works timeline. The orange line fills top → bottom as the timeline scrolls past 60% of the
 * viewport height. Each dot turns orange (with glow) when the line reaches its centre, and its card
 * fades in and rises 24px. Reduced motion, and the server render, show the finished state.
 * Desktop uses Figma's absolute layout; below 1440 the cards stack in normal flow with the line on the left,
 * so the line length and dot positions are measured rather than fixed.
 */
export function HowItWorksTimeline({ steps }: { steps: Step[] }) {
  const [ref, fill] = useScrollFill<HTMLDivElement>(0.6);
  const dots = useRef<(HTMLDivElement | null)[]>([]);
  const [geo, setGeo] = useState({ height: HEIGHT, dotTops: DOT_TOPS });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const top = el.getBoundingClientRect().top;
      setGeo({ height: el.offsetHeight, dotTops: dots.current.map((d, i) => (d ? d.getBoundingClientRect().top - top : DOT_TOPS[i])) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  const settled = fill === null || fill === Infinity; // static: server render / reduced motion
  const filled = settled ? geo.height : Math.min(geo.height, fill);
  const active = (i: number) => settled || filled >= geo.dotTops[i] + 9;
  const trans = (props: string) => (settled ? "none" : props);

  return (
    <div ref={ref} className="relative flex w-full flex-col gap-[24px] pl-[44px] md:pl-[72px] dt:block dt:h-[759px] dt:w-[1120px] dt:pl-0">
      <div className={`absolute left-[15px] top-0 h-full w-[3px] md:left-[23px] dt:left-[39px] ${t.divider}`} />
      <div
        className="absolute left-[15px] top-0 h-full w-[3px] origin-top bg-orange-500 md:left-[23px] dt:left-[39px]"
        style={{ transform: `scaleY(${filled / geo.height})` }}
      />
      {steps.map((s, i) => (
        <div key={s.label} className="relative dt:absolute dt:left-0 dt:top-[var(--step-top)] dt:w-full" style={{ "--step-top": `${i * CARD_STEP}px` } as React.CSSProperties}>
          <div
            className={`flex flex-col gap-[12px] px-[24px] py-[24px] md:px-[32px] md:py-[28px] dt:ml-[120px] dt:w-[1000px] dt:px-[40px] dt:py-[36px] ${t.card}`}
            style={{
              opacity: active(i) ? 1 : 0,
              transform: `translateY(${active(i) ? 0 : 24}px)`,
              transition: trans(`opacity 600ms ${EASE}, transform 700ms ${EASE}`),
            }}
          >
            <p className={`text-eyebrow ${t.eyebrow}`}>{s.label}</p>
            <h3 className={`text-h2 ${t.cardHeading}`}>{s.title}</h3>
            <p className={`text-body-lg dt:w-[920px] ${t.cardBody}`}>{s.body}</p>
          </div>
          {/* dot: on the line, level with the card's eyebrow */}
          <div
            ref={(d) => { dots.current[i] = d; }}
            className="absolute left-[-36.5px] top-[28px] size-[18px] md:left-[-56.5px] md:top-[32px] dt:left-[31.5px] dt:top-[40px]"
          >
            {/* inactive: grey dot */}
            <span
              className="absolute inset-0 rounded-full border-2 border-navy-300 bg-navy-500"
              style={{ opacity: active(i) ? 0 : 1, transition: trans(`opacity 400ms ${EASE}`) }}
            />
            {/* active: Figma's orange dot with its glow */}
            <div
              className="absolute inset-[-88.89%]"
              style={{
                opacity: active(i) ? 1 : 0,
                transform: `scale(${active(i) ? 1 : 0.6})`,
                transition: trans(`opacity 400ms ${EASE}, transform 500ms ${EASE}`),
              }}
            >
              <img src="/img/timeline-dot.svg" alt="" className="block size-full max-w-none" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

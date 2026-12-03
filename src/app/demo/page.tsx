import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { SectionWaves } from "@/components/section-waves";
import { TallyForm } from "@/components/tally-form";
import { TrackView } from "@/components/click-tracker";
import { tones } from "@/lib/tones";
import { DEMO_WAVES as W } from "@/lib/demo-waves";

export const metadata: Metadata = { title: "Book a demo · Tessra" };

const dark = tones.dark;
const light = tones.light;

/* New page (not in Figma), built from the shared parts: hero (dark) → form (light) → footer. */
export default function DemoPage() {
  return (
    <>
      <TrackView event="early_access_view" />
      <main>
        <header className={`relative flex flex-col items-start gap-[20px] overflow-hidden ${dark.section.alt} px-[24px] pb-[64px] pt-[64px] md:px-[40px] md:pb-[96px] md:pt-[112px] dt:px-[80px] dt:pb-[140px] dt:pt-[160px] md:gap-[28px]`}>
          <SectionWaves top={W.start} bottom={W.heroEnd} />
          <p className={`relative text-eyebrow-lg ${dark.eyebrow}`}>Book a demo</p>
          <h1 className={`relative w-full max-w-[980px] text-page-title ${dark.heading}`}>See how Tessra fits your fleet</h1>
          <p className={`relative w-full max-w-[760px] text-body-xl ${dark.body}`}>
            Tessra isn’t available yet — we’re building it with fleets like yours. Book a 20-minute call with our team, tell us about your routes, and we’ll show you where Tessra is heading.
          </p>
        </header>
        <section className={`relative flex flex-col items-center gap-[32px] overflow-hidden ${light.section.alt} px-[24px] md:px-[40px] dt:px-[80px] py-[72px] md:py-[96px] dt:py-[120px] md:gap-[40px]`}>
          <SectionWaves top={W.heroEnd} bottom={W.formEnd} />
          <div className="relative flex w-full max-w-[680px] flex-col items-center gap-[16px] text-center md:gap-[20px]">
            <h2 className={`text-display ${light.heading}`}>You’re early.</h2>
            <p className={`text-body-lg ${light.body}`}>Leave your details and we’ll get back to you to set up a call.</p>
          </div>
          <TallyForm
            form="demo"
            title="Book a demo form"
            track="demo_form_submit"
            className="relative w-full max-w-[680px]"
            embedUrl="https://tally.so/embed/kb6WMj?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1"
          />
        </section>
      </main>
      <Footer waveTop={W.formEnd} waveBottom={W.footerEnd} />
    </>
  );
}

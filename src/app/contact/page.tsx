import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { SectionWaves } from "@/components/section-waves";
import { TallyForm } from "@/components/tally-form";
import { tones } from "@/lib/tones";
import { CONTACT_WAVES as W } from "@/lib/contact-waves";

export const metadata: Metadata = { title: "Contact · Tessra" };

const t = tones.light;

/* Figma frame 1:356 draws this section dark; it is light (approved 2026-12-02) because the Tally form has navy text on a transparent background. Contact (light) → footer (dark). */
export default function ContactPage() {
  return (
    <>
      <main>
        <section className={`relative flex flex-col items-start gap-[48px] overflow-hidden ${t.section.alt} px-[24px] py-[64px] md:px-[40px] md:py-[96px] dt:flex-row dt:gap-[80px] dt:px-[80px] dt:py-[140px]`}>
          <SectionWaves top={W.start} bottom={W.contactEnd} />
          <div className="relative flex w-full max-w-[640px] shrink-0 flex-col items-start gap-[20px] md:gap-[28px] dt:w-[520px]">
            <p className={`text-eyebrow-lg ${t.eyebrow}`}>Contact</p>
            <h1 className={`text-page-title ${t.heading}`}>Talk to us</h1>
            <p className={`text-body-xl ${t.body}`}>
              Send us a few of your routes or a question about your fleet. We’ll come back to you with a first read on which drivetrain fits each one.
            </p>
            <dl className="flex flex-col gap-[20px] pt-[20px]">
              <div className="flex flex-col gap-[4px]">
                <dt className={`text-eyebrow ${t.data}`}>Based in</dt>
                <dd className={`text-label-lg ${t.heading}`}>Munich, Germany</dd>
              </div>
              <div className="flex flex-col gap-[4px]">
                <dt className={`text-eyebrow ${t.data}`}>Part of</dt>
                <dd className={`text-label-lg ${t.heading}`}>Deep Dive, Strascheg Center for Entrepreneurship (HM)</dd>
              </div>
            </dl>
          </div>
          <div className="relative w-full dt:w-auto">
            <TallyForm
              form="contact"
              title="Contact form"
              track="contact_form_submit"
              className="w-full dt:w-[680px]"
              embedUrl="https://tally.so/embed/aOYDO2?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1"
            />
          </div>
        </section>
      </main>
      <Footer waveTop={W.contactEnd} waveBottom={W.footerEnd} />
    </>
  );
}

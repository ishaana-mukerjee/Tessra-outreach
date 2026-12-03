import { Footer } from "./footer";
import { SectionWaves, type WavePoint } from "./section-waves";
import { tones } from "@/lib/tones";

const dark = tones.dark;
const light = tones.light;

export type LegalSection = { heading: string; lines: React.ReactNode[] };

/**
 * Shared layout for /impressum and /datenschutz (Figma frames 1:414 and 1:488):
 * dark header → light body → dark footer. `children` render at the bottom of the body.
 * waves: [top of header, header → body, body → footer, footer bottom].
 */
export function LegalPage({
  title,
  intro,
  sections,
  waves,
  children,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
  waves: [WavePoint, WavePoint, WavePoint, WavePoint];
  children?: React.ReactNode;
}) {
  const [start, headerEnd, bodyEnd, footerEnd] = waves;
  return (
    <>
      <main>
        <header className={`relative flex flex-col items-start gap-[16px] overflow-hidden ${dark.section.alt} px-[24px] pb-[48px] pt-[64px] md:gap-[20px] md:px-[40px] md:pb-[64px] md:pt-[96px] dt:px-[80px] dt:pb-[80px] dt:pt-[140px]`}>
          <SectionWaves top={start} bottom={headerEnd} />
          <p className={`relative text-eyebrow-lg ${dark.eyebrow}`}>Legal</p>
          <h1 className={`relative text-page-title-sm ${dark.heading}`}>{title}</h1>
          <p className={`relative w-full max-w-[760px] text-body-lg ${dark.body}`}>{intro}</p>
        </header>
        <section className={`relative flex flex-col items-start gap-[32px] overflow-hidden ${light.section.base} px-[24px] pb-[72px] pt-[48px] md:gap-[40px] md:px-[40px] md:pb-[96px] md:pt-[64px] dt:px-[80px] dt:pb-[120px] dt:pt-[80px]`}>
          <SectionWaves top={headerEnd} bottom={bodyEnd} />
          {sections.map((s) => (
            <div key={s.heading} className="relative flex w-full max-w-[760px] flex-col gap-[10px]">
              <h2 className={`text-h3-lg ${light.heading}`}>{s.heading}</h2>
              <div className={`text-body-lg break-words ${light.body}`}>
                {s.lines.map((l, i) => (
                  <p key={i}>{l}</p>
                ))}
              </div>
            </div>
          ))}
          {children && <div className="relative mt-[24px] w-full md:mt-[40px]">{children}</div>}
        </section>
      </main>
      <Footer waveTop={bodyEnd} waveBottom={footerEnd} />
    </>
  );
}

import { PrimaryButton } from "./button";
import { SectionWaves, type WavePoint } from "./section-waves";
import { tones, type Tone } from "@/lib/tones";

/**
 * "See your routes checked." closing band. Home uses it dark ("Contact" → /contact);
 * /team uses it light, because its section above is dark ("Book a demo" → /demo, as in the Figma Team frame).
 */
export function FinalCta({
  tone,
  waveTop,
  waveBottom,
  label = "Contact",
  href = "/contact",
  track,
}: {
  tone: Tone;
  waveTop: WavePoint;
  waveBottom: WavePoint;
  label?: string;
  href?: string;
  /** Tracking tag, e.g. "home_closing_contact". */
  track: string;
}) {
  const t = tones[tone];
  const bg = tone === "dark" ? t.section.alt : t.section.base;
  return (
    <section className={`relative flex flex-col items-center gap-[24px] overflow-hidden ${bg} px-[24px] py-[72px] text-center md:px-[40px] md:py-[96px] dt:px-[80px] dt:py-[120px]`}>
      <SectionWaves top={waveTop} bottom={waveBottom} />
      <h2 className={`text-display relative dt:whitespace-nowrap ${t.heading}`}>See your routes checked.</h2>
      <p className={`text-body-lg relative dt:whitespace-nowrap ${t.body}`}>Send us a few routes and we’ll show you which drivetrain fits each one.</p>
      <div className="relative py-[12px] md:px-[24px]">
        <PrimaryButton href={href} track={track}>{label}</PrimaryButton>
      </div>
    </section>
  );
}

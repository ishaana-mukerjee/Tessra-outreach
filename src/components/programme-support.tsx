/* eslint-disable @next/next/no-img-element */
import { tones, type Tone } from "@/lib/tones";

/**
 * Programme support band, moved out of the footer (approved design change). Not used on Home.
 * Meant for /impressum. The logos always sit on a white panel, because they are drawn for white.
 */
export function ProgrammeSupport({ tone = "light" }: { tone?: Tone }) {
  const t = tones[tone];
  return (
    <div className="flex w-full flex-col gap-[24px]">
      <h2 className={`text-h2 ${t.heading}`}>Programme support</h2>
      <p className={`text-body-lg ${t.body}`}>
        Tessra is being developed within the Deep Dive programme at the Strascheg Center for Entrepreneurship (Munich University of Applied Sciences) and the EIT Urban Mobility Innovation &amp; Entrepreneurship Fellowship.
      </p>
      <div className={`flex w-full flex-col items-center justify-center gap-[32px] rounded-[12px] bg-white px-[24px] py-[32px] dt:flex-row dt:gap-[64px] dt:px-0 ${tone === "light" ? `border ${t.border}` : ""}`}>
        <img src="/img/logo-hm.png" alt="Hochschule München" className="h-[56px] w-[152px] object-contain md:h-[66px] md:w-[180px]" />
        <img src="/img/logo-strascheg-center.png" alt="Strascheg Center for Entrepreneurship" className="h-[60px] w-[203px] object-contain md:h-[72px] md:w-[243px]" />
        <img src="/img/logo-eit-urban-mobility-eu.png" alt="EIT Urban Mobility Academy · Co-funded by the European Union" className="h-auto w-full max-w-[600px] object-contain dt:h-[78px] dt:w-[600px]" />
      </div>
    </div>
  );
}

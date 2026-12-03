import Link from "next/link";
import { Logo } from "./logo";
import { SectionWaves, type WavePoint } from "./section-waves";
import { tones } from "@/lib/tones";
import { trackAttrs } from "@/lib/track";

const t = tones.dark;
const colHead = `text-eyebrow ${t.data}`;
/* Links get 12px vertical padding below 1440 (44px tap targets); desktop keeps Figma's 12px gaps. */
const plain = `py-[12px] text-small dt:py-0 ${t.heading}`;
const underlined = `${plain} underline`;

/** Shared footer (dark). waveTop must equal the wave point at the bottom of the section above it. */
export function Footer({ waveTop, waveBottom }: { waveTop: WavePoint; waveBottom: WavePoint }) {
  return (
    <footer className={`relative flex flex-col gap-[40px] overflow-hidden ${t.section.base} px-[24px] pb-[64px] pt-[56px] md:gap-[48px] md:px-[40px] md:pb-[96px] md:pt-[64px] dt:px-[80px] dt:pb-[120px]`}>
      <SectionWaves top={waveTop} bottom={waveBottom} />
      <div className="relative flex w-full flex-wrap items-start gap-x-[32px] gap-y-[32px] md:gap-x-[64px] dt:flex-nowrap dt:gap-[80px]">
        <div className="flex w-full flex-col gap-[12px] dt:w-auto dt:min-w-px dt:flex-1">
          <Logo gap={12} tracking={false} />
          <p className={`text-small ${t.data}`}>The neutral bridge for zero-emission trucks.</p>
        </div>
        <div className="flex shrink-0 flex-col whitespace-nowrap dt:gap-[12px]">
          <p className={`${colHead} mb-[4px] dt:mb-0`}>Product</p>
          <Link href="/#how-it-works" className={plain} {...trackAttrs("footer_how-it-works")}>How it works</Link>
          <Link href="/#who-its-for" className={plain} {...trackAttrs("footer_who-its-for")}>Who it’s for</Link>
          <Link href="/#product-video" className={plain} {...trackAttrs("footer_product-video")}>Product video</Link>
        </div>
        <div className="flex shrink-0 flex-col whitespace-nowrap dt:gap-[12px]">
          <p className={`${colHead} mb-[4px] dt:mb-0`}>Company</p>
          <Link href="/team" className={underlined} {...trackAttrs("footer_our-team")}>Our team</Link>
          <Link href="/contact" className={underlined} {...trackAttrs("footer_contact")}>Contact</Link>
        </div>
        <div className="flex shrink-0 flex-col whitespace-nowrap dt:gap-[12px]">
          <p className={`${colHead} mb-[4px] dt:mb-0`}>Legal</p>
          <Link href="/impressum" className={underlined} {...trackAttrs("footer_impressum")}>Legal notice</Link>
          <Link href="/datenschutz" className={underlined} {...trackAttrs("footer_datenschutz")}>Privacy policy</Link>
        </div>
      </div>
      <div className={`relative flex w-full border-t ${t.border} pt-[24px]`}>
        <p className={`text-caption ${t.data}`}>© 2026 Tessra · Munich, Germany</p>
      </div>
    </footer>
  );
}

/* eslint-disable @next/next/no-img-element */
/** Logo mark + "Tessra" wordmark. In Figma the footer copy has 0 letter spacing; the nav copy has -2%. */
export function Logo({ gap = 10, tracking = true }: { gap?: number; tracking?: boolean }) {
  return (
    <span className="flex items-center" style={{ gap }}>
      <img src="/img/tessra-mark.svg" alt="" width={32} height={27} className="block h-[27px] w-[32px]" />
      <span className="text-wordmark text-white" style={tracking ? undefined : { letterSpacing: 0 }}>
        Tessra
      </span>
    </span>
  );
}

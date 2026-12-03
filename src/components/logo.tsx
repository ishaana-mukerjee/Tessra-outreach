/* eslint-disable @next/next/no-img-element */
/**
 * Logo mark + "Tessra" wordmark (nav and footer), Figma's logo lockup (Tessra-prototype, "tessra logo" 12:286): the
 * capital T is as tall as the mark, its baseline sits on the mark's bottom edge, 3px apart (Figma's 90 / 850 of the
 * mark height), no letter spacing. Mark 27px from 768px up, 24px below (so it fits beside "Book a demo" at 375);
 * the text scales with it (text-wordmark-lockup in globals.css).
 */
export function Logo() {
  return (
    <span className="flex items-baseline gap-[3px]">
      <img src="/img/tessra-mark.svg" alt="" width={32} height={27} className="block h-[24px] w-[28.44px] md:h-[27px] md:w-[32px]" />
      <span className="text-wordmark-lockup text-white">Tessra</span>
    </span>
  );
}

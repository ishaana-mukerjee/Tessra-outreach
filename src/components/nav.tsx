import Link from "next/link";
import { Logo } from "./logo";
import { GhostButton, PrimaryButton } from "./button";
import { NavMenu } from "./nav-menu";
import { trackAttrs } from "@/lib/track";

/**
 * Site-wide nav (rendered once in the root layout). 80px tall from 768px up (hero.tsx's navOffset relies on that);
 * 64px on mobile, where "Our team" moves into the hamburger and "Book a demo" stays in the bar.
 * The bottom rule is an inset shadow, not a border, so all items centre on the full height.
 */
export function Nav() {
  return (
    <header className="sticky top-0 z-50 flex h-[64px] items-center justify-between bg-navy-800 px-[24px] shadow-[inset_0_-1px_0_0_#232a54] md:h-[80px] md:px-[40px] dt:px-[80px]">
      <Link href="/" aria-label="Tessra home" className="flex h-[44px] items-center" {...trackAttrs("nav_logo")}>
        <Logo gap={10} />
      </Link>
      <nav className="flex items-center gap-[8px] md:gap-[16px]">
        <GhostButton href="/team" size="s" track="nav_our-team" className="max-md:hidden">
          Our team
        </GhostButton>
        <PrimaryButton href="/demo" size="s" track="nav_book-demo" className="max-md:h-[44px] max-md:px-[16px]">
          Book a demo
        </PrimaryButton>
        <NavMenu />
      </nav>
    </header>
  );
}

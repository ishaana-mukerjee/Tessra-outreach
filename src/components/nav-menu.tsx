"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ghostButtonClass } from "./button";
import { trackAttrs } from "@/lib/track";

/**
 * Mobile (< 768px) hamburger and its dropdown: "Our team" only, as a full-width ghost button (same style as the
 * desktop nav's). "Book a demo" isn't repeated here; it stays visible in the bar next to the hamburger (nav.tsx).
 */
export function NavMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState(pathname);
  if (pathname !== menuPath) {
    // closes the menu after navigation (state adjusted during render, React's pattern for this)
    setMenuPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="nav-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className="flex size-[44px] items-center justify-center rounded-[8px] border border-white/30 active:bg-white/10"
        {...trackAttrs("nav_menu")}
      >
        <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden className="text-white">
          {open ? (
            <path d="M3 0.5 L17 13.5 M17 0.5 L3 13.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          ) : (
            <path d="M1 1 H19 M1 7 H19 M1 13 H19" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          )}
        </svg>
      </button>
      {open && (
        <div id="nav-menu" className="absolute inset-x-0 top-full flex flex-col border-b border-navy-700 bg-navy-800 px-[24px] pb-[24px] pt-[16px] shadow-[0_12px_24px_rgba(0,0,0,0.35)]">
          <Link href="/team" onClick={() => setOpen(false)} className={`${ghostButtonClass("m")} w-full`} {...trackAttrs("nav-menu_our-team")}>
            Our team
          </Link>
        </div>
      )}
    </div>
  );
}

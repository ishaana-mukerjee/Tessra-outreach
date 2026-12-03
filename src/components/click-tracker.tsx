"use client";
import { useEffect, useRef } from "react";
import { initAnalytics, track, trackClick } from "@/lib/track";

/** Starts PostHog, and holds one document-level click listener (rendered once in layout.tsx) that routes every [data-track] click to track(). */
export function ClickTracker() {
  useEffect(() => {
    initAnalytics();
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-track]");
      if (el) trackClick(el);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

/** Fires a page-view style event once when the page mounts (e.g. early_access_view on /demo). */
export function TrackView({ event }: { event: string }) {
  const fired = useRef(false); // React dev mode runs effects twice; count the view once
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    track(event);
  }, [event]);
  return null;
}

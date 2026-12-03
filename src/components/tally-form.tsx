"use client";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { track, trackAttrs } from "@/lib/track";
import { tones } from "@/lib/tones";

const EMBED_JS = "https://tally.so/widgets/embed.js";
const UTM = ["utm_source", "utm_medium", "utm_campaign"] as const;
const noSubscribe = () => () => {};
/**
 * Tally draws a progress-bar track (4px, grey) 10px from the top of the form; the first label starts 53px down.
 * The top CROP px of the iframe are clipped to hide it. If the progress bar is switched off in Tally,
 * set this to 0, or the first label gets clipped.
 */
const CROP = 40;

declare global {
  interface Window {
    Tally?: { loadEmbeds: () => void };
  }
}

/** Loads Tally's embed script once; it sizes every iframe[data-tally-src] to its form (dynamicHeight=1). */
function loadTally() {
  if (window.Tally) return window.Tally.loadEmbeds();
  if (document.querySelector(`script[src="${EMBED_JS}"]`)) return; // loading; it runs loadEmbeds itself
  const s = document.createElement("script");
  s.src = EMBED_JS;
  s.async = true;
  s.onload = () => window.Tally?.loadEmbeds();
  document.head.appendChild(s);
}

/**
 * Tally form embed, inside a light-tone card (white, border, soft shadow, 16px radius; approved 2026-12-02).
 * The form's background is transparent, so it sits on the card. Hidden fields: source=<form> plus utm_source / utm_medium / utm_campaign
 * copied from the page URL when present. On Tally's "Tally.FormSubmitted" message it fires
 * form_submit { form, tag, location, formId } through track(). See CLAUDE.md, "Tracking" and "Tally forms".
 */
export function TallyForm({
  embedUrl,
  form,
  title,
  track: tag,
  className = "",
}: {
  /** Tally embed URL including its display options (alignLeft, hideTitle, transparentBackground, dynamicHeight). */
  embedUrl: string;
  /** Form name sent as the `source` hidden field and in form_submit. */
  form: "demo" | "contact";
  title: string;
  /** Tracking tag, e.g. "demo_form_submit". */
  track: string;
  className?: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  // The page's query string (for the UTMs) only exists on the client; the server render has no iframe.
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => null);
  const src = useMemo(() => {
    if (search === null) return null;
    const url = new URL(embedUrl);
    url.searchParams.set("source", form);
    const page = new URLSearchParams(search);
    UTM.forEach((k) => {
      const v = page.get(k);
      if (v) url.searchParams.set(k, v);
    });
    return url.toString();
  }, [embedUrl, form, search]);

  useEffect(() => {
    if (src) loadTally();
  }, [src]);

  useEffect(() => {
    let sent = false;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://tally.so" || e.source !== frame.current?.contentWindow) return;
      let data: { event?: string; payload?: { formId?: string } } | null = null;
      try {
        data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (data?.event !== "Tally.FormSubmitted" || sent) return;
      sent = true; // one event per page view, even if Tally repeats the message
      const i = tag.lastIndexOf("_");
      track("form_submit", { form, tag, location: tag.slice(0, i), formId: data.payload?.formId });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [form, tag]);

  return (
    <div className={`overflow-hidden rounded-[16px] p-[20px] md:p-[32px] dt:p-[40px] ${tones.light.card} ${className}`}>
      <div className="overflow-hidden">
        {src && (
          <iframe
            ref={frame}
            data-tally-src={src}
            loading="lazy"
            width="100%"
            height="400"
            title={title}
            className="block w-full border-0"
            style={{ marginTop: -CROP }}
            {...trackAttrs(tag)}
          />
        )}
      </div>
    </div>
  );
}

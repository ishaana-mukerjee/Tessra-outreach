"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { track, trackAttrs } from "@/lib/track";

/**
 * The video opens with a fade from black (0–0.43s) and ends on the navy logo card. Looping straight back to frame 0
 * would flash black, so while currentTime < BLACK_END the video is hidden and the player's backdrop shows instead.
 * VIDEO_NAVY renders as the same colour as the video's navy (#0C1128 on screen), so the swap is invisible.
 */
const BLACK_END = 0.45;
const VIDEO_NAVY = "#0B132A";
const HIDE_MS = 2500; // controls hide after this long without a mouse move / tap, while playing
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/* Material Symbols (same set as public/sound icons), 24px, drawn in currentColor */
const ICON = {
  play: "M8 19V5l11 7-11 7Z",
  pause: "M14 19V5h4v14h-4ZM6 19V5h4v14H6Z",
  fullscreen: "M5 19v-5h2v3h3v2H5Zm0-9V5h5v2H7v3H5Zm9 9v-2h3v-3h2v5h-5Zm3-9V7h-3V5h5v5h-2Z",
  exitFullscreen: "M8 19v-3H5v-2h5v5H8Zm6 0v-5h5v2h-3v3h-2ZM5 10V8h3V5h2v5H5Zm9 0V5h2v3h3v2h-5Z",
};
const Icon = ({ d }: { d: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden className="size-[24px]">
    <path d={d} fill="currentColor" />
  </svg>
);
const SOUND_ON = "/sound%20icons/sound%20on%20icon.svg";
const MUTE = "/sound%20icons/mute%20icon.svg";

const RM = "(prefers-reduced-motion: reduce)";
const subscribeRM = (cb: () => void) => {
  const m = window.matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type FsVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };
type FsElement = HTMLDivElement & { webkitRequestFullscreen?: () => void };
type FsDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };

/**
 * Home "Product video" teaser (approved 2026-12-03). See CLAUDE.md, "Home teaser video".
 * Plays muted, inline and looping while any part is on screen; pauses when it scrolls out (unless the visitor paused it,
 * then it stays paused). Captions from the .vtt track, drawn in our own overlay. "Sound on" pill: unmutes, restarts from
 * 0:00, then reads "Mute". Player toolbar (play/pause, time, seek bar, fullscreen) shows on mouse hover, on tap on
 * touch screens, on keyboard focus, and whenever the visitor has paused. With prefers-reduced-motion it doesn't autoplay.
 * Events: video_view (once, ≥ 50% visible), video_unmute, video_progress at 25 / 50 / 75% and video_complete (each once
 * muted and once with sound). Progress counts only when playback crosses the mark, not when a seek jumps past it.
 */
export function TeaserVideo({ src, poster, captions, track: location }: {
  src: string;
  poster: string;
  captions: string;
  /** Tracking location, e.g. "home_product-video". */
  track: string;
}) {
  const box = useRef<FsElement>(null);
  const ref = useRef<FsVideo>(null);
  const fill = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [cue, setCue] = useState("");
  const [sound, setSound] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const reduced = useSyncExternalStore(subscribeRM, () => window.matchMedia(RM).matches, () => false);
  const [hasStarted, setHasStarted] = useState(false);
  const [shown, setShown] = useState(false);
  const [fs, setFs] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);

  const started = useRef(false); // has played at least once (before that the poster shows)
  const userStarted = useRef(false); // play / "Sound on" pressed: play even with reduced motion
  const pausedByUser = useRef(false);
  const inView = useRef(false);

  // reduced motion and not started yet: show the play control
  const controls = shown || userPaused || (reduced && !hasStarted);

  /** Progress bar + time readout. The bar moves every frame (refs); the readout re-renders once per second. */
  const sync = useCallback(() => {
    const v = ref.current;
    if (!v) return;
    v.style.opacity = started.current && v.currentTime < BLACK_END ? "0" : "1";
    const d = v.duration || 0;
    const pct = d ? (v.currentTime / d) * 100 : 0;
    if (fill.current) fill.current.style.width = `${pct}%`;
    if (thumb.current) thumb.current.style.left = `${pct}%`;
    setTime(Math.floor(v.currentTime));
  }, []);

  const show = useCallback((autoHide = true) => {
    setShown(true);
    clearTimeout(hideTimer.current);
    if (autoHide) hideTimer.current = setTimeout(() => setShown(false), HIDE_MS);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // React doesn't always render the muted attribute; iOS needs it to allow inline autoplay
    const canPlay = () => (!window.matchMedia(RM).matches || userStarted.current) && !pausedByUser.current;

    // captions: hidden track (no native rendering), active cue drawn in the overlay
    const tt = v.textTracks[0];
    const onCue = () => {
      const active = tt?.activeCues?.[0] as VTTCue | undefined;
      setCue(active ? active.text : "");
    };
    if (tt) {
      tt.mode = "hidden";
      tt.addEventListener("cuechange", onCue);
    }

    let raf = 0;
    const tick = () => {
      sync();
      if (!v.paused) raf = requestAnimationFrame(tick);
    };
    const onPlay = () => setPlaying(true);
    const onPlaying = () => {
      started.current = true;
      setHasStarted(true);
      cancelAnimationFrame(raf);
      tick();
    };
    const onPause = () => setPlaying(false);
    const onMeta = () => setDur(v.duration || 0);

    // progress milestones: fire when playback crosses 25 / 50 / 75% (a seek past a mark doesn't count; small steps do)
    const MARKS = [25, 50, 75];
    const reached = { muted: new Set<number>(), sound: new Set<number>() };
    let lastT = v.currentTime;
    const onProgress = () => {
      const d = v.duration, t = v.currentTime, prev = lastT;
      lastT = t;
      if (!d || v.seeking || t <= prev || t - prev > 1.5) return;
      const set = reached[v.muted ? "muted" : "sound"];
      for (const m of MARKS) {
        const at = (m / 100) * d;
        if (prev < at && t >= at && !set.has(m)) {
          set.add(m);
          track("video_progress", { location, percent: m, sound: !v.muted });
        }
      }
    };

    // loop by hand so the end can be counted and the black opening skipped
    const done = { muted: false, sound: false };
    const onEnded = () => {
      v.style.opacity = "0";
      const key = v.muted ? "muted" : "sound";
      if (!done[key]) {
        done[key] = true;
        track("video_complete", { location, sound: !v.muted });
      }
      v.currentTime = 0;
      if (inView.current && canPlay()) v.play().catch(() => {});
    };

    let viewed = false;
    const io = new IntersectionObserver(
      ([e]) => {
        inView.current = e.isIntersecting;
        if (e.intersectionRatio >= 0.5 && !viewed) {
          viewed = true;
          track("video_view", { location });
        }
        if (e.isIntersecting && canPlay()) v.play().catch(() => {});
        else if (!e.isIntersecting) v.pause();
      },
      { threshold: [0, 0.5] },
    );
    io.observe(v);

    // fullscreen: the whole player (so captions and controls come along); iPhone only has the native video fullscreen
    const doc = document as FsDocument;
    const onFs = () => setFs((doc.fullscreenElement ?? doc.webkitFullscreenElement) === box.current);
    const onNativeFsEnd = () => { if (tt) tt.mode = "hidden"; };

    if (v.readyState >= 1) onMeta();
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("play", onPlay);
    v.addEventListener("playing", onPlaying);
    v.addEventListener("pause", onPause);
    v.addEventListener("seeked", sync);
    v.addEventListener("timeupdate", sync);
    v.addEventListener("timeupdate", onProgress);
    v.addEventListener("ended", onEnded);
    v.addEventListener("webkitendfullscreen", onNativeFsEnd);
    document.addEventListener("fullscreenchange", onFs);
    document.addEventListener("webkitfullscreenchange", onFs);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(hideTimer.current);
      tt?.removeEventListener("cuechange", onCue);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("seeked", sync);
      v.removeEventListener("timeupdate", sync);
      v.removeEventListener("timeupdate", onProgress);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("webkitendfullscreen", onNativeFsEnd);
      document.removeEventListener("fullscreenchange", onFs);
      document.removeEventListener("webkitfullscreenchange", onFs);
    };
  }, [location, sync]);

  const play = () => {
    const v = ref.current;
    if (!v) return;
    userStarted.current = true;
    pausedByUser.current = false;
    setUserPaused(false);
    v.play().catch(() => {});
    show();
  };
  const pause = () => {
    const v = ref.current;
    if (!v) return;
    pausedByUser.current = true;
    setUserPaused(true);
    v.pause();
  };
  const togglePlay = () => (ref.current?.paused ? play() : pause());

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    if (v.muted) {
      userStarted.current = true;
      pausedByUser.current = false;
      setUserPaused(false);
      v.muted = false;
      v.currentTime = 0;
      sync();
      v.play().catch(() => {});
      setSound(true);
      track("video_unmute", { location });
    } else {
      v.muted = true;
      setSound(false);
    }
  };

  const toggleFullscreen = () => {
    const doc = document as FsDocument;
    const el = box.current, v = ref.current;
    if (!el || !v) return;
    if (doc.fullscreenElement ?? doc.webkitFullscreenElement) {
      (doc.exitFullscreen?.bind(doc) ?? doc.webkitExitFullscreen?.bind(doc))?.();
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    } else if (v.webkitEnterFullscreen) {
      // iPhone: native player; show the track there so captions stay on
      if (v.textTracks[0]) v.textTracks[0].mode = "showing";
      v.webkitEnterFullscreen();
    }
  };

  /** Seek bar: pointer drag + arrow keys (±5s), Home / End. */
  const seekTo = (clientX: number) => {
    const v = ref.current, s = slider.current;
    if (!v || !s || !v.duration) return;
    const r = s.getBoundingClientRect();
    v.currentTime = Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * v.duration;
    sync();
  };
  const onSeekKey = (e: React.KeyboardEvent) => {
    const v = ref.current;
    if (!v || !v.duration) return;
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (step) v.currentTime = Math.min(v.duration, Math.max(0, v.currentTime + step));
    else if (e.key === "Home") v.currentTime = 0;
    else if (e.key === "End") v.currentTime = v.duration - 0.1;
    else return;
    e.preventDefault();
    sync();
    show();
  };

  /** Video surface: mouse click plays / pauses; a tap on a touch screen shows or hides the controls. */
  const onSurface = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") {
      togglePlay();
      show();
    } else if (shown) {
      clearTimeout(hideTimer.current);
      setShown(false);
    } else {
      show();
    }
  };

  const iconBtn = "flex size-[44px] shrink-0 items-center justify-center rounded-full text-white transition-transform duration-100 ease-out active:scale-[0.97] hover:bg-white/10";
  const ctl = { opacity: controls ? 1 : 0, transition: `opacity 250ms ${EASE}` };

  return (
    <div
      ref={box}
      className="relative size-full overflow-hidden"
      style={{ backgroundColor: VIDEO_NAVY }}
      onPointerMove={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          clearTimeout(hideTimer.current);
          setShown(false);
        }
      }}
      onFocus={() => show(false)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setShown(false); }}
    >
      <video
        ref={ref}
        className={`absolute inset-0 size-full ${fs ? "object-contain" : "object-cover"}`}
        poster={poster}
        muted
        playsInline
        preload="metadata"
        aria-label="Tessra teaser: a hydrogen station goes offline and Tessra replans the truck's stop"
      >
        <source src={src} type="video/mp4" />
        <track kind="captions" srcLang="en" label="English" src={captions} />
      </video>

      {/* surface: click / tap target over the picture */}
      <div className="absolute inset-0" onPointerUp={onSurface} {...trackAttrs(`${location}_surface`)} />

      {/* scrim under the controls so white icons read on the light UI frames */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[120px] bg-linear-to-t from-navy-900/75 to-transparent" style={ctl} />

      {cue && (
        <p
          className={`pointer-events-none absolute left-1/2 w-max max-w-[calc(100%-120px)] -translate-x-1/2 rounded-[8px] bg-navy-900/80 px-[10px] py-[4px] text-center text-small text-white md:max-w-[calc(100%-320px)] md:px-[14px] md:py-[6px] md:text-body-lg ${
            controls ? "bottom-[60px] md:bottom-[72px]" : "bottom-[8px] md:bottom-[16px]" /* above the bottom row when the toolbar shows */
          }`}
          style={{ transition: `bottom 250ms ${EASE}` }}
        >
          {cue}
        </p>
      )}

      {/* bottom row: player toolbar (shown on hover / tap / focus / pause) + the always-visible sound pill */}
      <div className="pointer-events-none absolute inset-x-[8px] bottom-[8px] flex items-center gap-[4px] md:inset-x-[16px] md:bottom-[16px] md:gap-[12px]">
        <div className="flex min-w-0 flex-1 items-center gap-[4px] md:gap-[12px]" style={{ ...ctl, pointerEvents: controls ? "auto" : "none" }} aria-hidden={!controls}>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Play"}
            tabIndex={controls ? 0 : -1}
            className={iconBtn}
            {...trackAttrs(`${location}_${playing ? "pause" : "play"}`)}
          >
            <Icon d={playing ? ICON.pause : ICON.play} />
          </button>
          <span className="shrink-0 text-mono-label whitespace-nowrap text-white tabular-nums">
            {fmt(time)}<span className="max-md:hidden"> / {fmt(dur)}</span>
          </span>
          <div
            ref={slider}
            role="slider"
            tabIndex={controls ? 0 : -1}
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={Math.floor(dur)}
            aria-valuenow={time}
            aria-valuetext={`${fmt(time)} of ${fmt(dur)}`}
            className="group relative flex h-[44px] min-w-0 flex-1 cursor-pointer touch-none items-center outline-none"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seekTo(e.clientX); show(false); }}
            onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) seekTo(e.clientX); }}
            onPointerUp={() => show()}
            onKeyDown={onSeekKey}
            {...trackAttrs(`${location}_seek`)}
          >
            <div className="relative h-[4px] w-full rounded-full bg-white/30">
              <div ref={fill} className="absolute inset-y-0 left-0 rounded-full bg-orange-500" />
              <div ref={thumb} className="absolute top-1/2 size-[12px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0px_1px_4px_0px_rgba(13,17,41,0.4)] group-focus-visible:ring-2 group-focus-visible:ring-orange-300" />
            </div>
          </div>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={fs ? "Exit full screen" : "Full screen"}
            tabIndex={controls ? 0 : -1}
            className={iconBtn}
            {...trackAttrs(`${location}_fullscreen`)}
          >
            <Icon d={fs ? ICON.exitFullscreen : ICON.fullscreen} />
          </button>
        </div>

        <button
          type="button"
          onClick={toggleSound}
          aria-label={sound ? "Mute" : "Sound on"}
          className="pointer-events-auto flex h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-[6px] rounded-full border border-navy-900/10 bg-white px-[10px] text-button-sm text-navy-900 shadow-[0px_4px_12px_0px_rgba(13,17,41,0.25)] transition-transform duration-100 ease-out active:scale-[0.97] md:px-[16px] md:pl-[12px]"
          {...trackAttrs(`${location}_${sound ? "mute" : "sound-on"}`)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={sound ? MUTE : SOUND_ON} alt="" width={20} height={20} className="size-[20px]" />
          <span className="max-md:sr-only">{sound ? "Mute" : "Sound on"}</span>
        </button>
      </div>

    </div>
  );
}

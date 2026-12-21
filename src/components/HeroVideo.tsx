"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Looping, muted New Year clip over the hero image. The image underneath stays the
 * first paint (and the LCP element); the clip only starts loading after the page
 * has loaded, then fades in once it is actually playing. Visitors who ask for
 * reduced motion or data saving keep the still image.
 * Clip: Adobe Stock 670893113 (cruise ship with New Year fireworks at sunset),
 * licensed on My Trip World's Adobe Stock subscription. 20 s cut, no audio.
 * The clip's camera moves, so instead of a hard jump at the loop point it fades into
 * a still of its own first frame and restarts from there.
 */
const FADE = 0.8;

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [size, setSize] = useState<1920 | 1280>();
  const [shown, setShown] = useState(false);
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const pick = () => setSize(window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) > 1400 ? 1920 : 1280);
    if (document.readyState === "complete") {
      const t = window.setTimeout(pick, 300);
      return () => window.clearTimeout(t);
    }
    window.addEventListener("load", pick, { once: true });
    return () => window.removeEventListener("load", pick);
  }, []);

  useEffect(() => {
    if (size) ref.current?.play().catch(() => {});
  }, [size]);

  if (!size) return null;
  const base = `/videos/new-year-cruise`;
  return (
    <div className={`absolute inset-0 transition-opacity duration-1000 ${shown ? "opacity-100" : "opacity-0"}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- a plain still of the clip's first frame, only loaded with the clip */}
      <img src={`${base}-first-${size}.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover object-[40%_center]" />
      <video
        ref={ref}
        src={`${base}-${size}.mp4`}
        autoPlay
        muted
        playsInline
        preload="metadata"
        tabIndex={-1}
        onPlaying={() => {
          setShown(true);
          setInstant(false);
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration && v.duration - v.currentTime < FADE && !instant) v.style.opacity = "0";
        }}
        onEnded={(e) => {
          const v = e.currentTarget;
          setInstant(true);
          v.style.transition = "none";
          v.currentTime = 0;
          v.style.opacity = "1";
          void v.play().catch(() => {});
          requestAnimationFrame(() => (v.style.transition = ""));
        }}
        style={{ transition: `opacity ${FADE}s linear` }}
        className="absolute inset-0 h-full w-full object-cover object-[40%_center]"
      />
    </div>
  );
}

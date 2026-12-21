"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Looping, muted travel clip over the hero image. The image underneath stays the
 * first paint (and the LCP element); the clip only starts loading after the page
 * has loaded, then fades in once it is actually playing. Visitors who ask for
 * reduced motion or data saving keep the still image.
 * Clip: "Aerial view of a beach and palm trees", Pexels video 26562912 (Pexels License,
 * free for commercial use, no attribution needed), trimmed to a 14 s seamless loop.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string>();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const pick = () => setSrc(window.innerWidth >= 900 ? "/videos/hero-aerial-beach-1920.mp4" : "/videos/hero-aerial-beach-1280.mp4");
    if (document.readyState === "complete") {
      const t = window.setTimeout(pick, 300);
      return () => window.clearTimeout(t);
    }
    window.addEventListener("load", pick, { once: true });
    return () => window.removeEventListener("load", pick);
  }, []);

  useEffect(() => {
    if (src) ref.current?.play().catch(() => {});
  }, [src]);

  if (!src) return null;
  return (
    <video
      ref={ref}
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 motion-reduce:hidden ${playing ? "opacity-100" : "opacity-0"}`}
    />
  );
}

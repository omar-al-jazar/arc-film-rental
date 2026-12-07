"use client";

import { useEffect, useRef } from "react";

// Safari refused autoplay for this video at page load (it stayed on the poster), so play it whenever
// it scrolls into view and pause it when it leaves. A refusal (Low Power Mode) just leaves the poster.
export default function CrewVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.muted = true;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    watch.observe(video);
    return () => watch.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="crew-scene-video"
      src="/crew/on-set.mp4"
      poster="/crew/on-set.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
    />
  );
}

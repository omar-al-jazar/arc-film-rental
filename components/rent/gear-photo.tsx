"use client";

import { useState } from "react";

/** A hotlinked vendor photo; a dead link or no photo shows the faint ARC mark instead of a broken image. */
export default function GearPhoto({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/lighting-mark.svg" alt="" className="mx-auto h-1/3 w-auto object-contain opacity-15" />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      // A photo can fail before hydration attaches onError; catch that on mount too.
      ref={(el) => {
        if (el?.complete && el.naturalWidth === 0) setFailed(true);
      }}
      onError={() => setFailed(true)}
      className="size-full object-contain"
    />
  );
}

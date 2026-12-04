"use client";

import { useEffect, useState } from "react";

// Vendor hosts sometimes hang instead of failing; give up and show the mark after this long.
const GIVE_UP_MS = 12_000;

/** A hotlinked vendor photo; a dead, hung or missing photo shows the faint ARC mark instead. */
export default function GearPhoto({ src, className = "size-full object-contain" }: { src: string | null; className?: string }) {
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");

  useEffect(() => {
    if (!src) return;
    const timer = setTimeout(() => setState((now) => (now === "loading" ? "failed" : now)), GIVE_UP_MS);
    return () => clearTimeout(timer);
  }, [src]);

  if (!src || state === "failed") {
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
      // A photo can finish before hydration attaches the handlers; read its state on mount too.
      ref={(el) => {
        if (el?.complete) setState(el.naturalWidth > 0 ? "ok" : "failed");
      }}
      onLoad={() => setState("ok")}
      onError={() => setState("failed")}
      className={className}
    />
  );
}

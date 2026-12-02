"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MARK_DEFS, MARK_POLYGONS, MARK_VIEWBOX, type MarkFace } from "@/lib/rent/mark-svg";
import type { RentCopy } from "@/lib/rent/i18n";

type Mode = "original" | "sun" | "arcade";
const MODES: Mode[] = ["original", "sun", "arcade"];

// Screen azimuth each face points to (0 = left, 90 = toward the viewer, 180 = right).
const FACE_AZ: Record<Exclude<MarkFace, "top">, number> = { y: 45, x: 135 };
// Where the light sits in the original drawing: left and a little in front.
const SUN_AT_REST = 20;
const AMBIENT = 0.35;

const rad = (d: number) => (d * Math.PI) / 180;
const lit = (sun: number, face: MarkFace) =>
  face === "top" ? 0.55 + 0.45 * Math.max(0, Math.sin(rad(sun))) : AMBIENT + (1 - AMBIENT) * Math.max(0, Math.cos(rad(sun - FACE_AZ[face])));

// Average grey of each face, so a white or black wash can scale it to a target brightness.
const FACE_GREY = MARK_POLYGONS.map((p) => {
  const hex = p.paint.startsWith("#") ? p.paint : null;
  const stops = hex ? [hex] : (MARK_DEFS.match(new RegExp(`id="${p.paint.slice(5, -1)}"[^]*?</linearGradient>`))?.[0].match(/#[0-9a-f]{6}/g) ?? ["#999999"]);
  return stops.reduce((s, c) => s + parseInt(c.slice(1, 3), 16), 0) / stops.length;
});

function SunMark() {
  const svg = useRef<SVGSVGElement>(null);
  const washes = useRef<(SVGPolygonElement | null)[]>([]);
  const sun = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const paused = useRef(false);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = SUN_AT_REST;
    let last = performance.now();
    let frame = 0;
    const paint = () => {
      const s = Math.sin(rad(angle));
      const c = Math.cos(rad(angle));
      MARK_POLYGONS.forEach((p, i) => {
        const el = washes.current[i];
        if (!el) return;
        const ratio = lit(angle, p.face) / lit(SUN_AT_REST, p.face);
        const grey = FACE_GREY[i];
        const target = Math.min(250, Math.max(20, grey * ratio));
        if (target >= grey) {
          el.setAttribute("fill", "#fff");
          el.setAttribute("opacity", String((target - grey) / (255 - grey || 1)));
        } else {
          el.setAttribute("fill", "#000");
          el.setAttribute("opacity", String(1 - target / grey));
        }
      });
      if (sun.current) {
        // An ellipse around the mark: the front half passes low and large, the back half high and behind.
        sun.current.style.transform = `translate(${-c * 150}%, ${s * 90}%) scale(${0.75 + 0.3 * (s + 1) / 2})`;
        sun.current.style.zIndex = s > 0 ? "3" : "0";
      }
      if (shadow.current) {
        shadow.current.style.transform = `translateX(calc(-50% + ${c * 34}%)) scaleX(${1 + 0.7 * Math.abs(c)}) scaleY(${0.8 + 0.3 * Math.max(0, -s)})`;
        shadow.current.style.opacity = String(0.22 + 0.25 * Math.max(0, s));
      }
      if (svg.current) svg.current.style.setProperty("--rim", String(Math.max(0, -s)));
    };
    const tick = (now: number) => {
      if (!paused.current) angle = (angle + ((now - last) / 1000) * 24) % 360;
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    };
    paint();
    if (!still) frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      className="sun-stage"
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
    >
      <div ref={sun} className="sun-orb" aria-hidden="true" />
      <div ref={shadow} className="sun-shadow" aria-hidden="true" />
      <svg ref={svg} className="sun-mark" viewBox={MARK_VIEWBOX} role="img" aria-label="Lighting Equipment">
        <defs dangerouslySetInnerHTML={{ __html: MARK_DEFS }} />
        {MARK_POLYGONS.map((p, i) => (
          <g key={i}>
            <polygon points={p.points} fill={p.paint} stroke={p.paint} strokeWidth={0.9} strokeLinejoin="round" />
            <polygon
              ref={(el) => {
                washes.current[i] = el;
              }}
              points={p.points}
              fill="#fff"
              opacity={0}
              stroke="none"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function ArcadeMark() {
  return (
    <div className="arcade-screen">
      <div className="arcade-floor" aria-hidden="true">
        <div className="arcade-grid" />
      </div>
      <div className="arcade-float">
        <Image src="/lighting-mark.svg" unoptimized alt="Lighting Equipment" width={400} height={541} className="arcade-mark" />
      </div>
    </div>
  );
}

export default function HeroMark({ copy }: { copy: RentCopy["heroMark"] }) {
  const [mode, setMode] = useState<Mode>("original");

  return (
    <div className="hero-mark">
      <div className="hero-mark-stage">
        {mode === "original" ? (
          <div className="logo-lit mx-auto w-[min(220px,52vw)] lg:w-[min(340px,100%)]">
            <Image
              src="/lighting-mark.svg"
              unoptimized
              alt="Lighting Equipment"
              width={400}
              height={541}
              priority
              className="relative h-auto w-full"
            />
          </div>
        ) : mode === "sun" ? (
          <SunMark />
        ) : (
          <ArcadeMark />
        )}
      </div>
      <div className="hero-mark-modes" role="group" aria-label={copy.label}>
        {MODES.map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {copy[m]}
          </button>
        ))}
      </div>
    </div>
  );
}

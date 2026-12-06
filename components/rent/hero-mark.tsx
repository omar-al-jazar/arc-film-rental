"use client";

import { useEffect, useRef } from "react";
import { MARK_DEFS, MARK_POLYGONS, MARK_VIEWBOX, type MarkFace } from "@/lib/rent/mark-svg";
import { sunOffset } from "@/lib/rent/sun-path";

// Where the light sits in the original drawing: left and a little above (0 = left, 90 = below, 180 = right, 270 = above).
const SUN_AT_REST = 330;
const AMBIENT = 0.45;

const rad = (d: number) => (d * Math.PI) / 180;
// The y faces look left, the x faces right, the top faces up; each brightens as the sun comes round to its side.
const lit = (sun: number, face: MarkFace) => {
  const c = Math.cos(rad(sun));
  const toward = face === "top" ? -Math.sin(rad(sun)) : face === "y" ? c : -c;
  return AMBIENT + (1 - AMBIENT) * Math.max(0, toward);
};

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
    // Logo and sun size on screen, for the sun's path.
    let size = { width: 0, height: 0, sunRadius: 0 };
    const measure = () => {
      const box = svg.current?.getBoundingClientRect();
      if (box) size = { width: box.width, height: box.height, sunRadius: (sun.current?.offsetWidth ?? 0) / 2 };
    };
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
        const at = sunOffset(angle, size.width, size.height, size.sunRadius);
        sun.current.style.transform = `translate(${at.x}px, ${at.y}px)`;
      }
      if (shadow.current) {
        // The shadow falls away from the sun and fades while the sun is below the logo.
        shadow.current.style.transform = `translateX(calc(-50% + ${c * 30}%)) scaleX(${1 + 0.6 * Math.abs(c)})`;
        shadow.current.style.opacity = String(0.35 * Math.max(0, -s) + 0.08);
      }
      if (svg.current) svg.current.style.setProperty("--rim", String(Math.max(0, s) * 0.6));
    };
    const tick = (now: number) => {
      if (!paused.current) angle = (angle + ((now - last) / 1000) * 24) % 360;
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      measure();
      paint();
    });
    if (svg.current) resize.observe(svg.current);
    measure();
    paint();
    if (!still) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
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

export default function HeroMark() {
  return (
    <div className="hero-mark-stage">
      <SunMark />
    </div>
  );
}

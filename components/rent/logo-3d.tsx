import type { CSSProperties } from "react";

// The R mark built from five extruded blocks (units: em on a 5 × 7 grid, 1.4 deep).
// shortcut: hand-modelled from the flat logo, close but not exact; swap for a real model if the brand team makes one.
const DEPTH = 1.4;
const BLOCKS = [
  { x: 0, y: 0, w: 1.4, h: 6.2, r: 0 }, // stem
  { x: 1.4, y: 0, w: 3.6, h: 1.4, r: 0 }, // top bar
  { x: 3.6, y: 1.4, w: 1.4, h: 2.4, r: 0 }, // bowl side
  { x: 1.4, y: 2.6, w: 2.2, h: 1.2, r: 0 }, // bowl floor
  { x: 1.33, y: 4.5, w: 4.4, h: 1.3, r: 52 }, // leg, centred at (3.53, 5.15)
];

function Block({ x, y, w, h, r }: (typeof BLOCKS)[number]) {
  const style = { "--w": `${w}em`, "--h": `${h}em`, left: `${x}em`, top: `${y}em` } as CSSProperties;
  if (r) style.transform = `rotateZ(${r}deg)`;
  return (
    <div className="logo3d-block" style={style}>
      <span className="logo3d-face logo3d-front" />
      <span className="logo3d-face logo3d-back" />
      <span className="logo3d-face logo3d-right" />
      <span className="logo3d-face logo3d-left" />
      <span className="logo3d-face logo3d-top" />
      <span className="logo3d-face logo3d-bottom" />
    </div>
  );
}

export default function Logo3D({ label }: { label: string }) {
  return (
    <div className="logo3d" role="img" aria-label={label} style={{ "--d": `${DEPTH}em` } as CSSProperties}>
      <div className="logo3d-spin">
        {BLOCKS.map((b, i) => (
          <Block key={i} {...b} />
        ))}
      </div>
    </div>
  );
}

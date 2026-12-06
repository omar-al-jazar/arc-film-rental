import assert from "node:assert/strict";
import { test } from "node:test";
import { MARK_POLYGONS, MARK_VIEWBOX } from "./rent/mark-svg";
import { sunOffset } from "./rent/sun-path";

// Distance from point p to segment ab.
function toSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function inside(px: number, py: number, pts: number[][]) {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

test("the hero sun orbits the R in a circle without ever touching it, on phone and desktop sizes", () => {
  const [, , vw, vh] = MARK_VIEWBOX.split(" ").map(Number);
  const polys = MARK_POLYGONS.map((p) => p.points.split(" ").map((xy) => xy.split(",").map(Number)));
  for (const [width, sunRadius] of [
    [150, 28],
    [280, 36],
  ]) {
    const scale = width / vw;
    const height = vh * scale;
    for (let angle = 0; angle < 360; angle += 1) {
      const { x, y } = sunOffset(angle, width, height, sunRadius);
      // Sun centre in logo coordinates.
      const cx = (x + width / 2) / scale;
      const cy = (y + height / 2) / scale;
      const r = sunRadius / scale;
      for (const pts of polys) {
        assert.ok(!inside(cx, cy, pts), `sun inside the R at ${angle}°`);
        const near = Math.min(...pts.map((a, i) => toSegment(cx, cy, a[0], a[1], ...(pts[(i + 1) % pts.length] as [number, number]))));
        assert.ok(near > r, `sun touches the R at ${angle}° (${width}px logo)`);
        assert.ok(Math.abs(Math.hypot(x, y) - Math.hypot(...Object.values(sunOffset(0, width, height, sunRadius)))) < 1e-9, "orbit is a circle");
      }
    }
  }
});

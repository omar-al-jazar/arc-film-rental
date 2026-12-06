// The hero sun's path: a true circle around the logo, like a body in orbit. Its radius reaches just past the R's
// farthest corner plus the sun's own size and a gap, so it circles the R without ever crossing it.
import { MARK_POLYGONS, MARK_VIEWBOX } from "./mark-svg";

export const SUN_GAP = 12;

const [, , VIEW_W, VIEW_H] = MARK_VIEWBOX.split(" ").map(Number);
// Farthest R point from the logo's centre, as a share of the logo's width.
const REACH =
  Math.max(
    ...MARK_POLYGONS.flatMap((p) =>
      p.points.split(" ").map((xy) => {
        const [x, y] = xy.split(",").map(Number);
        return Math.hypot(x - VIEW_W / 2, y - VIEW_H / 2);
      }),
    ),
  ) / VIEW_W;

/** Sun centre in px from the logo's centre. angle: 0 = left, 90 = below, 180 = right, 270 = above. */
export function sunOffset(angle: number, markWidth: number, _markHeight: number, sunRadius: number) {
  const a = (angle * Math.PI) / 180;
  const r = REACH * markWidth + sunRadius + SUN_GAP;
  return { x: -Math.cos(a) * r, y: Math.sin(a) * r };
}

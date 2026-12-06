// The hero sun's path: a rounded square (superellipse) around the logo, so it circles the R without crossing it, corners included.
const POWER = 4;
const SLACK = 1.1;
export const SUN_GAP = 12;

const hug = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / POWER);

/** Sun centre in px from the logo's centre. angle: 0 = left, 90 = below, 180 = right, 270 = above. */
export function sunOffset(angle: number, markWidth: number, markHeight: number, sunRadius: number) {
  const a = (angle * Math.PI) / 180;
  const rx = SLACK * (markWidth / 2 + sunRadius + SUN_GAP);
  const ry = SLACK * (markHeight / 2 + sunRadius + SUN_GAP);
  return { x: -hug(Math.cos(a)) * rx, y: hug(Math.sin(a)) * ry };
}

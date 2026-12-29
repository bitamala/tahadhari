// Small geometry helpers. Distances are in metres; the town is small enough
// for a flat projection around its centre.
export type LatLon = [number, number];

const LAT0 = -3.395;
const MX = 111320 * Math.cos((LAT0 * Math.PI) / 180);
const MY = 110540;

export const toXY = (p: LatLon): [number, number] => [p[1] * MX, p[0] * MY];

export function distance(a: LatLon, b: LatLon): number {
  const [ax, ay] = toXY(a);
  const [bx, by] = toXY(b);
  return Math.hypot(ax - bx, ay - by);
}

function pointToSegment(p: LatLon, a: LatLon, b: LatLon): number {
  const [px, py] = toXY(p);
  const [ax, ay] = toXY(a);
  const [bx, by] = toXY(b);
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function distanceToLine(p: LatLon, line: LatLon[]): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) best = Math.min(best, pointToSegment(p, line[i - 1], line[i]));
  return best;
}

function cross(o: [number, number], a: [number, number], b: [number, number]): number {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

/** True when the straight path from a to b crosses the line. */
export function pathCrosses(a: LatLon, b: LatLon, line: LatLon[]): boolean {
  const p1 = toXY(a);
  const p2 = toXY(b);
  for (let i = 1; i < line.length; i++) {
    const q1 = toXY(line[i - 1]);
    const q2 = toXY(line[i]);
    const d1 = cross(q1, q2, p1);
    const d2 = cross(q1, q2, p2);
    const d3 = cross(p1, p2, q1);
    const d4 = cross(p1, p2, q2);
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
  }
  return false;
}

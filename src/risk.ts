// First-version risk estimate for one home, from open data only.
// The thresholds below are cautious working assumptions, not survey results:
// they must be calibrated against past floods in Uvira before wider use.
import waterData from './data/waterways.json';
import placeData from './data/places.json';
import elevData from './data/elevation.json';
import { distance, distanceToLine, pathCrosses, type LatLon } from './geo';

export type Level = 'high' | 'medium' | 'none';

export const BOX = elevData.meta.box;
export const waterways = waterData.waterways as { name: string | null; kind: string; line: LatLon[] }[];
export const shore = waterData.shore as LatLon[][];

const RIVER_HIGH = 60; // metres from a river or stream
const RIVER_MEDIUM = 200;
const LAKE_HIGH = 150; // metres from the lake shore
const LAKE_MEDIUM = 400;
const SLOPE_HIGH = 20; // degrees
const SLOPE_MEDIUM = 10;
const SLOPE_ABOVE = 25; // a steep slope next to the home

export const inArea = (p: LatLon) => p[0] > BOX.s && p[0] < BOX.n && p[1] > BOX.w && p[1] < BOX.e;

const { step, rows, cols, elev } = elevData;
const cell = (r: number, c: number) => elev[Math.max(0, Math.min(rows - 1, r)) * cols + Math.max(0, Math.min(cols - 1, c))];

export function elevationAt(p: LatLon): number {
  const fr = (p[0] - BOX.s) / step;
  const fc = (p[1] - BOX.w) / step;
  const r = Math.floor(fr);
  const c = Math.floor(fc);
  const tr = fr - r;
  const tc = fc - c;
  return (
    cell(r, c) * (1 - tr) * (1 - tc) + cell(r, c + 1) * (1 - tr) * tc + cell(r + 1, c) * tr * (1 - tc) + cell(r + 1, c + 1) * tr * tc
  );
}

function slopeAtCell(r: number, c: number): number {
  const dx = step * 111320 * Math.cos((BOX.s * Math.PI) / 180);
  const dy = step * 110540;
  const gx = (cell(r, c + 1) - cell(r, c - 1)) / (2 * dx);
  const gy = (cell(r + 1, c) - cell(r - 1, c)) / (2 * dy);
  return (Math.atan(Math.hypot(gx, gy)) * 180) / Math.PI;
}

export interface Assessment {
  flood: Level;
  slide: Level;
  riverDist: number;
  riverName: string | null;
  lakeDist: number;
  slope: number;
  steepAbove: boolean;
  elevation: number;
}

export function assess(p: LatLon): Assessment {
  let riverDist = Infinity;
  let riverName: string | null = null;
  for (const w of waterways) {
    const d = distanceToLine(p, w.line);
    if (d < riverDist) {
      riverDist = d;
      riverName = w.name;
    }
  }
  let lakeDist = Infinity;
  for (const l of shore) lakeDist = Math.min(lakeDist, distanceToLine(p, l));

  const r = Math.round((p[0] - BOX.s) / step);
  const c = Math.round((p[1] - BOX.w) / step);
  const slope = slopeAtCell(r, c);
  const here = cell(r, c);
  let steepAbove = false;
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      if ((i || j) && cell(r + i, c + j) > here && slopeAtCell(r + i, c + j) >= SLOPE_ABOVE) steepAbove = true;

  const flood: Level =
    riverDist < RIVER_HIGH || lakeDist < LAKE_HIGH ? 'high' : riverDist < RIVER_MEDIUM || lakeDist < LAKE_MEDIUM ? 'medium' : 'none';
  const slide: Level = slope >= SLOPE_HIGH ? 'high' : slope >= SLOPE_MEDIUM || steepAbove ? 'medium' : 'none';

  return { flood, slide, riverDist, riverName, lakeDist, slope, steepAbove, elevation: elevationAt(p) };
}

export interface SafePoint {
  name: string;
  kind: string;
  pos: LatLon;
  dist: number;
  minutes: number;
  crossesWater: boolean;
}

// Public places that stand clear of water and steep ground on our own map.
// They are candidates only: none has been checked on the ground yet.
const CLEAR_RIVER = 100; // metres
const CLEAR_SLOPE = 15; // degrees
const seen = new Set<string>();
const candidates = (placeData.points as { name: string; kind: string; lat: number; lon: number }[])
  // OpenStreetMap names sometimes start with a small letter.
  .map((p) => ({ ...p, name: p.name.charAt(0).toUpperCase() + p.name.slice(1), pos: [p.lat, p.lon] as LatLon }))
  .filter((p) => {
    // The same school is often mapped twice (primary and secondary on one plot).
    const key = `${p.name.toLowerCase()}|${p.lat.toFixed(3)}|${p.lon.toFixed(3)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    const a = assess(p.pos);
    return a.riverDist >= CLEAR_RIVER && a.lakeDist >= LAKE_MEDIUM && a.slope < CLEAR_SLOPE && !a.steepAbove;
  });
export const candidateCount = candidates.length;

export function safePoints(home: LatLon, limit = 3): SafePoint[] {
  const homeElev = elevationAt(home);
  const all = candidates
    .map((p) => {
      const dist = distance(home, p.pos);
      return {
        name: p.name,
        kind: p.kind,
        pos: p.pos,
        dist,
        // A family with children walks slowly, and never in a straight line.
        minutes: Math.max(1, Math.round((dist * 1.3) / 55)),
        crossesWater: dist < 4000 && waterways.some((w) => pathCrosses(home, p.pos, w.line)),
        lower: elevationAt(p.pos) < homeElev - 3,
      };
    })
    .filter((p) => p.dist < 4000)
    .sort((a, b) => a.dist - b.dist);
  // Places reached without crossing water and without going downhill come first.
  const good = all.filter((p) => !p.crossesWater && !p.lower);
  const rest = all.filter((p) => p.crossesWater || p.lower);
  return [...good, ...rest].slice(0, limit);
}

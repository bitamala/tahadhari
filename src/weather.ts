// Rain, wind and temperature for the three communes of Uvira.
//
// First source: MET Norway, read by Tahadhari's own server (/api/weather).
// Second source, when the server does not answer: Open-Meteo, asked by the
// browser. Both are asked for the same three fixed points, one per commune,
// so the position of the house never leaves the phone.
//
// Levels follow ClimateCheck's rain steps: 30 mm in a day = watch,
// 50 mm = alert, 100 mm = very high. Wind steps are working assumptions.
import type { LatLon } from './geo';
import { distance } from './geo';

export interface Day {
  date: string;
  rain: number;
  chance: number | null;
  gust: number;
  tmax: number | null;
  tmin: number | null;
  level: 0 | 1 | 2 | 3;
}
export interface Place {
  name: string;
  lat: number;
  lon: number;
  days: Day[];
}
export interface Weather {
  fetched: number;
  source: string;
  places: Place[];
}

const PLACES = [
  { name: 'Kalundu', lat: -3.43, lon: 29.14 },
  { name: 'Kavimvira', lat: -3.35, lon: 29.148 },
  { name: 'Mulongwe', lat: -3.395, lon: 29.138 },
];
const STORE = 'tahadhari.weather.v3';
/** A forecast older than this is shown as old and raises no warning. */
export const STALE = 12 * 3600 * 1000;
const REFRESH = 3600 * 1000;

export function levelOf(rain: number, gust: number): Day['level'] {
  if (rain >= 100 || gust >= 90) return 3;
  if (rain >= 50 || gust >= 70) return 2;
  if (rain >= 30 || gust >= 50) return 1;
  return 0;
}

export function cached(): Weather | null {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? 'null');
  } catch {
    return null;
  }
}

async function fromServer(): Promise<Weather | null> {
  const res = await fetch('/api/weather');
  if (!res.ok) return null;
  const w = (await res.json()) as Weather;
  return Array.isArray(w.places) && w.places.length ? w : null;
}

async function fromOpenMeteo(): Promise<Weather | null> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${PLACES.map((p) => p.lat).join(',')}&longitude=${PLACES.map((p) => p.lon).join(',')}` +
    '&daily=precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,temperature_2m_max,temperature_2m_min&wind_speed_unit=kmh&timezone=Africa%2FLubumbashi&forecast_days=7';
  const res = await fetch(url);
  if (!res.ok) return null;
  const all = (await res.json()) as { daily: Record<string, (number | string | null)[]> }[];
  const places = PLACES.map((p, k) => {
    const d = all[k].daily;
    const days = (d.time as string[]).map((date, i) => {
      const rain = Number(d.precipitation_sum[i] ?? 0);
      const gust = Number(d.wind_gusts_10m_max[i] ?? 0);
      const num = (v: number | string | null | undefined) => (v === null || v === undefined ? null : Math.round(Number(v)));
      return { date, rain, gust, chance: num(d.precipitation_probability_max?.[i]), tmax: num(d.temperature_2m_max?.[i]), tmin: num(d.temperature_2m_min?.[i]), level: levelOf(rain, gust) };
    });
    return { ...p, days };
  });
  return { fetched: Date.now(), source: 'Open-Meteo', places };
}

/** The stored forecast when it is recent, otherwise a new one; the old one if the network fails. */
export async function load(force = false): Promise<Weather | null> {
  const old = cached();
  if (old && !force && Date.now() - old.fetched < REFRESH) return old;
  for (const source of [fromServer, fromOpenMeteo]) {
    try {
      const fresh = await source();
      if (fresh) {
        // The time this phone read it, so "old" is judged the same for both sources.
        const kept = { ...fresh, fetched: Math.min(fresh.fetched, Date.now()) };
        localStorage.setItem(STORE, JSON.stringify(kept));
        return kept;
      }
    } catch {
      // try the next source
    }
  }
  return old;
}

/** The commune whose point is nearest to the house (Mulongwe, the centre, without a house). */
export function nearest(w: Weather, home: LatLon | null): Place {
  if (!home) return w.places.find((p) => p.name === 'Mulongwe') ?? w.places[0];
  return [...w.places].sort((a, b) => distance(home, [a.lat, a.lon]) - distance(home, [b.lat, b.lon]))[0];
}

export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lubumbashi' });

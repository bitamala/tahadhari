// Rain and wind forecast for Uvira, from Open-Meteo (the first source of
// ClimateCheck too). One fixed point for the whole town is asked, so the
// position of the house never leaves the phone.
//
// Levels follow ClimateCheck's rain steps: 30 mm in a day = watch,
// 50 mm = alert, 100 mm = very high. Wind steps are working assumptions.
export interface Day {
  date: string;
  rain: number;
  chance: number | null;
  gust: number;
  level: 0 | 1 | 2 | 3;
}
export interface Forecast {
  fetched: number;
  days: Day[];
}

const POINT = { lat: -3.39, lon: 29.14 };
const STORE = 'tahadhari.forecast.v1';
/** A daily forecast older than this is shown as old and raises no warning. */
export const STALE = 12 * 3600 * 1000;
const REFRESH = 3 * 3600 * 1000;

export function levelOf(rain: number, gust: number): Day['level'] {
  if (rain >= 100 || gust >= 90) return 3;
  if (rain >= 50 || gust >= 70) return 2;
  if (rain >= 30 || gust >= 50) return 1;
  return 0;
}

export function cached(): Forecast | null {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? 'null');
  } catch {
    return null;
  }
}

/** The stored forecast when it is recent, otherwise a new one; the old one if the network fails. */
export async function load(force = false): Promise<Forecast | null> {
  const old = cached();
  if (old && !force && Date.now() - old.fetched < REFRESH) return old;
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${POINT.lat}&longitude=${POINT.lon}` +
      '&daily=precipitation_sum,precipitation_probability_max,wind_gusts_10m_max&wind_speed_unit=kmh&timezone=Africa%2FLubumbashi&forecast_days=4';
    const res = await fetch(url);
    if (!res.ok) return old;
    const d = (await res.json()).daily;
    const days: Day[] = (d.time as string[]).map((date, i) => {
      const rain = Number(d.precipitation_sum[i] ?? 0);
      const gust = Number(d.wind_gusts_10m_max[i] ?? 0);
      return { date, rain, gust, chance: d.precipitation_probability_max?.[i] ?? null, level: levelOf(rain, gust) };
    });
    const fresh = { fetched: Date.now(), days };
    localStorage.setItem(STORE, JSON.stringify(fresh));
    return fresh;
  } catch {
    return old;
  }
}

// Rebuilds the open data the app ships with, for the town of Uvira (DR Congo).
// Sources: OpenStreetMap through the Overpass API (rivers, lake shore, public
// places) and the Open Topo Data API (NASA SRTM, about 90 m).
// Run: node scripts/fetch-data.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const BOX = { s: -3.46, w: 29.09, n: -3.33, e: 29.17 };
const bbox = `${BOX.s},${BOX.w},${BOX.n},${BOX.e}`;
const OVERPASS = 'https://overpass-api.de/api/interpreter';
const r5 = (x) => Math.round(x * 1e5) / 1e5;

async function overpass(q) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(OVERPASS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'tahadhari-data-build' },
      body: 'data=' + encodeURIComponent(q),
    });
    if (res.ok) return (await res.json()).elements;
    await new Promise((r) => setTimeout(r, 8000 * (i + 1)));
  }
  throw new Error('Overpass did not answer');
}

const water = await overpass(`[out:json][timeout:90];way["waterway"~"^(river|stream|drain|canal|ditch)$"](${bbox});out geom;`);
const waterways = water.map((w) => ({
  name: w.tags?.name ?? null,
  kind: w.tags.waterway,
  line: w.geometry.map((p) => [r5(p.lat), r5(p.lon)]),
}));

const lake = await overpass(`[out:json][timeout:120];rel["natural"="water"]["name"~"Tanganyika"];way(r)(${bbox});out geom;`);
const shore = lake.map((w) =>
  w.geometry.filter((p) => p.lat > BOX.s - 0.02 && p.lat < BOX.n + 0.02).map((p) => [r5(p.lat), r5(p.lon)]),
).filter((l) => l.length > 1);

const places = await overpass(`[out:json][timeout:90];nwr["amenity"~"^(school|place_of_worship|hospital|clinic|community_centre|college|university)$"](${bbox});out center tags;`);
const points = places
  .map((p) => ({
    name: p.tags?.name ?? null,
    kind: p.tags.amenity,
    lat: r5(p.lat ?? p.center?.lat),
    lon: r5(p.lon ?? p.center?.lon),
  }))
  .filter((p) => p.name && Number.isFinite(p.lat));

const meta = { box: BOX, built: new Date().toISOString().slice(0, 10) };
await writeFile('src/data/waterways.json', JSON.stringify({ meta, waterways, shore }));
await writeFile('src/data/places.json', JSON.stringify({ meta, points }));
console.log({ waterways: waterways.length, shoreLines: shore.length, places: points.length });

// Elevation grid, about 165 m between points. Open Topo Data allows 100 points
// a request and one request a second; finished batches are kept in a cache so
// an interrupted run can go on where it stopped.
const STEP = 0.0015;
const rows = Math.round((BOX.n - BOX.s) / STEP) + 1;
const cols = Math.round((BOX.e - BOX.w) / STEP) + 1;
const coords = [];
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) coords.push([BOX.s + r * STEP, BOX.w + c * STEP]);
const CACHE = 'scripts/.elevation-cache.json';
const elev = existsSync(CACHE) ? JSON.parse(await readFile(CACHE, 'utf8')) : [];
for (let i = elev.length; i < coords.length; i += 100) {
  const part = coords.slice(i, i + 100);
  const url = `https://api.opentopodata.org/v1/srtm90m?locations=${part.map((p) => p[0].toFixed(5) + ',' + p[1].toFixed(5)).join('|')}`;
  let done = false;
  for (let t = 0; t < 5 && !done; t++) {
    const res = await fetch(url);
    if (res.ok) {
      elev.push(...(await res.json()).results.map((v) => Math.round(v.elevation)));
      await writeFile(CACHE, JSON.stringify(elev));
      done = true;
    } else {
      console.error('elevation', i, res.status, (await res.text()).slice(0, 120));
      await new Promise((r) => setTimeout(r, 15000 * (t + 1)));
    }
  }
  if (!done) throw new Error('The elevation service did not answer');
  await new Promise((r) => setTimeout(r, 1300));
}

await writeFile('src/data/elevation.json', JSON.stringify({ meta, step: STEP, rows, cols, elev }));
console.log({ grid: `${rows}x${cols}`, min: Math.min(...elev), max: Math.max(...elev) });

// Tahadhari's small server: sends an alert by SMS through Twilio for a
// signed-in account. Everything else in the app is static.
//
// Guards, because the sender is paid for by the project and open to the public:
// - only a signed-in account may send (its session is checked by the backend);
// - at most 3 alerts per account in 24 hours, at most 5 numbers per alert;
// - DR Congo numbers only;
// - the text is one of the fixed messages below, never free text.
import { createServer } from 'node:http';
import { createClient } from '@aws-amplifygen3/backend-client-js';

const { AMPLIFY_BACKEND_URL, AMPLIFY_BACKEND_PUBLISHABLE_KEY, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM } = process.env;
const configured = Boolean(AMPLIFY_BACKEND_URL && AMPLIFY_BACKEND_PUBLISHABLE_KEY && TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_FROM);
const DAILY = 3;

const TEXT = {
  leaving: {
    en: 'Flood or landslide danger at home. We are leaving now and going to {place}.',
    fr: "Danger d'inondation ou de glissement de terrain a la maison. Nous partons maintenant vers {place}.",
    sw: 'Hatari ya mafuriko au maporomoko nyumbani. Tunaondoka sasa kwenda {place}.',
    ln: 'Likama ya mpela to bokwei ya mabele na ndako. Tozali kolongwa sikoyo mpo na kokende na {place}.',
  },
  arrived: {
    en: 'We have arrived safely at {place}.',
    fr: 'Nous sommes bien arrives a {place}.',
    sw: 'Tumefika salama {place}.',
    ln: 'Tokomi malamu na {place}.',
  },
};
const FROM_WORD = { en: 'From', fr: 'De la part de', sw: 'Kutoka kwa', ln: 'Euti na' };

const send = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
};

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 4000) throw new Error('too large');
  }
  return JSON.parse(raw || '{}');
}

async function alert(req, res) {
  if (!configured) return send(res, 503, { error: 'not_configured' });
  const jwt = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '');
  if (!jwt) return send(res, 401, { error: 'sign_in' });

  let body;
  try {
    body = await readJson(req);
  } catch {
    return send(res, 400, { error: 'bad_request' });
  }
  const kind = body.kind === 'arrived' ? 'arrived' : 'leaving';
  const lang = ['en', 'fr', 'sw', 'ln'].includes(body.lang) ? body.lang : 'fr';
  // Letters, digits, spaces and a few signs only: no links, no free message.
  const clean = (v, max) => String(v ?? '').replace(/[^\p{L}\p{N} '.,-]/gu, '').trim().slice(0, max);
  const place = clean(body.place, 50) || { en: 'a safe place', fr: 'un lieu sur', sw: 'mahali salama', ln: 'esika ya libateli' }[lang];
  // The account's phone number, so that relatives know who writes. It is not verified by SMS.
  const digits = String(body.sender ?? '').replace(/\D/g, '');
  const sender = /^\d{9,15}$/.test(digits) ? `+${digits}` : '';
  const to = [...new Set((Array.isArray(body.to) ? body.to : []).map((n) => String(n).replace(/\D/g, '')))].filter((n) => /^243\d{9}$/.test(n)).slice(0, 5);
  if (to.length === 0) return send(res, 400, { error: 'no_numbers' });

  // The backend checks the session: these calls run as that person, under row level security.
  const backend = createClient(AMPLIFY_BACKEND_URL, AMPLIFY_BACKEND_PUBLISHABLE_KEY, { webTokenProvider: () => jwt });
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const used = await backend.from('alert_log').select('id').gte('created_at', since);
  if (used.error) return send(res, used.status === 401 || used.status === 403 ? 401 : 502, { error: used.status === 401 || used.status === 403 ? 'sign_in' : 'backend' });
  if (used.data.length >= DAILY) return send(res, 429, { error: 'limit', left: 0 });
  const logged = await backend.from('alert_log').insert({ kind, recipients: to.length }).select('id');
  if (logged.error || !logged.data?.length) return send(res, 401, { error: 'sign_in' });

  const text = `Tahadhari. ${sender ? `${FROM_WORD[lang]} ${sender}. ` : ''}${TEXT[kind][lang].replace('{place}', place)}`;
  const auth = 'Basic ' + Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64');
  const sender_ = TWILIO_FROM.startsWith('MG') ? { MessagingServiceSid: TWILIO_FROM } : { From: TWILIO_FROM };
  const results = await Promise.all(
    to.map(async (n) => {
      try {
        const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`, {
          method: 'POST',
          headers: { authorization: auth, 'content-type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ To: `+${n}`, Body: text, ...sender_ }),
        });
        if (!r.ok) console.error('twilio refused', r.status, (await r.text()).slice(0, 200));
        return r.ok;
      } catch (e) {
        console.error('twilio unreachable', String(e));
        return false;
      }
    }),
  );
  send(res, 200, { sent: results.filter(Boolean).length, failed: results.filter((ok) => !ok).length, left: DAILY - used.data.length - 1 });
}

// --- Weather: MET Norway (api.met.no), read here and not in the browser,
// because MET asks every app to name itself and to keep a copy instead of
// asking again. Three fixed points, one per commune of Uvira: nothing about
// a family's house is sent.
const PLACES = [
  { name: 'Kalundu', lat: -3.43, lon: 29.14 },
  { name: 'Kavimvira', lat: -3.35, lon: 29.148 },
  { name: 'Mulongwe', lat: -3.395, lon: 29.138 },
];
const level = (rain, gust) => (rain >= 100 || gust >= 90 ? 3 : rain >= 50 || gust >= 70 ? 2 : rain >= 30 || gust >= 50 ? 1 : 0);
let weatherCopy = null;

async function metPlace(p) {
  const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${p.lat}&lon=${p.lon}`, {
    headers: { 'user-agent': 'Tahadhari/1.0 https://github.com/bitamala/tahadhari' },
  });
  if (!r.ok) throw new Error(`met.no ${r.status}`);
  const days = new Map();
  for (const e of (await r.json()).properties.timeseries) {
    // Uvira is two hours ahead of UTC all year.
    const date = new Date(Date.parse(e.time) + 2 * 3600 * 1000).toISOString().slice(0, 10);
    const d = days.get(date) ?? { date, rain: 0, gust: 0, tmax: -99, tmin: 99 };
    const now = e.data.instant.details;
    d.rain += e.data.next_1_hours?.details?.precipitation_amount ?? e.data.next_6_hours?.details?.precipitation_amount ?? 0;
    d.gust = Math.max(d.gust, (now.wind_speed_of_gust ?? now.wind_speed ?? 0) * 3.6);
    d.tmax = Math.max(d.tmax, now.air_temperature ?? -99);
    d.tmin = Math.min(d.tmin, now.air_temperature ?? 99);
    days.set(date, d);
  }
  return {
    ...p,
    days: [...days.values()].slice(0, 7).map((d) => ({ date: d.date, rain: Math.round(d.rain * 10) / 10, gust: Math.round(d.gust), tmax: Math.round(d.tmax), tmin: Math.round(d.tmin), chance: null, level: level(d.rain, d.gust) })),
  };
}

async function weather(res) {
  if (!weatherCopy || Date.now() - weatherCopy.fetched > 3600 * 1000) {
    try {
      weatherCopy = { fetched: Date.now(), source: 'MET Norway', places: await Promise.all(PLACES.map(metPlace)) };
    } catch (e) {
      console.error('weather', String(e));
      if (!weatherCopy) return send(res, 502, { error: 'weather' });
    }
  }
  res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'public, max-age=1800' });
  res.end(JSON.stringify(weatherCopy));
}

createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  if (path === '/api/weather' && req.method === 'GET') return weather(res).catch((e) => (console.error(e), send(res, 500, { error: 'server' })));
  if (path === '/api/alert' && req.method === 'GET') return send(res, 200, { configured, daily: DAILY });
  if (path === '/api/alert' && req.method === 'POST') return alert(req, res).catch((e) => (console.error(e), send(res, 500, { error: 'server' })));
  send(res, 404, { error: 'not_found' });
}).listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '0.0.0.0');

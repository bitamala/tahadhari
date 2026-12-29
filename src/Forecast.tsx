import { useEffect, useState } from 'react';
import type { LatLon } from './geo';
import { STALE, cached, load, nearest, today as todayOf, type Weather } from './weather';
import type { Key, Lang } from './i18n';

interface Props {
  t: (key: Key, vars?: Record<string, string | number>) => string;
  lang: Lang;
  home: LatLon | null;
  /** "town": the three communes, today and tomorrow. "home": seven days for the commune of the house,
   *  with a warning above when heavy rain or wind is expected. "warn": that warning alone. "week": the seven days alone. */
  view: 'town' | 'home' | 'warn' | 'week';
  /** Opens the screen where the family can be alerted. */
  onAlert?: () => void;
}

const LOCALE: Record<Lang, string> = { sw: 'sw', fr: 'fr', ln: 'fr', en: 'en' };
const LEVEL: Key[] = ['fcCalm', 'fcWatch', 'fcAlert', 'fcSevere'];
const CC = 'https://climatecheck.cerc.cd';

const Cloud = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 15a4 4 0 0 1-.500-8A5.500 5.500 0 0 1 17 8a3.500 3.500 0 0 1 0 7ZM8 19v2M12 18v3M16 19v2" />
  </svg>
);

export default function Forecast({ t, lang, home, view, onAlert }: Props) {
  const [data, setData] = useState<Weather | null>(cached);
  const [busy, setBusy] = useState(false);

  const refresh = (force: boolean) => {
    setBusy(true);
    load(force).then((d) => {
      setData(d);
      setBusy(false);
    });
  };
  useEffect(() => refresh(false), []);

  const today = todayOf();
  const old = !data || Date.now() - data.fetched > STALE;
  const name = (date: string, i: number) =>
    date === today ? t('fcToday') : i === 1 ? t('fcTomorrow') : new Date(`${date}T12:00:00`).toLocaleDateString(LOCALE[lang], { weekday: 'long' });
  const temp = (d: { tmax: number | null; tmin: number | null }) => (d.tmax === null || d.tmin === null ? '' : ` · ${d.tmax}° / ${d.tmin}°`);
  const foot = data && (
    <p className="fcfoot">
      {old ? t('fcOld') : t('fcAt', { h: new Date(data.fetched).toLocaleTimeString(LOCALE[lang], { hour: '2-digit', minute: '2-digit' }), s: data.source })}{' '}
      <button type="button" className="link noprint" disabled={busy} onClick={() => refresh(true)}>
        {busy ? t('accBusy') : t('fcRefresh')}
      </button>
    </p>
  );

  if (view === 'town') {
    return (
      <section className="card forecast climat">
        <h2 className="sec">
          <Cloud />
          {t('climat')}
        </h2>
        {!data ? (
          <p className="hint">{busy ? t('accBusy') : t('fcNone')}</p>
        ) : (
          <>
            <div className="communes">
              {data.places.map((p) => (
                <div className="commune" key={p.name}>
                  <h3>{p.name}</h3>
                  {p.days
                    .filter((d) => d.date >= today)
                    .slice(0, 2)
                    .map((d, i) => (
                      <p key={d.date}>
                        <small>{name(d.date, i)}</small>
                        <strong className={`l${old ? 0 : d.level}`}>{t(LEVEL[d.level])}</strong>
                        <span>
                          {Math.round(d.rain)} mm{temp(d)}
                        </span>
                      </p>
                    ))}
                </div>
              ))}
            </div>
            {foot}
          </>
        )}
        <div className="cclinks noprint">
          <a className="btn small primary" href={`${CC}/alertes-climat`} target="_blank" rel="noreferrer">
            {t('ccAlerts')}
          </a>
          <a className="btn small" href={`${CC}/request`} target="_blank" rel="noreferrer">
            {t('ccReport')}
          </a>
          <a className="btn small" href={`${CC}/climate-innovation`} target="_blank" rel="noreferrer">
            {t('ccLive')}
          </a>
        </div>
        <p className="fcfoot">{t('ccNote')}</p>
      </section>
    );
  }

  const place = data ? nearest(data, home) : null;
  const days = place?.days.filter((d) => d.date >= today).slice(0, 7) ?? [];
  // Only a recent forecast may warn, and only for the next three days: further
  // days are shown but are too uncertain to raise a warning.
  const worst = old ? undefined : [...days.slice(0, 3)].sort((a, b) => b.level - a.level)[0];

  const warning = worst && worst.level > 0 && view !== 'week' && (
    <div className={`fcwarn l${worst.level}`} role="status">
      <strong>{t(worst.level === 1 ? 'fcWarn1' : 'fcWarn2', { day: name(worst.date, days.indexOf(worst)) })}</strong>
      {onAlert && (
        <button type="button" className="btn small" onClick={onAlert}>
          {t('fcAlertFamily')}
        </button>
      )}
    </div>
  );
  if (view === 'warn') return warning || null;

  return (
    <section className="card forecast">
      <h3 className="sec">
        <Cloud />
        {t('fcTitle', { place: place?.name ?? 'Uvira' })}
      </h3>
      {days.length === 0 ? (
        <p className="hint">{busy ? t('accBusy') : t('fcNone')}</p>
      ) : (
        <>
          {warning}
          <ul className="fcdays">
            {days.map((d, i) => (
              <li key={d.date}>
                <b>{name(d.date, i)}</b>
                <span>
                  {t('fcRain', { mm: Math.round(d.rain) })}
                  {d.chance !== null && <small> · {d.chance} %</small>}
                  {temp(d)}
                </span>
                <span>{t('fcWind', { k: Math.round(d.gust) })}</span>
                <em className={`chip l${d.level}`}>{t(LEVEL[d.level])}</em>
              </li>
            ))}
          </ul>
          {foot}
          <p className="fcfoot">{t('fcWeek')}</p>
          <p className="fcfoot">{t('fcCaution')}</p>
        </>
      )}
    </section>
  );
}

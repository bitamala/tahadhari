import { useEffect, useState } from 'react';
import { STALE, cached, load, type Forecast as Data } from './weather';
import type { Key, Lang } from './i18n';

interface Props {
  t: (key: Key, vars?: Record<string, string | number>) => string;
  lang: Lang;
  /** Opens the screen where the family can be alerted. */
  onAlert?: () => void;
}

const LOCALE: Record<Lang, string> = { sw: 'sw', fr: 'fr', ln: 'fr', en: 'en' };
const LEVEL: Key[] = ['fcCalm', 'fcWatch', 'fcAlert', 'fcSevere'];

export default function Forecast({ t, lang, onAlert }: Props) {
  const [data, setData] = useState<Data | null>(cached);
  const [busy, setBusy] = useState(false);

  const refresh = (force: boolean) => {
    setBusy(true);
    load(force).then((d) => {
      setData(d);
      setBusy(false);
    });
  };
  useEffect(() => refresh(false), []);

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lubumbashi' });
  const days = data?.days.filter((d) => d.date >= today).slice(0, 3) ?? [];
  const old = !data || Date.now() - data.fetched > STALE;
  // Only a recent forecast may warn: an old one is shown, marked as old.
  const worst = old ? undefined : [...days].sort((a, b) => b.level - a.level)[0];
  const name = (date: string, i: number) =>
    date === today ? t('fcToday') : i === 1 && days[0]?.date === today ? t('fcTomorrow') : new Date(`${date}T12:00:00`).toLocaleDateString(LOCALE[lang], { weekday: 'long' });

  return (
    <section className="card forecast">
      <h3 className="sec">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 15a4 4 0 0 1-.500-8A5.500 5.500 0 0 1 17 8a3.500 3.500 0 0 1 0 7ZM8 19v2M12 18v3M16 19v2" />
        </svg>
        {t('fcTitle')}
      </h3>
      {days.length === 0 ? (
        <p className="hint">{busy ? t('accBusy') : t('fcNone')}</p>
      ) : (
        <>
          {worst && worst.level > 0 && (
            <div className={`fcwarn l${worst.level}`} role="status">
              <strong>{t(worst.level === 1 ? 'fcWarn1' : 'fcWarn2', { day: name(worst.date, days.indexOf(worst)) })}</strong>
              {onAlert && (
                <button type="button" className="btn small" onClick={onAlert}>
                  {t('fcAlertFamily')}
                </button>
              )}
            </div>
          )}
          <ul className="fcdays">
            {days.map((d, i) => (
              <li key={d.date}>
                <b>{name(d.date, i)}</b>
                <span>
                  {t('fcRain', { mm: Math.round(d.rain) })}
                  {d.chance !== null && <small> · {d.chance} %</small>}
                </span>
                <span>{t('fcWind', { k: Math.round(d.gust) })}</span>
                <em className={`chip l${d.level}`}>{t(LEVEL[d.level])}</em>
              </li>
            ))}
          </ul>
          <p className="fcfoot">
            {old ? t('fcOld') : t('fcAt', { h: new Date(data!.fetched).toLocaleTimeString(LOCALE[lang], { hour: '2-digit', minute: '2-digit' }) })}{' '}
            <button type="button" className="link noprint" disabled={busy} onClick={() => refresh(true)}>
              {busy ? t('accBusy') : t('fcRefresh')}
            </button>
          </p>
          <p className="fcfoot">{t('fcCaution')}</p>
        </>
      )}
    </section>
  );
}

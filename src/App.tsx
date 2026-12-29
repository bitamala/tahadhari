import { useEffect, useMemo, useState } from 'react';
import MapView from './MapView';
import { LANGS, firstLang, translator, type Key, type Lang } from './i18n';
import { assess, inArea, safePoints, type Level, type SafePoint } from './risk';
import type { LatLon } from './geo';

type Step = 'welcome' | 'home' | 'risk' | 'safe' | 'plan' | 'summary';

interface Plan {
  home: LatLon | null;
  safe: { name: string; kind: string; pos: LatLon | null; minutes: number; dist: number } | null;
  people: string;
  children: string;
  needHelp: string;
  whoChildren: string;
  whoHelp: string;
  whoPapers: string;
  contact: string;
  phone: string;
  bag: boolean[];
  saved: boolean;
}

const EMPTY: Plan = {
  home: null,
  safe: null,
  people: '',
  children: '',
  needHelp: '',
  whoChildren: '',
  whoHelp: '',
  whoPapers: '',
  contact: '',
  phone: '',
  bag: [false, false, false, false, false, false],
  saved: false,
};
const STORE = 'tahadhari.plan.v1';

function load(): Plan {
  try {
    const raw = localStorage.getItem(STORE);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const ICONS = {
  water: 'M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0M12 3 6 9.5h12Z',
  hill: 'M3 20 10 6l4 7 2-3 5 10ZM16 5h.01',
  lock: 'M6 11h12v9H6ZM9 11V8a3 3 0 0 1 6 0v3',
  signal: 'M4 18h.01M8 18v-3M12 18v-6M16 18v-9M20 18V6',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  alert: 'M12 4 3 20h18ZM12 10v4M12 17h.01',
};

const kindKey = (kind: string): Key =>
  (({ school: 'kind_school', college: 'kind_school', university: 'kind_school', place_of_worship: 'kind_place_of_worship', hospital: 'kind_hospital', clinic: 'kind_clinic', community_centre: 'kind_community_centre' }) as Record<string, Key>)[kind] ?? 'kind_school';

const round10 = (m: number) => Math.max(10, Math.round(m / 10) * 10);

export default function App() {
  const [lang, setLang] = useState<Lang>(firstLang);
  const [plan, setPlan] = useState<Plan>(load);
  const [step, setStep] = useState<Step>(() => (load().saved ? 'summary' : 'welcome'));
  const [note, setNote] = useState<Key | null>(null);
  const [eraseArmed, setEraseArmed] = useState(false);
  const t = useMemo(() => translator(lang), [lang]);

  useEffect(() => {
    localStorage.setItem('tahadhari.lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(plan));
  }, [plan]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const set = (patch: Partial<Plan>) => setPlan((p) => ({ ...p, ...patch }));
  const risk = useMemo(() => (plan.home ? assess(plan.home) : null), [plan.home]);
  const places = useMemo<SafePoint[]>(() => (plan.home ? safePoints(plan.home) : []), [plan.home]);

  const pickHome = (p: LatLon) => {
    if (!inArea(p)) return setNote('outside');
    setNote(null);
    set({ home: p, safe: null });
  };
  const locate = () => {
    if (!navigator.geolocation) return setNote('locFailed');
    navigator.geolocation.getCurrentPosition(
      (pos) => pickHome([pos.coords.latitude, pos.coords.longitude]),
      () => setNote('locFailed'),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };
  const erase = () => {
    if (!eraseArmed) return setEraseArmed(true);
    localStorage.removeItem(STORE);
    setPlan(EMPTY);
    setEraseArmed(false);
    setStep('welcome');
  };

  const levelBox = (kind: 'flood' | 'slide', level: Level, lines: string[]) => (
    <section className={`card risk risk-${level}`}>
      <div className="risk-head">
        <Icon d={kind === 'flood' ? ICONS.water : ICONS.hill} />
        <h3>{t(kind)}</h3>
        <span className="badge">{t(level)}</span>
      </div>
      {lines.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </section>
  );

  const steps: { id: Step; label: Key }[] = [
    { id: 'home', label: 'stepHome' },
    { id: 'risk', label: 'stepRisk' },
    { id: 'safe', label: 'stepSafe' },
    { id: 'plan', label: 'stepPlan' },
  ];
  const stepIndex = steps.findIndex((s) => s.id === step);

  return (
    <div className="app">
      <header className="top">
        <button className="brand" onClick={() => setStep(plan.saved ? 'summary' : 'welcome')}>
          <img src="/icon.svg" alt="" width="30" height="30" />
          <span>Tahadhari</span>
        </button>
        <label className="lang">
          <span className="sr">{t('language')}</span>
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
      </header>

      {stepIndex >= 0 && (
        <ol className="steps" aria-label="progress">
          {steps.map((s, i) => (
            <li key={s.id} className={i === stepIndex ? 'on' : i < stepIndex ? 'done' : ''}>
              <span>{i + 1}</span>
              {t(s.label)}
            </li>
          ))}
        </ol>
      )}

      <main>
        {step === 'welcome' && (
          <>
            <section className="hero">
              <h1>{t('tagline')}</h1>
              <p>{t('intro')}</p>
              <button className="btn primary" onClick={() => setStep('home')}>
                {t('start')}
              </button>
              {plan.saved && (
                <button className="btn" onClick={() => setStep('summary')}>
                  {t('seePlan')}
                </button>
              )}
            </section>
            <ul className="facts">
              <li>
                <Icon d={ICONS.lock} />
                {t('private')}
              </li>
              <li>
                <Icon d={ICONS.signal} />
                {t('offline')}
              </li>
              <li>
                <Icon d={ICONS.pin} />
                {t('area')}
              </li>
            </ul>
          </>
        )}

        {step === 'home' && (
          <>
            <h2>{t('mapTitle')}</h2>
            <p className="hint">{t('mapHint')}</p>
            <MapView home={plan.home} onPick={pickHome} label={t('mapTitle')} />
            {note && <p className="note">{t(note)}</p>}
            <div className="row">
              <button className="btn" onClick={locate}>
                {t('useLocation')}
              </button>
              <button className="btn primary" disabled={!plan.home} onClick={() => setStep('risk')}>
                {t('next')}
              </button>
            </div>
          </>
        )}

        {step === 'risk' && risk && (
          <>
            <h2>{t('riskTitle')}</h2>
            {levelBox(
              'flood',
              risk.flood,
              [
                risk.riverDist < 200 ? t('riverNear', { name: risk.riverName ?? t('unnamed'), d: round10(risk.riverDist) }) : t('noRiver'),
                ...(risk.lakeDist < 400 ? [t('lakeNear', { d: round10(risk.lakeDist) })] : []),
              ],
            )}
            {levelBox('slide', risk.slide, [t('slopeTxt', { s: Math.round(risk.slope) }), ...(risk.steepAbove ? [t('steepAbove')] : [])])}
            <p className="caution">
              <Icon d={ICONS.alert} />
              {t('caution')}
            </p>
            <div className="row">
              <button className="btn" onClick={() => setStep('home')}>
                {t('back')}
              </button>
              <button className="btn primary" onClick={() => setStep('safe')}>
                {t('next')}
              </button>
            </div>
          </>
        )}

        {step === 'safe' && plan.home && (
          <>
            <h2>{t('safeTitle')}</h2>
            <p className="hint">{places.length ? t('safeHint') : t('noSafe')}</p>
            <MapView home={plan.home} target={plan.safe?.pos ?? null} label={t('safeTitle')} />
            <ul className="places">
              {places.map((p) => {
                const on = !!plan.safe?.pos && plan.safe.name === p.name && plan.safe.pos[0] === p.pos[0];
                return (
                  <li key={p.name + p.pos.join()} className={on ? 'card on' : 'card'}>
                    <div>
                      <strong>{p.name}</strong>
                      <span>
                        {t(kindKey(p.kind))} · {t('walk', { m: p.minutes, d: round10(p.dist) })}
                      </span>
                      {p.crossesWater && <em>{t('crosses')}</em>}
                    </div>
                    <button className={on ? 'btn small primary' : 'btn small'} onClick={() => set({ safe: { name: p.name, kind: p.kind, pos: p.pos, minutes: p.minutes, dist: p.dist } })}>
                      {on ? t('chosen') : t('choose')}
                    </button>
                  </li>
                );
              })}
            </ul>
            <label className="own">
              {t('ownPlace')}
              <input
                type="text"
                maxLength={60}
                value={plan.safe && !plan.safe.pos ? plan.safe.name : ''}
                onChange={(e) => set({ safe: e.target.value ? { name: e.target.value, kind: 'own', pos: null, minutes: 0, dist: 0 } : null })}
              />
            </label>
            <div className="row">
              <button className="btn" onClick={() => setStep('risk')}>
                {t('back')}
              </button>
              <button className="btn primary" onClick={() => setStep('plan')}>
                {t('next')}
              </button>
            </div>
          </>
        )}

        {step === 'plan' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              set({ saved: true });
              setStep('summary');
            }}
          >
            <h2>{t('planTitle')}</h2>
            <div className="grid3">
              {(['people', 'children', 'needHelp'] as const).map((k) => (
                <label key={k}>
                  {t(k)}
                  <input type="number" inputMode="numeric" min="0" max="40" value={plan[k]} onChange={(e) => set({ [k]: e.target.value })} />
                </label>
              ))}
            </div>
            {(['whoChildren', 'whoHelp', 'whoPapers'] as const).map((k) => (
              <label key={k}>
                {t(k)}
                <input type="text" maxLength={40} placeholder={t('nameHint')} value={plan[k]} onChange={(e) => set({ [k]: e.target.value })} />
              </label>
            ))}
            <label>
              {t('contact')}
              <input type="text" maxLength={40} placeholder={t('nameHint')} value={plan.contact} onChange={(e) => set({ contact: e.target.value })} />
            </label>
            <label>
              {t('phone')}
              <input type="tel" inputMode="tel" maxLength={20} value={plan.phone} onChange={(e) => set({ phone: e.target.value })} />
            </label>
            <fieldset>
              <legend>{t('bag')}</legend>
              {plan.bag.map((on, i) => (
                <label key={i} className="check">
                  <input type="checkbox" checked={on} onChange={() => set({ bag: plan.bag.map((b, j) => (j === i ? !b : b)) })} />
                  {t(`bag${i + 1}` as Key)}
                </label>
              ))}
            </fieldset>
            <div className="row">
              <button type="button" className="btn" onClick={() => setStep('safe')}>
                {t('back')}
              </button>
              <button type="submit" className="btn primary">
                {t('save')}
              </button>
            </div>
          </form>
        )}

        {step === 'summary' && (
          <>
            <h2>{t('ourPlan')}</h2>
            <section className="card go">
              <span>{t('goTo')}</span>
              <strong>{plan.safe?.name ?? t('notChosen')}</strong>
              {plan.safe?.pos && <small>{t('walk', { m: plan.safe.minutes, d: round10(plan.safe.dist) })}</small>}
            </section>
            {risk && (
              <p className="levels">
                <span className={`chip risk-${risk.flood}`}>
                  {t('flood')}: {t(risk.flood)}
                </span>
                <span className={`chip risk-${risk.slide}`}>
                  {t('slide')}: {t(risk.slide)}
                </span>
              </p>
            )}
            <section className="card">
              <h3>{t('leaveTitle')}</h3>
              <ul className="list">
                {[1, 2, 3, 4, 5].map((i) => (
                  <li key={i}>{t(`leave${i}` as Key)}</li>
                ))}
              </ul>
            </section>
            {(plan.whoChildren || plan.whoHelp || plan.whoPapers || plan.contact) && (
              <section className="card">
                <h3>{t('roles')}</h3>
                <ul className="list">
                  {plan.whoChildren && (
                    <li>
                      <b>{plan.whoChildren}</b> {t('takesChildren')}
                    </li>
                  )}
                  {plan.whoHelp && (
                    <li>
                      <b>{plan.whoHelp}</b> {t('helps')}
                    </li>
                  )}
                  {plan.whoPapers && (
                    <li>
                      <b>{plan.whoPapers}</b> {t('takesPapers')}
                    </li>
                  )}
                  {plan.contact && (
                    <li>
                      {t('call')} <b>{plan.contact}</b> {plan.phone}
                    </li>
                  )}
                </ul>
              </section>
            )}
            <section className="card">
              <h3>{t('bag')}</h3>
              <ul className="list bag">
                {plan.bag.map((on, i) => (
                  <li key={i} className={on ? 'ok' : ''}>
                    {t(`bag${i + 1}` as Key)}
                  </li>
                ))}
              </ul>
            </section>
            <p className="caution">
              <Icon d={ICONS.alert} />
              {t('caution')}
            </p>
            <div className="row noprint">
              <button className="btn" onClick={() => setStep('home')}>
                {t('edit')}
              </button>
              <button className="btn primary" onClick={() => window.print()}>
                {t('print')}
              </button>
            </div>
            <button className="link noprint" onClick={erase} onBlur={() => setEraseArmed(false)}>
              {eraseArmed ? t('eraseSure') : t('erase')}
            </button>
          </>
        )}
      </main>

      <footer className="noprint">
        <p>{t('private')}</p>
        <p>{t('sources')}</p>
      </footer>
    </div>
  );
}

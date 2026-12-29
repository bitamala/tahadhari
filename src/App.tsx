import { useEffect, useMemo, useRef, useState } from 'react';
import MapView from './MapView';
import Papers from './Papers';
import { clearPapers } from './paperStore';
import { account, leave, normalisePhone, sendSms, smsReady } from './cloud';
import Forecast from './Forecast';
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
  contacts: { name: string; phone: string }[];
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
  contacts: [],
  phone: '',
  bag: [false, false, false, false, false, false],
  saved: false,
};
const STORE = 'tahadhari.plan.v1';

function load(): Plan {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return EMPTY;
    const p: Plan = { ...EMPTY, ...JSON.parse(raw) };
    // Plans saved before several people could be alerted had one contact.
    if (!p.contacts.length && (p.contact || p.phone)) p.contacts = [{ name: p.contact, phone: p.phone }];
    return p;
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
  house: 'M4 11 12 4l8 7v9H4ZM10 20v-6h4v6',
  flag: 'M6 21V4M6 5h11l-2 4 2 4H6',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  speaker: 'M4 10v4h4l5 4V6L8 10ZM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
  stop: 'M7 7h10v10H7Z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4',
  target: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3M12 19v3M2 12h3M19 12h3',
  check: 'M5 12.5 10 17l9-10',
  bag: 'M6 8h12l1 12H5ZM9 8V6a3 3 0 0 1 6 0v2',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.500 20a6.500 6.500 0 0 1 13 0M17 11a3 3 0 1 0-1-5.800M18 14.500a5.500 5.500 0 0 1 3.500 5.500',
  phone: 'M6 3h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L16 12.500l5 1.500v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.500 5.600 12 3Z',
};

const HeroArt = () => (
  <svg className="art" viewBox="0 0 320 180" aria-hidden="true">
    <circle cx="258" cy="46" r="22" fill="#eca327" />
    <path d="M0 132 70 70l44 40 40-52 60 62 46-34 60 46v48H0Z" fill="#dfe0ee" />
    <path d="M0 150 92 96l58 42 54-30 116 44v28H0Z" fill="#c9cbe3" />
    <g fill="none" stroke="#3b3a5e" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M122 142V98l38-30 38 30v44" fill="#fff" />
      <path d="M150 142v-24h20v24" />
    </g>
    <g fill="none" stroke="#4faac6" strokeWidth="7" strokeLinecap="round">
      <path d="M-6 150c20-14 40-14 60 0s40 14 60 0 40-14 60 0 40 14 60 0 40-14 60 0 30 10 36 6" />
      <path d="M-6 170c20-14 40-14 60 0s40 14 60 0 40-14 60 0 40 14 60 0 40-14 60 0 30 10 36 6" opacity="0.55" />
    </g>
  </svg>
);

function Stepper({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const n = Math.max(0, parseInt(value || '0', 10) || 0);
  return (
    <div className="stepper">
      <span>{label}</span>
      <div>
        <button type="button" aria-label={`${label} −`} disabled={n === 0} onClick={() => onChange(String(n - 1))}>
          −
        </button>
        <output>{n}</output>
        <button type="button" aria-label={`${label} +`} disabled={n >= 40} onClick={() => onChange(String(n + 1))}>
          +
        </button>
      </div>
    </div>
  );
}

const kindKey = (kind: string): Key =>
  (({ school: 'kind_school', college: 'kind_school', university: 'kind_school', place_of_worship: 'kind_place_of_worship', hospital: 'kind_hospital', clinic: 'kind_clinic', community_centre: 'kind_community_centre' }) as Record<string, Key>)[kind] ?? 'kind_school';

const round10 = (m: number) => Math.max(10, Math.round(m / 10) * 10);

export default function App() {
  const [lang, setLang] = useState<Lang>(firstLang);
  const [plan, setPlan] = useState<Plan>(load);
  const [step, setStep] = useState<Step>(() => (load().saved ? 'summary' : 'welcome'));
  const [note, setNote] = useState<Key | null>(null);
  const [eraseArmed, setEraseArmed] = useState(false);
  const [papersVersion, setPapersVersion] = useState(0);
  const [locating, setLocating] = useState(false);
  const [smsOn, setSmsOn] = useState(false);
  const [smsBusy, setSmsBusy] = useState(false);
  const [smsNote, setSmsNote] = useState<{ text: string; bad: boolean } | null>(null);
  useEffect(() => {
    if (step === 'summary' && account()) smsReady().then(setSmsOn);
  }, [step, papersVersion]);
  const [alertKind, setAlertKind] = useState<'leaving' | 'arrived'>('leaving');
  const t = useMemo(() => translator(lang), [lang]);
  // French puts a space before a colon.
  const colon = lang === 'fr' ? ' : ' : ': ';
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const read = () => setVoices(speechSynthesis.getVoices());
    read();
    speechSynthesis.addEventListener('voiceschanged', read);
    return () => speechSynthesis.removeEventListener('voiceschanged', read);
  }, []);
  const voice = useMemo(() => voices.find((v) => v.lang.toLowerCase().startsWith(lang)) ?? null, [voices, lang]);

  useEffect(() => {
    localStorage.setItem('tahadhari.lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(plan));
  }, [plan]);
  useEffect(() => {
    window.scrollTo(0, 0);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    setSpeaking(false);
  }, [step, lang]);

  const set = (patch: Partial<Plan>) => setPlan((p) => ({ ...p, ...patch }));
  const risk = useMemo(() => (plan.home ? assess(plan.home) : null), [plan.home]);
  const overall: Level = risk ? (risk.flood === 'high' || risk.slide === 'high' ? 'high' : risk.flood === 'medium' || risk.slide === 'medium' ? 'medium' : 'none') : 'none';
  const places = useMemo<SafePoint[]>(() => (plan.home ? safePoints(plan.home) : []), [plan.home]);

  const pickHome = (p: LatLon) => {
    if (!inArea(p)) return setNote('outside');
    setNote(null);
    set({ home: p, safe: null });
  };
  // The position is asked by itself when the map opens.
  // A home already chosen is never replaced by an automatic answer.
  const locate = (auto = false) => {
    if (!navigator.geolocation) return auto ? undefined : setNote('locFailed');
    setLocating(true);
    const done = (pos: GeolocationPosition) => {
      setLocating(false);
      const p: LatLon = [pos.coords.latitude, pos.coords.longitude];
      if (auto && (homeRef.current || !inArea(p))) return inArea(p) ? undefined : setNote('outsideAuto');
      pickHome(p);
      if (auto) setNote('locFound');
    };
    const fail = (err: GeolocationPositionError) => {
      setLocating(false);
      setNote(err.code === err.PERMISSION_DENIED ? 'locBlocked' : 'locFailed');
    };
    navigator.geolocation.getCurrentPosition(
      done,
      // Second try without GPS: the network position answers faster indoors.
      (err) => (err.code === err.PERMISSION_DENIED ? fail(err) : navigator.geolocation.getCurrentPosition(done, fail, { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 })),
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };
  const homeRef = useRef(plan.home);
  homeRef.current = plan.home;
  useEffect(() => {
    if (step === 'home' && !plan.home) locate(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  const erase = () => {
    if (!eraseArmed) return setEraseArmed(true);
    localStorage.removeItem(STORE);
    // Copies on this phone go; copies already saved online stay in the account.
    Promise.all([clearPapers(), leave()]).then(() => setPapersVersion((v) => v + 1));
    setPlan(EMPTY);
    setEraseArmed(false);
    setStep('welcome');
  };

  const levelBox = (kind: 'flood' | 'slide', level: Level, lines: string[]) => (
    <section className={`card risk risk-${level}`}>
      <div className="risk-head">
        <span className="ricon">
          <Icon d={kind === 'flood' ? ICONS.water : ICONS.hill} />
        </span>
        <div>
          <h3>{t(kind)}</h3>
          <strong className="lvl">{t(level)}</strong>
        </div>
      </div>
      <div className="meter" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {lines.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </section>
  );

  const tabs: { id: Step; label: Key; icon: keyof typeof ICONS }[] = [
    { id: 'home', label: 'stepHome', icon: 'house' },
    { id: 'risk', label: 'stepRisk', icon: 'alert' },
    { id: 'safe', label: 'stepSafe', icon: 'flag' },
    { id: 'plan', label: 'stepPlan', icon: 'list' },
  ];

  // Spoken reading, when this phone has a voice for the chosen language.
  const speakText = (text: string) => {
    if (speaking) {
      speechSynthesis.cancel();
      return setSpeaking(false);
    }
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice!.lang;
    u.rate = 0.9;
    u.onend = u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    speechSynthesis.speak(u);
  };
  const listen = (text: string) =>
    voice && (
      <button className="listen noprint" onClick={() => speakText(text)}>
        <Icon d={speaking ? ICONS.stop : ICONS.speaker} />
        {speaking ? t('stopListen') : t('listen')}
      </button>
    );

  const go = (id: Step) => setStep(id === 'plan' && plan.saved ? 'summary' : id);
  const isOn = (id: Step) => id === step || (id === 'plan' && step === 'summary');
  const setContact = (i: number, patch: Partial<{ name: string; phone: string }>) =>
    set({ contacts: plan.contacts.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  // People with a usable number, written with the country code.
  const people = plan.contacts
    .map((c) => ({ name: c.name.trim(), phone: normalisePhone(c.phone) ?? '' }))
    .filter((c) => c.phone)
    .slice(0, 5);
  const place = plan.safe?.name ?? t('aSafePlace');
  const alertText = t(alertKind === 'leaving' ? 'msgLeavingText' : 'msgArrivedText', { place });
  // WhatsApp and other apps also get a map link to the place; an SMS stays short.
  const alertLong = plan.safe?.pos ? `${alertText} https://www.openstreetmap.org/?mlat=${plan.safe.pos[0]}&mlon=${plan.safe.pos[1]}#map=17/${plan.safe.pos[0]}/${plan.safe.pos[1]}` : alertText;
  const numbers = people.map((c) => `+${c.phone}`).join(',');
  const smsLink = /iPhone|iPad|iPod/.test(navigator.userAgent)
    ? `sms:/open?addresses=${numbers}&body=${encodeURIComponent(alertText)}`
    : `sms:${numbers}?body=${encodeURIComponent(alertText)}`;
  const sendThrough = async () => {
    setSmsBusy(true);
    setSmsNote(null);
    const res = await sendSms(alertKind, lang, plan.safe?.name ?? '', account() ?? '', people.map((c) => c.phone));
    setSmsBusy(false);
    setSmsNote(typeof res === 'string' ? { text: t(res), bad: true } : { text: t('smsSent', { n: res.sent, f: res.failed, l: res.left }), bad: res.sent === 0 });
  };
  const stepIdx = tabs.findIndex((s) => isOn(s.id));
  const riskSpeech = risk
    ? [
        `${t('flood')}${colon}${t(risk.flood)}.`,
        risk.riverDist < 200 ? t('riverNear', { name: risk.riverName ?? t('unnamed'), d: round10(risk.riverDist) }) : t('noRiver'),
        risk.lakeDist < 400 ? t('lakeNear', { d: round10(risk.lakeDist) }) : '',
        `${t('slide')}${colon}${t(risk.slide)}.`,
        t('caution'),
      ].join(' ')
    : '';
  const planSpeech = [
    `${t('goTo')} ${plan.safe?.name ?? t('notChosen')}.`,
    `${t('leaveTitle')}${colon.trimEnd()}`,
    ...[1, 2, 3, 4, 5].map((i) => t(`leave${i}` as Key) + '.'),
    plan.whoChildren ? `${plan.whoChildren} ${t('takesChildren')}.` : '',
    plan.whoHelp ? `${plan.whoHelp} ${t('helps')}.` : '',
    plan.whoPapers ? `${plan.whoPapers} ${t('takesPapers')}.` : '',
  ].join(' ');

  return (
    <div className="app">
      <header className="top noprint">
        <div className="top-in">
          <button className="brand" onClick={() => setStep('welcome')}>
            <img src="/icon.svg" alt="" width="38" height="38" />
            <span className="wordmark">
              Taha<i>dhari</i>
            </span>
          </button>
          <nav className="nav" aria-label={t('stepPlan')}>
            {tabs.map((s) => (
              <button key={s.id} className={isOn(s.id) ? 'on' : ''} disabled={s.id !== 'home' && !plan.home} onClick={() => go(s.id)}>
                {t(s.label)}
              </button>
            ))}
          </nav>
          <div className="top-end">
            <button className="btn primary cta" onClick={() => setStep(plan.saved ? 'summary' : 'home')}>
              {plan.saved ? t('seePlan') : t('start')}
            </button>
            <label className="lang">
              <span className="sr">{t('language')}</span>
              <Icon d={ICONS.globe} />
              <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      <main>
        {stepIdx >= 0 && (
          <div className="progress noprint">
            <div className="bars">
              {tabs.map((s, i) => (
                <i key={s.id} className={i <= stepIdx ? 'on' : ''} />
              ))}
            </div>
            <span>
              {stepIdx + 1} / 4 · {t(tabs[stepIdx].label)}
            </span>
          </div>
        )}
        {step === 'welcome' && (
          <>
            <section className="hero">
              <HeroArt />
              <span className="eyebrow">{t('eyebrow')}</span>
              <h1>{t('tagline')}</h1>
              <p>{t('intro')}</p>
              <div className="hero-actions">
                <button className="btn primary" onClick={() => setStep('home')}>
                  {t('start')}
                </button>
                {plan.saved && (
                  <button className="btn" onClick={() => setStep('summary')}>
                    {t('seePlan')}
                  </button>
                )}
              </div>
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
            <Forecast t={t} lang={lang} home={plan.home} view="town" />
            <section className="card howcard">
              <h2>{t('howTitle')}</h2>
              <ol className="how">
                {tabs.map((s, i) => (
                  <li key={s.id}>
                    <span className="num">{i + 1}</span>
                    <div>
                      <strong>{t(s.label)}</strong>
                      <p>{t(`how_${s.id}` as Key)}</p>
                    </div>
                    <Icon d={ICONS[s.icon]} />
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}

        {step === 'home' && (
          <div className="split">
            <div className="s-head">
              <h2>{t('mapTitle')}</h2>
              <p className="hint">{t('mapHint')}</p>
            </div>
            <div className="s-map mapwrap">
              <MapView home={plan.home} onPick={pickHome} label={t('mapTitle')} />
              <button className="fab" onClick={() => locate()} disabled={locating}>
                <Icon d={ICONS.target} />
                {locating ? t('locating') : t('useLocation')}
              </button>
            </div>
            <div className="s-body">
              {note && <p className={note === 'locFound' ? 'fine' : note === 'outsideAuto' ? 'hint' : 'note'} role="status">{t(note)}</p>}
              <div className="row one">
                <button className="btn primary" disabled={!plan.home} onClick={() => setStep('risk')}>
                  {t('next')}
                </button>
              </div>
              <p className="caution">
                <Icon d={ICONS.lock} />
                {t('private')}
              </p>
            </div>
          </div>
        )}

        {step === 'risk' && risk && (
          <div className="page">
            <div className="titlebar">
              <h2>{t('riskTitle')}</h2>
              {listen(riskSpeech)}
            </div>
            <section className={`verdict v-${overall}`}>
              <span className="vicon">
                <Icon d={overall === 'none' ? ICONS.house : ICONS.alert} />
              </span>
              <div>
                <strong>{t(overall === 'high' ? 'verdictHigh' : overall === 'medium' ? 'verdictMedium' : 'verdictNone')}</strong>
                <p>{t(overall === 'none' ? 'verdictNoneSub' : risk.flood === overall && risk.slide === overall ? 'verdictBoth' : risk.flood === overall ? 'verdictFlood' : 'verdictSlide')}</p>
              </div>
            </section>
            <div className="cards2">
              {levelBox('flood', risk.flood, [
                risk.riverDist < 200 ? t('riverNear', { name: risk.riverName ?? t('unnamed'), d: round10(risk.riverDist) }) : t('noRiver'),
                ...(risk.lakeDist < 400 ? [t('lakeNear', { d: round10(risk.lakeDist) })] : []),
              ])}
              {levelBox('slide', risk.slide, [t('slopeTxt', { s: Math.round(risk.slope) }), ...(risk.steepAbove ? [t('steepAbove')] : [])])}
            </div>
            <section className="card todo">
              <h3>{t('doTitle')}</h3>
              <ol>
                {(overall === 'none' ? (['doN1', 'doN2', 'doN3'] as const) : (['do1', 'do2', 'do3'] as const)).map((k, i) => (
                  <li key={k}>
                    <span>{i + 1}</span>
                    {t(k)}
                  </li>
                ))}
              </ol>
            </section>
            <Forecast t={t} lang={lang} home={plan.home} view="home" />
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
          </div>
        )}

        {step === 'safe' && plan.home && (
          <div className="split">
            <div className="s-head">
              <h2>{t('safeTitle')}</h2>
              <p className="hint">{places.length ? t('safeHint') : t('noSafe')}</p>
            </div>
            <div className="s-map">
              <MapView home={plan.home} target={plan.safe?.pos ?? null} label={t('safeTitle')} />
            </div>
            <div className="s-body">
              <ul className="places">
                {places.map((p) => {
                  const on = !!plan.safe?.pos && plan.safe.name === p.name && plan.safe.pos[0] === p.pos[0];
                  return (
                    <li key={p.name + p.pos.join()} className={on ? 'card on' : 'card'}>
                      <span className="mins">
                        <b>{p.minutes}</b>min
                      </span>
                      <div>
                        <strong>{p.name}</strong>
                        <span>
                          {t(kindKey(p.kind))} · {t('walk', { m: p.minutes, d: round10(p.dist) })}
                        </span>
                        {p.crossesWater && <em>{t('crosses')}</em>}
                      </div>
                      <button className={on ? 'btn small primary' : 'btn small'} onClick={() => set({ safe: { name: p.name, kind: p.kind, pos: p.pos, minutes: p.minutes, dist: p.dist } })}>
                        {on && <Icon d={ICONS.check} />}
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
            </div>
          </div>
        )}

        {step === 'plan' && (
          <form
            className="page"
            onSubmit={(e) => {
              e.preventDefault();
              set({ saved: true });
              setStep('summary');
            }}
          >
            <h2>{t('planTitle')}</h2>
            <div className="formgrid">
              <section className="card">
                <h3 className="sec">
                  <Icon d={ICONS.people} />
                  {t('household')}
                </h3>
                {(['people', 'children', 'needHelp'] as const).map((k) => (
                  <Stepper key={k} label={t(k)} value={plan[k]} onChange={(v) => set({ [k]: v })} />
                ))}
                {(['whoChildren', 'whoHelp', 'whoPapers'] as const).map((k) => (
                  <label key={k}>
                    {t(k)}
                    <input type="text" maxLength={40} placeholder={t('nameHint')} value={plan[k]} onChange={(e) => set({ [k]: e.target.value })} />
                  </label>
                ))}
              </section>
              <div>
                <section className="card">
                  <h3 className="sec">
                    <Icon d={ICONS.phone} />
                    {t('alertPeople')}
                  </h3>
                  <p className="hint">{t('alertPeopleHint')}</p>
                  {plan.contacts.map((c, i) => (
                    <div className="person" key={i}>
                      <input type="text" maxLength={40} aria-label={t('personName')} placeholder={t('personName')} value={c.name} onChange={(e) => setContact(i, { name: e.target.value })} />
                      <input type="tel" inputMode="tel" maxLength={20} aria-label={t('phone')} placeholder="+243…" value={c.phone} onChange={(e) => setContact(i, { phone: e.target.value })} />
                      <button type="button" className="link" onClick={() => set({ contacts: plan.contacts.filter((_, j) => j !== i) })}>
                        {t('remove')}
                      </button>
                    </div>
                  ))}
                  {plan.contacts.length < 5 && (
                    <button type="button" className="btn small" onClick={() => set({ contacts: [...plan.contacts, { name: '', phone: '' }] })}>
                      {t('addPerson')}
                    </button>
                  )}
                </section>
                <fieldset className="card">
                  <legend>
                    <Icon d={ICONS.bag} />
                    {t('bag')}
                  </legend>
                  {plan.bag.map((on, i) => (
                    <label key={i} className={on ? 'check ok' : 'check'}>
                      <input type="checkbox" checked={on} onChange={() => set({ bag: plan.bag.map((b, j) => (j === i ? !b : b)) })} />
                      {t(`bag${i + 1}` as Key)}
                    </label>
                  ))}
                </fieldset>
              </div>
            </div>
            <Papers t={t} editable version={papersVersion} />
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
          <div className="page">
            <div className="titlebar">
              <h2>{t('ourPlan')}</h2>
              {listen(planSpeech)}
            </div>
            <Forecast t={t} lang={lang} home={plan.home} view="warn" onAlert={() => document.querySelector('.alert')?.scrollIntoView({ behavior: 'smooth' })} />
            <div className="cards2">
              <div>
                <section className="card go">
                  <Icon d={ICONS.flag} />
                  <span>{t('goTo')}</span>
                  <strong>{plan.safe?.name ?? t('notChosen')}</strong>
                  {plan.safe?.pos && <small>{t('walk', { m: plan.safe.minutes, d: round10(plan.safe.dist) })}</small>}
                </section>
                {risk && (
                  <p className="levels">
                    <span className={`chip risk-${risk.flood}`}>
                      {t('flood')}
                      {colon}
                      {t(risk.flood)}
                    </span>
                    <span className={`chip risk-${risk.slide}`}>
                      {t('slide')}
                      {colon}
                      {t(risk.slide)}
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
              </div>
              <div>
                {(plan.whoChildren || plan.whoHelp || plan.whoPapers) && (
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
              </div>
            </div>
            <section className="card alert noprint">
              <h3 className="sec">
                <Icon d={ICONS.bell} />
                {t('alertTitle')}
              </h3>
              <p className="hint">{t('alertHint')}</p>
              <div className="chips" role="group">
                {(['leaving', 'arrived'] as const).map((k) => (
                  <button key={k} type="button" className={alertKind === k ? 'chipbtn on' : 'chipbtn'} aria-pressed={alertKind === k} onClick={() => setAlertKind(k)}>
                    {t(k === 'leaving' ? 'msgLeaving' : 'msgArrived')}
                  </button>
                ))}
              </div>
              <blockquote>{alertText}</blockquote>
              {people.length > 0 ? (
                <>
                  <a className="btn primary wide" href={smsLink}>
                    {t('smsAll', { n: people.length })}
                  </a>
                  {smsOn && account() && (
                    <>
                      <button type="button" className="btn wide" disabled={smsBusy} onClick={sendThrough}>
                        {smsBusy ? t('accBusy') : t('smsThrough', { n: people.length })}
                      </button>
                      <p className="fcfoot">{t('smsThroughHint')}</p>
                    </>
                  )}
                  {smsNote && (
                    <p className={smsNote.bad ? 'note' : 'fine'} role="status">
                      {smsNote.text}
                    </p>
                  )}
                  <ul className="people">
                    {people.map((c) => (
                      <li key={c.phone}>
                        <span>
                          <b>{c.name || `+${c.phone}`}</b>
                          {c.name && <small>+{c.phone}</small>}
                        </span>
                        <a className="btn small" href={`https://wa.me/${c.phone}?text=${encodeURIComponent(alertLong)}`} target="_blank" rel="noreferrer">
                          WhatsApp
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="note">{t('noPeople')}</p>
              )}
              {'share' in navigator && (
                <button type="button" className="btn wide" onClick={() => navigator.share({ text: alertLong }).catch(() => {})}>
                  {t('otherApp')}
                </button>
              )}
            </section>
            <Papers t={t} editable={false} version={papersVersion} />
            <Forecast t={t} lang={lang} home={plan.home} view="week" />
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
          </div>
        )}
      </main>

      <footer className="noprint">
        <div className="foot-in">
          <div className="foot-brand">
            <span className="wordmark">
              Taha<i>dhari</i>
            </span>
            <p>{t('tagline')}</p>
          </div>
          <div>
            <h4>
              <Icon d={ICONS.lock} />
              {t('footPrivacy')}
            </h4>
            <p>{t('private')}</p>
            <p>{t('offline')}</p>
          </div>
          <div>
            <h4>
              <Icon d={ICONS.pin} />
              {t('footData')}
            </h4>
            <p>{t('sources')}</p>
            <a href="https://github.com/bitamala/tahadhari" target="_blank" rel="noreferrer">
              {t('sourceCode')}
            </a>
          </div>
        </div>
        <p className="foot-end">© 2026 Tahadhari · {t('area')}</p>
      </footer>

      {step !== 'welcome' && (
        <nav className="tabs noprint" aria-label={t('stepPlan')}>
          {tabs.map((s) => (
            <button key={s.id} className={isOn(s.id) ? 'on' : ''} disabled={s.id !== 'home' && !plan.home} aria-current={isOn(s.id) ? 'step' : undefined} onClick={() => go(s.id)}>
              <Icon d={ICONS[s.icon]} />
              {t(s.label)}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

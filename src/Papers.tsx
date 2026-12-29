import { useEffect, useMemo, useState } from 'react';
import { addPaper, listPapers, removePaper, type Paper } from './paperStore';
import { account, cloudAvailable, enter, forget, leave, setSyncOn, sync, syncOn, type CloudError } from './cloud';
import type { Key } from './i18n';

const TYPES = ['birth', 'diploma', 'id', 'land', 'health', 'other'] as const;

interface Props {
  t: (key: Key, vars?: Record<string, string | number>) => string;
  editable: boolean;
  version: number;
}

const Svg = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default function Papers({ t, editable, version }: Props) {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [type, setType] = useState<string>('birth');
  const [open, setOpen] = useState<Paper | null>(null);
  const [failed, setFailed] = useState(false);

  // Account and syncing
  const [phone, setPhone] = useState<string | null>(account);
  const [online, setOnline] = useState(syncOn);
  const [form, setForm] = useState({ phone: '', code: '' });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ key: Key; n?: number; bad?: boolean } | null>(null);

  const refresh = () => listPapers().then(setPapers, () => setPapers([]));
  useEffect(() => {
    refresh();
    setPhone(account());
  }, [version]);

  const urls = useMemo(() => new Map(papers.map((p) => [p.id, URL.createObjectURL(p.blob)])), [papers]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  const runSync = async () => {
    setBusy(true);
    const res = await sync();
    setBusy(false);
    setMessage(typeof res === 'number' ? { key: 'syncDone', n: res } : { key: res, bad: true });
    refresh();
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      await addPaper(file, type);
      setFailed(false);
    } catch {
      setFailed(true);
    }
    await refresh();
    if (phone && online) runSync();
  };

  const remove = async (p: Paper) => {
    await removePaper(p.id);
    if (p.remoteId && phone && online) await forget(p.remoteId).catch(() => {});
    refresh();
  };

  const submit = async (mode: 'create' | 'signin') => {
    setBusy(true);
    setMessage(null);
    const error: CloudError | null = await enter(mode, form.phone, form.code);
    setBusy(false);
    if (error) return setMessage({ key: error, bad: true });
    setPhone(account());
    setOnline(true);
    setForm({ phone: '', code: '' });
    runSync();
  };

  const toggle = (on: boolean) => {
    setSyncOn(on);
    setOnline(on);
    setMessage(on ? null : { key: 'syncOff' });
    if (on) runSync();
  };

  if (!editable && papers.length === 0) return null;

  return (
    <section className="card papers">
      <h3 className="sec">
        <Svg d="M7 3h7l4 4v14H7ZM14 3v4h4M10 12h5M10 16h5" />
        {t('docsTitle')}
      </h3>
      {editable ? <p className="hint">{t('docsHint')}</p> : <p className="hint">{t('docsCount', { n: papers.length })}</p>}

      {papers.length > 0 && (
        <ul className="thumbs">
          {papers.map((p) => (
            <li key={p.id}>
              <button type="button" className="thumb" onClick={() => setOpen(p)} aria-label={t(`doc_${p.type}` as Key)}>
                <img src={urls.get(p.id)} alt="" />
              </button>
              <span>{t(`doc_${p.type}` as Key)}</span>
              <small className={p.remoteId ? 'where on' : 'where'}>{p.remoteId ? t('whereOnline') : t('wherePhone')}</small>
              {editable && (
                <button type="button" className="link" onClick={() => remove(p)}>
                  {t('remove')}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {editable && (
        <div className="addpaper">
          <label>
            {t('docType')}
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((k) => (
                <option key={k} value={k}>
                  {t(`doc_${k}` as Key)}
                </option>
              ))}
            </select>
          </label>
          <label className="btn filebtn">
            {t('addDoc')}
            <input type="file" accept="image/*" capture="environment" onChange={onFile} />
          </label>
          {failed && <p className="note">{t('docFailed')}</p>}
        </div>
      )}

      {editable && cloudAvailable && (
        <div className="account">
          <h4>
            <Svg d="M7 18a4.500 4.500 0 0 1-.500-9A6 6 0 0 1 18 8.500 4.800 4.800 0 0 1 17.500 18ZM12 11v5M9.500 13.500 12 11l2.500 2.500" />
            {t('accTitle')}
          </h4>
          {phone ? (
            <>
              <p className="who">{t('accSignedIn', { p: `+${phone}` })}</p>
              <label className={online ? 'check ok' : 'check'}>
                <input type="checkbox" checked={online} disabled={busy} onChange={(e) => toggle(e.target.checked)} />
                {t('syncOn')}
              </label>
              <div className="accrow">
                <button type="button" className="btn small" disabled={busy || !online} onClick={runSync}>
                  {busy ? t('accBusy') : t('syncNow')}
                </button>
                <button
                  type="button"
                  className="link"
                  onClick={() =>
                    leave().then(() => {
                      setPhone(null);
                      setMessage(null);
                    })
                  }
                >
                  {t('accSignOut')}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="hint">{t('accHint')}</p>
              <label>
                {t('phone')}
                <input type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="+243…" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </label>
              <label>
                {t('accCode')}
                <input type="password" autoComplete="off" maxLength={40} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
              </label>
              <div className="accrow">
                <button type="button" className="btn small primary" disabled={busy} onClick={() => submit('create')}>
                  {busy ? t('accBusy') : t('accCreate')}
                </button>
                <button type="button" className="btn small" disabled={busy} onClick={() => submit('signin')}>
                  {t('accSignIn')}
                </button>
              </div>
            </>
          )}
          {message && (
            <p className={message.bad ? 'note' : 'fine'} role="status">
              {t(message.key, { n: message.n ?? 0 })}
            </p>
          )}
        </div>
      )}

      {open && (
        <div className="viewer noprint" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <img src={urls.get(open.id)} alt={t(`doc_${open.type}` as Key)} />
          <button type="button" className="btn primary" onClick={() => setOpen(null)}>
            {t('close')}
          </button>
        </div>
      )}
    </section>
  );
}

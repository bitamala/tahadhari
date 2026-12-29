import { useEffect, useMemo, useState } from 'react';
import { addPaper, listPapers, removePaper, type Paper } from './paperStore';
import type { Key } from './i18n';

const TYPES = ['birth', 'diploma', 'id', 'land', 'health', 'other'] as const;

interface Props {
  t: (key: Key, vars?: Record<string, string | number>) => string;
  editable: boolean;
  version: number;
}

export default function Papers({ t, editable, version }: Props) {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [type, setType] = useState<string>('birth');
  const [open, setOpen] = useState<Paper | null>(null);
  const [failed, setFailed] = useState(false);

  const refresh = () => listPapers().then(setPapers, () => setPapers([]));
  useEffect(() => {
    refresh();
  }, [version]);

  const urls = useMemo(() => new Map(papers.map((p) => [p.id, URL.createObjectURL(p.blob)])), [papers]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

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
    refresh();
  };

  if (!editable && papers.length === 0) return null;

  return (
    <section className="card papers">
      <h3 className="sec">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 3h7l4 4v14H7ZM14 3v4h4M10 12h5M10 16h5" />
        </svg>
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
              {editable && (
                <button
                  type="button"
                  className="link"
                  onClick={() => removePaper(p.id).then(refresh)}
                >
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

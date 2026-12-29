// Optional copies of a family's papers. They are kept in this browser's own
// storage (IndexedDB) on the phone. They leave the phone only if the person
// opens an account and turns syncing on (see cloud.ts).
export interface Paper {
  id: number;
  type: string;
  blob: Blob;
  added: number;
  /** Row id of the encrypted copy online, when there is one. */
  remoteId?: number;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('tahadhari', 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('papers')) db.createObjectStore('papers', { keyPath: 'id', autoIncrement: true });
      if (!db.objectStoreNames.contains('keys')) db.createObjectStore('keys');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(store: string, mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = work(db.transaction(store, mode).objectStore(store));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const listPapers = () => run<Paper[]>('papers', 'readonly', (s) => s.getAll());
export const removePaper = (id: number) => run('papers', 'readwrite', (s) => s.delete(id));
export const clearPapers = () => run('papers', 'readwrite', (s) => s.clear());
export const putPaper = (p: Paper) => run('papers', 'readwrite', (s) => s.put(p));
export const addStored = (p: Omit<Paper, 'id'>) => run('papers', 'readwrite', (s) => s.add(p));

// The key that locks and opens the copies. It cannot be read out of the browser.
export const saveKey = (key: CryptoKey) => run('keys', 'readwrite', (s) => s.put(key, 'data'));
export const loadKey = () => run<CryptoKey | undefined>('keys', 'readonly', (s) => s.get('data'));
export const dropKey = () => run('keys', 'readwrite', (s) => s.clear());

/** Shrinks a photo so that many papers fit on a small phone, then stores it. */
export async function addPaper(file: File, type: string): Promise<void> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no image'))), 'image/jpeg', 0.8));
  await addStored({ type, blob, added: Date.now() });
}

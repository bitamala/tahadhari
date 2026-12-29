// Optional copies of a family's papers. They are kept in this browser's own
// storage (IndexedDB) on the phone and are never sent anywhere.
export interface Paper {
  id: number;
  type: string;
  blob: Blob;
  added: number;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('tahadhari', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('papers', { keyPath: 'id', autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = work(db.transaction('papers', mode).objectStore('papers'));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const listPapers = () => run<Paper[]>('readonly', (s) => s.getAll());
export const removePaper = (id: number) => run('readwrite', (s) => s.delete(id));
export const clearPapers = () => run('readwrite', (s) => s.clear());

/** Shrinks a photo so that many papers fit on a small phone, then stores it. */
export async function addPaper(file: File, type: string): Promise<void> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no image'))), 'image/jpeg', 0.82));
  await run('readwrite', (s) => s.add({ type, blob, added: Date.now() }));
}

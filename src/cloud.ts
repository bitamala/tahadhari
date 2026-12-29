// Optional account: a phone number and a passcode.
//
// The passcode never leaves the phone. Two different values are made from it:
// one signs in to the account, the other is the key that encrypts each copy
// before it is uploaded. The backend stores only encrypted bytes.
//
// The phone number is used as a name only: it is not checked by SMS.
import { createClient } from '@aws-amplifygen3/backend-client-js';
import { addStored, dropKey, listPapers, loadKey, putPaper, saveKey } from './paperStore';

const URL_ = import.meta.env.AMPLIFY_BACKEND_URL as string;
const KEY = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY as string;
export const cloudAvailable = Boolean(URL_ && KEY && window.crypto?.subtle);

export type CloudError = 'accBadPhone' | 'accShort' | 'accExists' | 'accWrong' | 'accOffline' | 'accError';

let client: ReturnType<typeof createClient> | undefined;
const backend = () => (client ??= createClient(URL_, KEY));

const PHONE = 'tahadhari.account';
const SYNC = 'tahadhari.sync';
const text = new TextEncoder();

/** Digits only, with the DR Congo prefix when the number starts with 0. */
export function normalisePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '243' + d.slice(1);
  return d.length >= 9 && d.length <= 15 ? d : null;
}

const pbkdf = (salt: string) => ({ name: 'PBKDF2', hash: 'SHA-256', iterations: 210000, salt: text.encode(salt) });

async function secrets(phone: string, passcode: string) {
  const base = await crypto.subtle.importKey('raw', text.encode(passcode), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits(pbkdf(`tahadhari-auth:${phone}`), base, 256));
  const password = [...bits].map((b) => b.toString(16).padStart(2, '0')).join('');
  const dataKey = await crypto.subtle.deriveKey(pbkdf(`tahadhari-data:${phone}`), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return { password, dataKey };
}

function explain(error: { code?: string; status?: number }): CloudError {
  if (error.status === 0) return 'accOffline';
  if (error.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL') return 'accExists';
  if (error.code === 'INVALID_EMAIL_OR_PASSWORD') return 'accWrong';
  return 'accError';
}

/** Opens or creates the account. Resolves to an error key, or null when it worked. */
export async function enter(mode: 'create' | 'signin', rawPhone: string, passcode: string): Promise<CloudError | null> {
  const phone = normalisePhone(rawPhone);
  if (!phone) return 'accBadPhone';
  if (passcode.length < 6) return 'accShort';
  try {
    const { password, dataKey } = await secrets(phone, passcode);
    const email = `p${phone}@phone.tahadhari.invalid`;
    const res = mode === 'create' ? await backend().auth.signUp.email({ email, password, name: 'Tahadhari' }) : await backend().auth.signIn.email({ email, password });
    if (res.error) return explain(res.error);
    await saveKey(dataKey);
    localStorage.setItem(PHONE, phone);
    localStorage.setItem(SYNC, '1');
    return null;
  } catch {
    return 'accOffline';
  }
}

/** The signed-in phone number, or null. Works without a network. */
export const account = () => (cloudAvailable ? localStorage.getItem(PHONE) : null);
export const syncOn = () => localStorage.getItem(SYNC) === '1';
export const setSyncOn = (on: boolean) => localStorage.setItem(SYNC, on ? '1' : '0');

export async function leave(): Promise<void> {
  localStorage.removeItem(PHONE);
  localStorage.removeItem(SYNC);
  await dropKey().catch(() => {});
  if (cloudAvailable) await backend().auth.signOut().catch(() => {});
}

const toB64 = (bytes: Uint8Array) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

/**
 * Brings this phone and the account to the same set of copies: uploads the
 * copies the account lacks, downloads those this phone lacks.
 * Resolves to the number of copies online, or an error key.
 */
export async function sync(): Promise<number | CloudError> {
  try {
    const key = await loadKey();
    const session = (await backend().auth.getSession()).data.session;
    if (!key || !session) return 'accWrong';

    const listed = await backend().from('papers').select('id');
    if (listed.error) return listed.status === 0 ? 'accOffline' : 'accError';
    const online = new Set<number>((listed.data as { id: number }[]).map((r) => Number(r.id)));
    const local = await listPapers();

    for (const p of local) {
      if (p.remoteId && online.has(p.remoteId)) continue;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, await p.blob.arrayBuffer()));
      const res = await backend().from('papers').insert({ kind: p.type, added: p.added, iv: toB64(iv), data: toB64(sealed) }).select('id');
      if (res.error) return res.status === 0 ? 'accOffline' : 'accError';
      const id = Number((res.data as { id: number }[])[0].id);
      await putPaper({ ...p, remoteId: id });
      online.add(id);
    }

    const have = new Set((await listPapers()).map((p) => p.remoteId));
    for (const id of online) {
      if (have.has(id)) continue;
      const res = await backend().from('papers').select('kind, added, iv, data').eq('id', id);
      if (res.error) return res.status === 0 ? 'accOffline' : 'accError';
      const row = (res.data as { kind: string; added: number; iv: string; data: string }[])[0];
      if (!row) continue;
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(row.iv) }, key, fromB64(row.data));
      await addStored({ type: row.kind, blob: new Blob([plain], { type: 'image/jpeg' }), added: Number(row.added), remoteId: id });
    }
    return online.size;
  } catch {
    return 'accOffline';
  }
}

/** Removes the online copy of one paper. */
export async function forget(remoteId: number): Promise<void> {
  await backend().from('papers').delete().eq('id', remoteId);
}

/** Whether Tahadhari's own SMS sender is switched on for this deployment. */
export async function smsReady(): Promise<boolean> {
  try {
    const res = await fetch('/api/alert');
    return res.ok && (await res.json()).configured === true;
  } catch {
    return false;
  }
}

export type SmsResult = { sent: number; failed: number; left: number } | 'smsLimit' | 'accWrong' | 'accOffline' | 'accError';

/** Asks Tahadhari's server to send the alert by SMS. Only for a signed-in account. */
export async function sendSms(kind: 'leaving' | 'arrived', lang: string, place: string, sender: string, to: string[]): Promise<SmsResult> {
  try {
    const session = (await backend().auth.getSession()).data.session;
    if (!session) return 'accWrong';
    const res = await fetch('/api/alert', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ kind, lang, place, sender, to }),
    });
    if (res.status === 429) return 'smsLimit';
    if (res.status === 401) return 'accWrong';
    if (!res.ok) return 'accError';
    return await res.json();
  } catch {
    return 'accOffline';
  }
}

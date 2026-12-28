/** Penyimpanan berkas di browser memakai IndexedDB. */
const open = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('petak', 1); r.onupgradeneeded = () => { r.result.createObjectStore('f'); r.result.createObjectStore('t'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let dbp: Promise<IDBDatabase> | null = null; const db = () => (dbp ??= open());
const mem = new Map<string, Blob>(), urls = new Map<string, string>();
async function put(id: string, b: Blob) { mem.set(id, b); const old = urls.get(id); if (old) URL.revokeObjectURL(old); const u = URL.createObjectURL(b); urls.set(id, u); try { const d = await db(); await new Promise<void>((ok, no) => { const t = d.transaction('f', 'readwrite'); t.objectStore('f').put(b, id); t.oncomplete = () => ok(); t.onerror = () => no(t.error); }); } catch { /* mode privat: cukup di memori */ } return u; }
async function get(id: string): Promise<Blob | null> { if (mem.has(id)) return mem.get(id)!; try { const d = await db(); const b = await new Promise<Blob | undefined>((ok, no) => { const r = d.transaction('f').objectStore('f').get(id); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); if (b) mem.set(id, b); return b ?? null; } catch { return null; } }
const b64blob = (b64: string, type = 'image/png') => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type }); };
export async function fileUri(id: string): Promise<string | null> { if (urls.has(id)) return urls.get(id)!; const b = await get(id); if (!b) return null; const u = URL.createObjectURL(b); urls.set(id, u); return u; }
export const putBase64 = (id: string, b64: string) => put(id, b64blob(b64));
export async function putUri(id: string, uri: string) { return put(id, await (await fetch(uri)).blob()); }
export async function download(id: string, url: string, headers: Record<string, string> = {}) { const r = await fetch(url, { headers }); if (!r.ok) throw new Error('Unduhan gagal (' + r.status + ')'); return put(id, await r.blob()); }
export async function removeFile(id: string) { mem.delete(id); const u = urls.get(id); if (u) URL.revokeObjectURL(u); urls.delete(id); try { const d = await db(); d.transaction('f', 'readwrite').objectStore('f').delete(id); } catch { /* abaikan */ } }
export async function importImage(id: string, uri: string, maxEdge = 3072): Promise<{ w: number; h: number }> {
  const im = new Image(); im.src = uri; try { await im.decode(); } catch { throw new Error('Format gambar ini tidak didukung browser. Coba JPG, PNG, atau WebP.'); }
  const k = Math.min(1, maxEdge / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
  const s = document.createElement('canvas'); s.width = s.height = 48; const sg = s.getContext('2d')!; sg.drawImage(c, 0, 0, 48, 48); const px = sg.getImageData(0, 0, 48, 48).data; let alpha = false; for (let i = 3; i < px.length; i += 4) if (px[i] < 250) { alpha = true; break; }
  const b = await new Promise<Blob>((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error('Gagal membaca gambar'))), alpha ? 'image/png' : 'image/jpeg', 0.93));
  await put(id, b); return { w, h };
}
export async function upload(url: string, field: string, id: string, params: Record<string, string>, headers: Record<string, string>): Promise<{ status: number; body: string }> { const b = await get(id); if (!b) throw new Error('Berkas tidak ditemukan'); const f = new FormData(); for (const [k, v] of Object.entries(params)) f.append(k, v); f.append(field, b, 'berkas'); const r = await fetch(url, { method: 'POST', body: f, headers }); return { status: r.status, body: await r.text() }; }
const kv = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<T> => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('t', mode), r = f(t.objectStore('t')); t.oncomplete = () => ok(r.result as T); t.onerror = () => no(t.error); }); };
export const putText = async (k: string, v: string): Promise<void> => { await kv('readwrite', (s) => s.put(v, k)); };
export const getText = async (k: string): Promise<string | null> => (await kv<string | undefined>('readonly', (s) => s.get(k)).catch(() => undefined)) ?? null;
export const delText = async (k: string): Promise<void> => { await kv('readwrite', (s) => s.delete(k)); };
export async function writeTemp(_name: string, b64: string): Promise<string> { return URL.createObjectURL(b64blob(b64)); }
export const safeName = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '_');
export async function listFiles(): Promise<string[]> { try { const d = await db(); return await new Promise((ok, no) => { const r = d.transaction('f').objectStore('f').getAllKeys(); r.onsuccess = () => ok(r.result as string[]); r.onerror = () => no(r.error); }); } catch { return []; } }

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { DEFAULT_API } from './config';
import { upload, fileUri, putBase64 } from './platform/files';
import { uid, type Doc } from './engine/types';
export type User = { id: string; nama: string; email: string; peran: 'pengguna' | 'admin' };
let base = DEFAULT_API, token: string | null = null, user: User | null = null; const subs = new Set<() => void>();
export const onUser = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const me = () => user; export const apiBase = () => base; export const online = () => Platform.OS === 'web' || !!base;
export async function initApi() { const [t, u, b] = await Promise.all(['petak.token', 'petak.user', 'petak.api'].map((k) => AsyncStorage.getItem(k))); token = t; user = u ? JSON.parse(u) : null; if (Platform.OS !== 'web' && b) base = b; subs.forEach((f) => f()); }
export async function setApiBase(b: string) { base = b.trim().replace(/\/+$/, ''); await AsyncStorage.setItem('petak.api', base); }
export const auth = (): Record<string, string> => (token ? { Authorization: 'Bearer ' + token } : {});
export async function call<T = any>(path: string, o: { method?: string; body?: any; timeout?: number } = {}): Promise<T> {
  if (!online()) throw new Error('Alamat server belum diatur. Isi di menu Pengaturan.');
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), o.timeout ?? 30000); let r: Response;
  try { r = await fetch(base + '/api' + path, { method: o.method ?? (o.body ? 'POST' : 'GET'), headers: { ...auth(), ...(o.body ? { 'Content-Type': 'application/json' } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined, signal: ac.signal }); } catch { throw new Error('Tidak bisa menghubungi server. Periksa koneksi internet.'); } finally { clearTimeout(t); }
  const j = await r.json().catch(() => ({})); if (r.status === 401 && token) await logout(); if (!r.ok) throw new Error(j.pesan ?? 'Server sedang bermasalah (' + r.status + ')'); return j;
}
async function send<T = any>(path: string, field: string, id: string, params: Record<string, string> = {}): Promise<T> { if (!online()) throw new Error('Alamat server belum diatur. Isi di menu Pengaturan.'); let r: { status: number; body: string }; try { r = await upload(base + '/api' + path, field, id, params, auth()); } catch (e: any) { throw new Error(e?.message === 'Berkas tidak ditemukan' ? e.message : 'Tidak bisa menghubungi server. Periksa koneksi internet.'); } let j: any = {}; try { j = JSON.parse(r.body); } catch { /* bukan JSON */ } if (r.status >= 400) throw new Error(j.pesan ?? 'Server sedang bermasalah (' + r.status + ')'); return j; }
async function setSession(j: { token: string; user: User }) { token = j.token; user = j.user; await AsyncStorage.setItem('petak.token', token); await AsyncStorage.setItem('petak.user', JSON.stringify(user)); subs.forEach((f) => f()); }
export const login = async (email: string, sandi: string) => setSession(await call('/auth/masuk', { body: { email, sandi } }));
export const register = async (nama: string, email: string, sandi: string) => setSession(await call('/auth/daftar', { body: { nama, email, sandi } }));
export async function logout() { token = null; user = null; await AsyncStorage.multiRemove(['petak.token', 'petak.user']); subs.forEach((f) => f()); }
/** Kirim foto ke server, terima topeng (alpha) objek utama. */
export async function cutout(id: string): Promise<string> { const r = await send<{ png: string }>('/cutout', 'gambar', id); const m = 'u:' + uid(); await putBase64(m, r.png); return m; }
export type CloudProject = { id: string; judul: string; mode: string; diubah: string; thumb: string };
export const cloudList = () => call<{ proyek: CloudProject[] }>('/proyek').then((r) => r.proyek);
export const cloudGet = (id: string) => call<{ doc: Doc; judul: string; aset: string[] }>('/proyek/' + id);
export const cloudDel = (id: string) => call('/proyek/' + id, { method: 'DELETE' });
export async function cloudSave(id: string, judul: string, doc: Doc, thumb: string, aset: string[]) { const { kurang } = await call<{ kurang: string[] }>('/aset/cek', { body: { ids: aset } }); for (const a of kurang) { if (!(await fileUri(a))) continue; await send('/aset', 'berkas', a, { id: a }); } await call('/proyek/' + id, { method: 'PUT', body: { judul, doc, thumb, aset } }); }
export const assetUrl = (id: string) => base + '/api/aset/' + encodeURIComponent(id);
export type Paket = { id: string; jenis: 'stiker' | 'latar' | 'font'; nama: string; items: { id: string; nama: string }[] };
export const katalog = () => call<{ paket: Paket[]; banner: { id: string; judul: string }[] }>('/katalog');
export type TwibbonInfo = { id: string; kode: string; judul: string; caption: string; lebar: number; tinggi: number; area: { x: number; y: number; w: number; h: number } };
export const twibbonList = () => call<{ twibbon: TwibbonInfo[] }>('/twibbon').then((r) => r.twibbon);
export const twibbonGet = (kode: string) => call<{ twibbon: TwibbonInfo }>('/twibbon/' + encodeURIComponent(kode)).then((r) => r.twibbon);
export const twibbonUrl = (id: string, kecil = false) => base + '/api/twibbon/berkas/' + id + (kecil ? '?kecil=1' : '');
export const twibbonPakai = (id: string) => call(`/twibbon/${id}/pakai`, { method: 'POST' }).catch(() => {});
export const paketUrl = (item: string, kecil = false) => base + '/api/paket/berkas/' + item + (kecil ? '?kecil=1' : '');

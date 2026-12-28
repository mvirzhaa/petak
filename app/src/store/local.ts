import AsyncStorage from '@react-native-async-storage/async-storage';
import { docAssets, uid, type Doc } from '../engine/types';
import { removeFile, download, fileUri, listFiles, safeName, putText, getText, delText } from '../platform/files';
import { thumbUri } from '../engine/export';
import * as api from '../api';
import { addCustomFont } from '../engine/fonts';
const get = async <T,>(k: string, d: T): Promise<T> => { try { const v = await AsyncStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const set = (k: string, v: unknown) => AsyncStorage.setItem(k, JSON.stringify(v));
export type Proyek = { id: string; judul: string; diubah: number; thumb: string; mode: string; awan?: boolean };
const NAMA: Record<string, string> = { edit: 'Edit foto', collage: 'Kolase', freestyle: 'Freestyle', template: 'Template', multifit: 'Multi-fit', twibbon: 'Twibbon' };
const rows = async (): Promise<Omit<Proyek, 'thumb'>[]> => { try { return JSON.parse((await getText('proyek')) ?? '[]'); } catch { return []; } };
const setRows = (l: Proyek[] | Omit<Proyek, 'thumb'>[]) => putText('proyek', JSON.stringify(l.map((p) => ({ ...p, thumb: undefined }))));
export const listProyek = async (): Promise<Proyek[]> => Promise.all((await rows()).map(async (p) => ({ ...p, thumb: (await getText('t-' + p.id)) ?? '' })));
export const loadProyek = async (id: string): Promise<Doc | null> => { try { return JSON.parse((await getText('p-' + id)) ?? 'null'); } catch { return null; } };
export async function saveProyek(id: string | null, doc: Doc): Promise<string> { const l = await rows(), k = id ?? uid(), old = l.find((p) => p.id === k); const p: Proyek = { id: k, judul: old?.judul ?? `${doc.twibbon?.judul ?? NAMA[doc.mode]} ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`, diubah: Date.now(), thumb: '', mode: doc.mode, awan: old?.awan }; await putText('p-' + k, JSON.stringify(doc)); await putText('t-' + k, thumbUri(doc, 260)); await setRows([p, ...l.filter((x) => x.id !== k)]); return k; }
export async function renameProyek(id: string, judul: string) { await setRows((await rows()).map((p) => (p.id === id ? { ...p, judul } : p))); }
async function assetsInUse(except: string) { const s = new Set<string>(); for (const p of await rows()) if (p.id !== except) { const d = await loadProyek(p.id); if (d) docAssets(d).forEach((a) => s.add(a)); } (await recents()).forEach((r) => s.add(r.id)); const t = await terpasang(); t.stikerku.forEach((x) => s.add(x.id)); t.paket.forEach((p) => p.items.forEach((x) => s.add(x.id))); return s; }
export async function deleteProyek(id: string) { const d = await loadProyek(id); if (d) { const used = await assetsInUse(id); for (const a of docAssets(d)) if (!used.has(a)) await removeFile(a); } await delText('p-' + id); await delText('t-' + id); await setRows((await rows()).filter((p) => p.id !== id)); }
/** Unggah proyek lokal ke akun. */
export async function pushProyek(p: Proyek) { const d = await loadProyek(p.id); if (!d) throw new Error('Proyek tidak ditemukan'); await api.cloudSave(p.id, p.judul, d, p.thumb, docAssets(d)); await setRows((await rows()).map((x) => (x.id === p.id ? { ...x, awan: true } : x))); }
/** Unduh proyek dari akun beserta fotonya. */
export async function pullProyek(c: api.CloudProject): Promise<Doc> { const r = await api.cloudGet(c.id); for (const a of docAssets(r.doc)) if (!(await fileUri(a))) await download(a, api.assetUrl(a), api.auth()); await putText('p-' + c.id, JSON.stringify(r.doc)); await putText('t-' + c.id, c.thumb); await setRows([{ id: c.id, judul: r.judul, diubah: Date.parse(c.diubah), mode: c.mode, awan: true }, ...(await rows()).filter((x) => x.id !== c.id)]); return r.doc; }
export type Foto = { id: string; w: number; h: number };
export const recents = () => get<Foto[]>('petak.baru', []);
export async function addRecent(f: Foto[]) { const l = await recents(); await set('petak.baru', [...f, ...l.filter((x) => !f.some((y) => y.id === x.id))].slice(0, 60)); }
/** Buang berkas yang tidak dipakai proyek, riwayat, paket, atau font. Hanya dijalankan saat aplikasi baru dibuka, ketika tidak ada editan yang sedang berjalan. */
export async function bersihkan() { const pakai = new Set([...(await assetsInUse('-'))].map(safeName)); const t = await terpasang(); t.fonts.forEach((x) => pakai.add(safeName('u:font-' + x.id))); const batas = Date.now() - 2 * 864e5; for (const id of await listFiles()) { /* id memuat waktu dibuat; berkas muda dibiarkan karena bisa sedang diedit di tab lain */ const dibuat = parseInt(id.replace(/^u[:_]/, '').slice(0, 8), 36); if (!pakai.has(safeName(id)) && !(dibuat > batas)) await removeFile(id); } }
export const recentStickers = () => get<[string, number][]>('petak.stiker', []);
export async function addRecentSticker(p: string, i: number) { const l = await recentStickers(); await set('petak.stiker', [[p, i], ...l.filter((x) => x[0] !== p || x[1] !== i)].slice(0, 16)); }
export type Terpasang = { fonts: { id: string; nama: string }[]; paket: { id: string; jenis: string; nama: string; items: Foto[] }[]; stikerku: Foto[] };
const KOSONG: Terpasang = { fonts: [], paket: [], stikerku: [] };
export const terpasang = () => get<Terpasang>('petak.pasang', KOSONG); const psub = new Set<() => void>(); export const onPasang = (f: () => void) => { psub.add(f); return () => { psub.delete(f); }; };
export async function setTerpasang(t: Terpasang) { await set('petak.pasang', t); psub.forEach((f) => f()); }
export async function initPasang() { const t = await terpasang(); for (const f of t.fonts) { const u = await fileUri('u:font-' + f.id); if (u) await addCustomFont(f.id, f.nama, u).catch(() => {}); } }
export type Setelan = { edge: number; fmt: 'jpg' | 'png' }; export const setelan = () => get<Setelan>('petak.setelan', { edge: 2048, fmt: 'jpg' }); export const setSetelan = (s: Setelan) => set('petak.setelan', s);

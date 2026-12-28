import { Skia, type SkImage } from '@shopify/react-native-skia';
import { Asset } from 'expo-asset';
import { BG_PACKS } from '../data/backgrounds.gen';
import { STICKER_PACKS } from '../data/stickers.gen';
import { fileUri, importImage } from '../platform/files';
import { uid } from './types';
/** Registri gambar. Awalan id: "u:" milik pengguna/unduhan, "bg:" latar bawaan, "stk:" lembar stiker. */
const builtin = new Map<string, number>(); BG_PACKS.forEach((p) => p.items.forEach((i) => builtin.set('bg:' + i.id, i.src))); STICKER_PACKS.forEach((p) => builtin.set('stk:' + p.id, p.src));
export type PackInfo = { id: string; n: number; col: number; rows: number };
export const packInfo = new Map<string, PackInfo>(STICKER_PACKS.map((p) => [p.id, p]));
const prev = new Map<string, SkImage>(), busy = new Map<string, Promise<void>>(), failed = new Set<string>(), subs = new Set<() => void>();
export const onAssets = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const emit = () => subs.forEach((f) => f());
export async function assetUri(id: string): Promise<string> { const b = builtin.get(id); if (b) { const a = Asset.fromModule(b); await a.downloadAsync(); return a.localUri ?? a.uri; } const u = await fileUri(id); if (!u) throw new Error('Gambar tidak ditemukan'); return u; }
async function decode(id: string): Promise<SkImage> { const d = await Skia.Data.fromURI(await assetUri(id)); const i = Skia.Image.MakeImageFromEncoded(d); d.dispose?.(); if (!i) throw new Error('Gambar tidak bisa dibaca'); return i; }
let maxPrev = 1400; export const setPreviewSize = (n: number) => { maxPrev = n; };
function shrink(i: SkImage, max: number): SkImage { const w = i.width(), h = i.height(), k = max / Math.max(w, h); if (k >= 1) return i; const W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)); const s = Skia.Surface.Make(W, H); if (!s) return i; const p = Skia.Paint(); s.getCanvas().drawImageRectOptions(i, Skia.XYWHRect(0, 0, w, h), Skia.XYWHRect(0, 0, W, H), 1, 2, p); s.flush(); const o = s.makeImageSnapshot(); const r = o.makeNonTextureImage() ?? o; p.dispose?.(); i.dispose?.(); return r; }
/** Ambil pratinjau; bila belum ada, mulai memuat dan kembalikan null. */
export function preview(id: string): SkImage | null { const p = prev.get(id); if (p) return p; if (!failed.has(id)) void load(id).catch(() => {}); return null; }
export function load(id: string): Promise<void> { if (prev.has(id)) return Promise.resolve(); if (busy.has(id)) return busy.get(id)!; const p = decode(id).then((i) => { prev.set(id, id.startsWith('u:') ? shrink(i, maxPrev) : i); emit(); }, (e) => { failed.add(id); emit(); throw e; }).finally(() => busy.delete(id)); busy.set(id, p); return p; }
export const isFailed = (id: string) => failed.has(id);
export const forget = (id: string) => { failed.delete(id); prev.delete(id); };
/** Resolusi penuh untuk ekspor. Pemanggil wajib membuang (dispose) hasilnya. */
export const loadFull = (id: string) => decode(id);
export async function addImage(uri: string, maxEdge = 3072): Promise<{ id: string; w: number; h: number }> { const id = 'u:' + uid(); const s = await importImage(id, uri, maxEdge); return { id, ...s }; }

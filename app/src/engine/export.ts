import { ImageFormat, Skia, type SkImage } from '@shopify/react-native-skia';
import type { Doc } from './types';
import { drawDoc, STAMPS, type Env } from './render';
import { load, loadFull, preview } from './assets';
import { ensureFont } from './fonts';
export type ExportOpt = { edge: number; fmt: 'jpg' | 'png'; q?: number };
const idsOf = (d: Doc) => { const s = new Set<string>(); const add = (i?: { src: string; mask?: string } | null) => { if (i) { s.add(i.src); if (i.mask) s.add(i.mask); } }; add(d.photo?.img); d.cells.forEach((c) => add(c.img)); d.layers.forEach((l) => { if (l.type === 'image') add(l.img); if (l.type === 'sticker') s.add('stk:' + l.p); if (l.type === 'text' && l.stk) s.add('stk:' + l.stk.p); if (l.type === 'draw') l.strokes.forEach((k) => STAMPS[k.b]?.forEach(([p]) => s.add('stk:' + p))); }); if (d.bg.t === 'img') s.add(d.bg.id); if (d.twibbon) s.add(d.twibbon.src); if (d.frame.style === 'batik') s.add('bg:batik-1'); return [...s]; };
/** Pastikan semua gambar pratinjau dan font dokumen sudah dimuat. */
export async function prepare(d: Doc) { await Promise.all([...idsOf(d).map((i) => load(i).catch(() => {})), ...d.layers.filter((l) => l.type === 'text').map((l) => ensureFont((l as any).font).catch(() => {}))]); }
export const sizeOf = (r: number, edge: number) => (r >= 1 ? { W: edge, H: Math.max(1, Math.round(edge / r)) } : { W: Math.max(1, Math.round(edge * r)), H: edge });
const tick = () => new Promise((r) => setTimeout(r, 16));
export async function exportDoc(d: Doc, o: ExportOpt, onP: (p: number) => void = () => {}): Promise<{ b64: string; W: number; H: number }> {
  onP(5); await prepare(d); const { W, H } = sizeOf(d.ratio.r, o.edge), ids = idsOf(d), users = ids.filter((i) => i.startsWith('u:'));
  const small = users.length > 12, full = new Map<string, SkImage>(); let k = 0;
  if (!small) for (const id of users) { try { full.set(id, await loadFull(id)); } catch { /* pakai pratinjau */ } onP(5 + (++k / users.length) * 50); await tick(); }
  const env: Env = { img: (id) => full.get(id) ?? preview(id), blurKey: 'x' }; onP(62); await tick();
  const sf = Skia.Surface.Make(W, H); if (!sf) throw new Error('Memori tidak cukup untuk ukuran ini. Pilih ukuran lebih kecil.');
  const c = sf.getCanvas(); c.clear(Skia.Color(o.fmt === 'jpg' ? '#ffffff' : 'rgba(0,0,0,0)')); drawDoc(c, d, W, H, env); sf.flush(); onP(82); await tick();
  const im = sf.makeImageSnapshot(); const b64 = im.encodeToBase64(o.fmt === 'jpg' ? ImageFormat.JPEG : ImageFormat.PNG, o.q ?? 94); im.dispose?.(); sf.dispose?.(); full.forEach((i) => i.dispose?.()); onP(96); return { b64, W, H };
}
/** Gambar kecil untuk daftar proyek/template/ambil warna. */
export function snapshot(d: Doc, edge: number, ui = false): SkImage | null { const { W, H } = sizeOf(d.ratio.r, edge), sf = Skia.Surface.Make(W, H); if (!sf) return null; const c = sf.getCanvas(); drawDoc(c, d, W, H, { img: preview, ui }); sf.flush(); const s = sf.makeImageSnapshot(), r = s.makeNonTextureImage() ?? s; if (r !== s) s.dispose?.(); sf.dispose?.(); return r; }
export function thumbUri(d: Doc, edge = 320): string { const s = snapshot(d, edge); if (!s) return ''; const b = s.encodeToBase64(ImageFormat.JPEG, 82); s.dispose?.(); return 'data:image/jpeg;base64,' + b; }
export function pickColor(d: Doc, u: number, v: number): string { const s = snapshot(d, 500); if (!s) return '#ffffff'; const x = Math.min(s.width() - 1, Math.max(0, Math.floor(u * s.width()))), y = Math.min(s.height() - 1, Math.max(0, Math.floor(v * s.height()))); const p = s.readPixels(x, y, { width: 1, height: 1, colorType: 4, alphaType: 3 }) as Uint8Array | null; s.dispose?.(); if (!p) return '#ffffff'; return '#' + [p[0], p[1], p[2]].map((n) => Math.round(n).toString(16).padStart(2, '0')).join(''); }

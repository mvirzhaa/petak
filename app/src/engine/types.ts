export type Crop = { x: number; y: number; w: number; h: number };
export const ADJ_KEYS = ['brightness', 'contrast', 'warmth', 'saturation', 'fade', 'highlight', 'shadow', 'tint', 'hue', 'vignette', 'grain', 'sharpen'] as const;
export type AdjKey = (typeof ADJ_KEYS)[number];
export type Adjust = Partial<Record<AdjKey, number>>;
/** Goresan penghapus/pemulih. Titik dan ukuran relatif terhadap gambar sumber (0..1 terhadap lebar). */
export type MaskStroke = { m: 'erase' | 'restore'; s: number; p: number[] };
export type ImgState = {
  src: string; w: number; h: number;
  crop: Crop; rot: 0 | 1 | 2 | 3; flipH: boolean; flipV: boolean;
  filter?: { id: string; amount: number }; adjust?: Adjust;
  mask?: string; strokes?: MaskStroke[];
};
export type Bg =
  | { t: 'none' }
  | { t: 'color'; c: string }
  | { t: 'grad'; c: string[]; a: number }
  | { t: 'img'; id: string }
  | { t: 'blur'; s: number };
export type Photo = { img: ImgState; x: number; y: number; s: number; r: number };
export type Frame = { shape: string | null; feather: number; size: number; style: string | null; color: string };
export type Cell = { id: string; img: ImgState | null; zoom: number; ox: number; oy: number };
export type Leaf = { i: number };
export type Split = { d: 'r' | 'c'; s: number[]; k: Tree[] };
export type Tree = Leaf | Split;
export type Slot = { x: number; y: number; w: number; h: number; r?: number; rad?: number; shape?: string; bw?: number; bb?: number; bc?: string; shadow?: boolean };
export type Layout = { t: 'tree'; tree: Tree } | { t: 'slots'; slots: Slot[] };

type Base = { id: string; x: number; y: number; r: number; o: number; flipH?: boolean; flipV?: boolean };
export type TextLayer = Base & {
  type: 'text'; text: string; font: string; size: number; boxW?: number;
  color: string; colorO: number; bg: string | null; bgO: number;
  stroke: string | null; strokeW: number; shadow: string | null; shadowD: number; shadowB: number;
  align: 'l' | 'c' | 'r'; bold?: boolean; italic?: boolean; under?: boolean; strike?: boolean; upper?: boolean;
  ls: number; lh: number; deco?: string | null; decoC?: string; decoS?: string; stk?: { p: string; i: number; at: 'l' | 'r' | 't' | 'b' } | null; preset?: string;
};
export type ImageLayer = Base & { type: 'image'; img: ImgState; w: number; ky: number; bw: number; bc: string; rad: number; shadow: boolean; shape?: string | null };
export type StickerLayer = Base & { type: 'sticker'; p: string; i: number; w: number; ky: number; blend?: 'mul'; strokes?: MaskStroke[] };
export type Stroke = { b: string; c: string; s: number; p: number[] };
export type DrawLayer = Base & { type: 'draw'; strokes: Stroke[] };
export type Layer = TextLayer | ImageLayer | StickerLayer | DrawLayer;
export type Mode = 'edit' | 'collage' | 'freestyle' | 'template' | 'multifit' | 'twibbon';
/** Bingkai twibbon di atas foto. area = lubang foto, 0..1 terhadap kanvas. */
export type Twibbon = { id: string; src: string; judul: string; caption: string; area: Rect };
export type Doc = {
  v: 1; mode: Mode; ratio: { id: string; r: number }; bg: Bg;
  photo?: Photo; twibbon?: Twibbon; frame: Frame;
  cells: Cell[]; layout?: Layout; margin: { outer: number; inner: number; corner: number }; border: { c: string | null; w: number };
  layers: Layer[];
};
export type Rect = { x: number; y: number; w: number; h: number };

let n = 0;
export const uid = () => Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 7);
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const newImg = (src: string, w: number, h: number): ImgState => ({ src, w, h, crop: { x: 0, y: 0, w: 1, h: 1 }, rot: 0, flipH: false, flipV: false });
/** Ukuran gambar setelah diputar dan dipotong. */
export const imgSize = (i: ImgState) => { const ow = i.rot % 2 ? i.h : i.w, oh = i.rot % 2 ? i.w : i.h; return { ow, oh, w: ow * i.crop.w, h: oh * i.crop.h }; };
export const emptyFrame = (): Frame => ({ shape: null, feather: 0, size: 50, style: null, color: '#ffffff' });
export const baseDoc = (mode: Mode): Doc => ({ v: 1, mode, ratio: { id: '1:1', r: 1 }, bg: { t: 'color', c: '#ffffff' }, frame: emptyFrame(), cells: [], margin: { outer: 14, inner: 14, corner: 0 }, border: { c: null, w: 15 }, layers: [] });
export const newCell = (img: ImgState | null): Cell => ({ id: uid(), img, zoom: 1, ox: 0, oy: 0 });

/** Putar gambar 90° searah jarum jam; area potong ikut berputar. */
export function rotate90(i: ImgState): ImgState {
  const c = i.crop;
  // flip diterapkan setelah rotasi, jadi pada putaran berikutnya sumbunya tertukar
  return { ...i, rot: ((i.rot + 1) % 4) as ImgState['rot'], flipH: i.flipV, flipV: i.flipH, crop: { x: 1 - c.y - c.h, y: c.x, w: c.h, h: c.w } };
}
export const flipH = (i: ImgState): ImgState => ({ ...i, flipH: !i.flipH, crop: { ...i.crop, x: 1 - i.crop.x - i.crop.w } });
export const flipV = (i: ImgState): ImgState => ({ ...i, flipV: !i.flipV, crop: { ...i.crop, y: 1 - i.crop.y - i.crop.h } });
/** Semua id aset milik pengguna yang dipakai dokumen (untuk simpan/unggah). */
export function docAssets(d: Doc): string[] {
  const s = new Set<string>(); const add = (i?: ImgState | null) => { if (i) { s.add(i.src); if (i.mask) s.add(i.mask); } };
  add(d.photo?.img); d.cells.forEach((c) => add(c.img)); d.layers.forEach((l) => { if (l.type === 'image') add(l.img); if (l.type === 'sticker') s.add('stk:' + l.p); });
  if (d.bg.t === 'img') s.add(d.bg.id); if (d.twibbon) s.add(d.twibbon.src);
  return [...s].filter((x) => x.startsWith('u:'));
}
/** Titik layar (0..1 terhadap lebar tampilan) -> titik sumber foto (0..1 terhadap lebar sumber). */
export function toSource(i: ImgState, p: number[], ratio: number): number[] { const o: number[] = []; for (let k = 0; k < p.length; k += 2) { let u = i.crop.x + p[k] * i.crop.w, v = i.crop.y + p[k + 1] * ratio * i.crop.h; if (i.flipH) u = 1 - u; if (i.flipV) v = 1 - v; const [x, y] = i.rot === 0 ? [u, v] : i.rot === 1 ? [v, 1 - u] : i.rot === 2 ? [1 - u, 1 - v] : [1 - v, u]; o.push(+x.toFixed(4), +((y * i.h) / i.w).toFixed(4)); } return o; }

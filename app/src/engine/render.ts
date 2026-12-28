import { BlendMode, BlurStyle, ClipOp, FillType, PaintStyle, Skia, StrokeCap, StrokeJoin, TileMode, type SkCanvas, type SkImage, type SkPaint, type SkPath } from '@shopify/react-native-skia';
import type { Bg, Cell, Doc, DrawLayer, ImageLayer, ImgState, Layer, MaskStroke, Rect, StickerLayer, Stroke, TextLayer } from './types';
import { imgSize, clamp } from './types';
import { filterById, ID } from './color';
import { shapeD } from './shapes';
import { layoutRects } from './layouts';
import { packInfo } from './assets';
import { paintText, textBox, hasAlpha } from './text';
import { rng } from './rng';

export type Env = { img: (id: string) => SkImage | null; hide?: string; raw?: boolean; ui?: boolean; blurKey?: string };
type Disp = { dispose?: () => void };
/** Objek Skia sementara dibuang setelah satu kali gambar agar memori tidak bocor. */
let arena: Disp[] = [];
const keep = <T extends Disp>(o: T): T => { arena.push(o); return o; };
const flushArena = () => { const a = arena; arena = []; for (const o of a) { try { o.dispose?.(); } catch { /* sudah dibuang */ } } };
const paint = (color?: string, alpha = 1): SkPaint => { const p = keep(Skia.Paint()); p.setAntiAlias(true); if (color) p.setColor(hasAlpha(color, alpha)); return p; };
const stroke = (color: string, w: number, alpha = 1) => { const p = paint(color, alpha); p.setStyle(PaintStyle.Stroke); p.setStrokeWidth(w); p.setStrokeCap(StrokeCap.Round); p.setStrokeJoin(StrokeJoin.Round); return p; };
const R = (x: number, y: number, w: number, h: number) => Skia.XYWHRect(x, y, w, h);
const RR = (x: number, y: number, w: number, h: number, r: number) => ({ rect: R(x, y, w, h), rx: r, ry: r });

const SKSL = `
uniform shader image;
uniform float4 m0; uniform float4 m1; uniform float4 m2; uniform float4 mb;
uniform float4 a1; uniform float4 a2; uniform float4 a3; uniform float4 sz;
float rnd(float2 p){ return fract(sin(dot(p, float2(12.9898,78.233)))*43758.5453); }
half4 main(float2 p){
  half4 s = image.eval(p); float al = s.a; if (al <= 0.003) { return half4(0.0); }
  float3 c = s.rgb / al;
  if (a3.w > 0.0) { float d = sz.z; half4 q = image.eval(p+float2(d,0.0)) + image.eval(p-float2(d,0.0)) + image.eval(p+float2(0.0,d)) + image.eval(p-float2(0.0,d)); if (q.a > 0.1) { c += (c - q.rgb/q.a) * a3.w * 2.2; } c = clamp(c, 0.0, 1.0); }
  float3 f = float3(dot(m0.xyz,c)+m0.w, dot(m1.xyz,c)+m1.w, dot(m2.xyz,c)+m2.w);
  c = mix(c, clamp(f,0.0,1.0), mb.x);
  float br = a1.x; if (br >= 0.0) { c = 1.0 - (1.0-c)*(1.0-br*0.55); c = mix(c, c*(1.0+br*0.25), 0.5); } else { c = c*(1.0+br*0.65); }
  float ct = a1.y >= 0.0 ? 1.0 + a1.y*1.1 : 1.0 + a1.y*0.7; c = (c-0.5)*ct+0.5;
  c.r += a1.z*0.13; c.g += a1.z*0.02; c.b -= a1.z*0.15;
  c.g -= a2.w*0.11; c.r += a2.w*0.05; c.b += a2.w*0.05;
  float L = dot(c, float3(0.2126,0.7152,0.0722));
  c += a2.y*0.32*smoothstep(0.4,1.0,L); c += a2.z*0.32*(1.0-smoothstep(0.0,0.55,L))*(0.35+L);
  L = dot(c, float3(0.2126,0.7152,0.0722)); float sa = a1.w >= 0.0 ? 1.0+a1.w*1.3 : 1.0+a1.w; c = mix(float3(L), c, sa);
  if (a3.x != 0.0) { float ch = cos(a3.x), sh = sin(a3.x); float3 k = float3(0.57735); c = c*ch + cross(k,c)*sh + k*dot(k,c)*(1.0-ch); }
  c = c*(1.0-a2.x*0.42) + a2.x*0.22;
  if (a3.z > 0.0) { c += (rnd(floor(p/sz.w)) - 0.5) * a3.z * 0.36; }
  if (a3.y > 0.0) { float2 u = p/sz.xy - 0.5; c *= 1.0 - a3.y*smoothstep(0.28,0.78,length(u))*0.92; }
  c = clamp(c,0.0,1.0); return half4(half3(c)*al, al);
}`;
let fx: ReturnType<typeof Skia.RuntimeEffect.Make> = null;
const hasAdj = (i: ImgState) => !!(i.filter && i.filter.id && i.filter.amount > 0) || (!!i.adjust && Object.values(i.adjust).some((v) => !!v));
function effectPaint(i: ImgState, sk: SkImage): SkPaint {
  fx ??= Skia.RuntimeEffect.Make(SKSL); const f = filterById(i.filter?.id)?.m ?? ID, a = i.adjust ?? {}, n = (v?: number) => (v ?? 0) / 100;
  const u = [f[0], f[1], f[2], f[4], f[5], f[6], f[7], f[9], f[10], f[11], f[12], f[14], i.filter ? i.filter.amount / 100 : 0, 0, 0, 0,
    n(a.brightness), n(a.contrast), n(a.warmth), n(a.saturation), n(a.fade), n(a.highlight), n(a.shadow), n(a.tint), n(a.hue) * Math.PI, n(a.vignette), n(a.grain), n(a.sharpen), i.w, i.h, Math.max(i.w, i.h) / 1300, Math.max(1, Math.max(i.w, i.h) / 1100)];
  const m = keep(Skia.Matrix()); m.scale(i.w / sk.width(), i.h / sk.height());
  const sh = keep(sk.makeShaderOptions(TileMode.Clamp, TileMode.Clamp, 1, 0, m)); const p = paint(); p.setShader(keep(fx!.makeShaderWithChildren(u, [sh]))); return p;
}
export function ptsPath(p: number[], k: number): SkPath {
  const b = keep(Skia.PathBuilder.Make()); b.moveTo(p[0] * k, p[1] * k); if (p.length === 2) b.lineTo(p[0] * k + 0.01, p[1] * k);
  for (let i = 2; i < p.length - 2; i += 2) b.quadTo(p[i] * k, p[i + 1] * k, ((p[i] + p[i + 2]) / 2) * k, ((p[i + 1] + p[i + 3]) / 2) * k);
  if (p.length >= 4) b.lineTo(p[p.length - 2] * k, p[p.length - 1] * k); return keep(b.build());
}
function maskStrokes(c: SkCanvas, ss: MaskStroke[] | undefined, k: number) { for (const s of ss ?? []) { const p = stroke('#000000', s.s * k); if (s.m === 'erase') p.setBlendMode(BlendMode.Clear); p.setMaskFilter(keep(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, Math.max(0.1, s.s * k * 0.06), true))); c.drawPath(ptsPath(s.p, k), p); } }

/** Gambar foto (sudah dipotong/diputar/difilter) tepat memenuhi kotak d. */
export function drawImg(c: SkCanvas, env: Env, i: ImgState, d: Rect) {
  const sk = env.img(i.src); if (!sk) { if (env.ui) c.drawRect(R(d.x, d.y, d.w, d.h), paint('#8a9290', 0.25)); return; }
  const z = imgSize(i); c.save(); c.clipRect(R(d.x, d.y, d.w, d.h), ClipOp.Intersect, true);
  c.translate(d.x, d.y); c.scale(d.w / z.w, d.h / z.h); c.translate(-i.crop.x * z.ow, -i.crop.y * z.oh);
  if (i.flipH) { c.translate(z.ow, 0); c.scale(-1, 1); } if (i.flipV) { c.translate(0, z.oh); c.scale(1, -1); }
  if (i.rot === 1) { c.translate(i.h, 0); c.rotate(90, 0, 0); } else if (i.rot === 2) { c.translate(i.w, i.h); c.rotate(180, 0, 0); } else if (i.rot === 3) { c.translate(0, i.w); c.rotate(270, 0, 0); }
  const masked = !!i.mask || !!i.strokes?.length; if (masked) c.saveLayer(undefined, R(0, 0, i.w, i.h));
  if (!env.raw && hasAdj(i)) c.drawRect(R(0, 0, i.w, i.h), effectPaint(i, sk)); else c.drawImageRectOptions(sk, R(0, 0, sk.width(), sk.height()), R(0, 0, i.w, i.h), 1, 2, paint());
  if (masked) { const mk = i.mask ? env.img(i.mask) : null; const p = paint(); p.setBlendMode(BlendMode.DstIn); c.saveLayer(p, R(0, 0, i.w, i.h)); if (mk) c.drawImageRectOptions(mk, R(0, 0, mk.width(), mk.height()), R(0, 0, i.w, i.h), 1, 1, paint()); else c.drawRect(R(-2, -2, i.w + 4, i.h + 4), paint('#000000')); maskStrokes(c, i.strokes, i.w); c.restore(); c.restore(); }
  c.restore();
}
export function drawSticker(c: SkCanvas, env: Env, pack: string, i: number, x: number, y: number, w: number, h = w, p?: SkPaint) {
  const info = packInfo.get(pack), sk = env.img('stk:' + pack); if (!info || !sk) return; const s = sk.width() / info.col, e = s * 0.004;
  c.drawImageRectOptions(sk, R((i % info.col) * s + e, Math.floor(i / info.col) * s + e, s - 2 * e, s - 2 * e), R(x, y, w, h), 1, 1, p ?? paint());
}
export const cover = (iw: number, ih: number, r: Rect, z = 1, ox = 0, oy = 0): Rect => { const k = Math.max(r.w / iw, r.h / ih) * z, w = iw * k, h = ih * k; return { x: r.x + r.w / 2 - w / 2 + ox * r.w, y: r.y + r.h / 2 - h / 2 + oy * r.h, w, h }; };
/** Batasi geseran agar foto tidak lepas dari selnya. */
export function clampCell(cell: Cell, r: Rect): Cell { if (!cell.img) return cell; const z = imgSize(cell.img), zoom = clamp(cell.zoom, 0.3, 6), k = Math.max(r.w / z.w, r.h / z.h) * zoom, mx = Math.abs(z.w * k - r.w) / 2 / r.w, my = Math.abs(z.h * k - r.h) / 2 / r.h; return { ...cell, zoom, ox: clamp(cell.ox, -mx, mx), oy: clamp(cell.oy, -my, my) }; }

const blurCache = new Map<string, SkImage>();
export const firstImg = (d: Doc): ImgState | null => d.photo?.img ?? d.cells.find((x) => x.img)?.img ?? (d.layers.find((l) => l.type === 'image') as ImageLayer | undefined)?.img ?? null;
function blurred(env: Env, i: ImgState, s: number, ratio: number): SkImage | null {
  const sk = env.img(i.src); if (!sk) return null; const { mask: _m, strokes: _s, ...j } = i; const key = JSON.stringify(j) + s + '|' + ratio.toFixed(3) + (env.blurKey ?? ''); const hit = blurCache.get(key); if (hit) return hit;
  const W = Math.round(clamp(9000 / (s + 8), 160, 800)), H = Math.max(8, Math.round(W / ratio)), sf = Skia.Surface.Make(W, H); if (!sf) return null; const c = sf.getCanvas(), z = imgSize(i), g = (s / 100) * W * 0.09;
  const p = paint(); if (g > 0.2) p.setImageFilter(keep(Skia.ImageFilter.MakeBlur(g, g, TileMode.Clamp))); c.saveLayer(p); drawImg(c, { ...env, ui: false }, j as ImgState, cover(z.w, z.h, { x: 0, y: 0, w: W, h: H }, 1.06)); c.restore(); sf.flush();
  const snap = sf.makeImageSnapshot(), out = snap.makeNonTextureImage() ?? snap; blurCache.set(key, out); if (blurCache.size > 14) { const f = blurCache.keys().next().value as string; blurCache.delete(f); } return out;
}
export function drawBg(c: SkCanvas, env: Env, bg: Bg, W: number, H: number, src: ImgState | null) {
  if (bg.t === 'none') return;
  if (bg.t === 'color') { c.drawRect(R(0, 0, W, H), paint(bg.c)); return; }
  if (bg.t === 'grad') { const a = (bg.a * Math.PI) / 180, l = Math.abs(W * Math.cos(a)) + Math.abs(H * Math.sin(a)), dx = (Math.cos(a) * l) / 2, dy = (Math.sin(a) * l) / 2; const p = paint(); p.setShader(keep(Skia.Shader.MakeLinearGradient({ x: W / 2 - dx, y: H / 2 - dy }, { x: W / 2 + dx, y: H / 2 + dy }, bg.c.map((x) => Skia.Color(x)), null, TileMode.Clamp))); c.drawRect(R(0, 0, W, H), p); return; }
  if (bg.t === 'img') { const sk = env.img(bg.id); if (!sk) { c.drawRect(R(0, 0, W, H), paint('#eef0ee')); return; } const d = cover(sk.width(), sk.height(), { x: 0, y: 0, w: W, h: H }); c.save(); c.clipRect(R(0, 0, W, H), ClipOp.Intersect, true); c.drawImageRectOptions(sk, R(0, 0, sk.width(), sk.height()), R(d.x, d.y, d.w, d.h), 1, 1, paint()); c.restore(); return; }
  const b = src ? blurred(env, src, bg.s, W / H) : null; if (b) c.drawImageRectOptions(b, R(0, 0, b.width(), b.height()), R(0, 0, W, H), 1, 0, paint()); else c.drawRect(R(0, 0, W, H), paint('#ffffff'));
}
/** Kotak foto utama (belum diputar) pada mode Edit. */
export function photoRect(d: Doc, W: number, H: number): Rect { const p = d.photo!, z = imgSize(p.img), a = d.twibbon?.area ?? { x: 0, y: 0, w: 1, h: 1 }, f = d.frame.shape || d.twibbon ? Math.max : Math.min, k = f((a.w * W) / z.w, (a.h * H) / z.h) * p.s, w = z.w * k, h = z.h * k; return { x: (a.x + a.w / 2 + p.x) * W - w / 2, y: (a.y + a.h / 2 + p.y) * H - h / 2, w, h }; }
export const shapeBox = (d: Doc, W: number, H: number) => { const s = Math.min(W, H) * (0.5 + d.frame.size / 200); return { x: (W - s) / 2, y: (H - s) / 2, s }; };
const svgPath = (d: string, x: number, y: number, w: number, h: number): SkPath => { const s = keep(Skia.Path.MakeFromSVGString(d)!), m = keep(Skia.Matrix()); m.translate(x, y); m.scale(w / 100, h / 100); const b = keep(Skia.PathBuilder.Make()); b.addPath(s, m); return keep(b.build()); };
function drawPhoto(c: SkCanvas, env: Env, d: Doc, W: number, H: number) {
  const p = d.photo!, r = photoRect(d, W, H); const go = () => { c.save(); c.rotate(p.r, r.x + r.w / 2, r.y + r.h / 2); drawImg(c, env, p.img, r); c.restore(); };
  const sd = shapeD(d.frame.shape); if (!sd) { go(); return; } const b = shapeBox(d, W, H), full = R(0, 0, W, H); c.saveLayer(undefined, full); go(); const k = paint(); k.setBlendMode(BlendMode.DstIn); c.saveLayer(k, full); const m = paint('#000000'); if (d.frame.feather > 0) m.setMaskFilter(keep(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, (d.frame.feather / 100) * Math.min(W, H) * 0.11, true))); c.drawPath(svgPath(sd, b.x, b.y, b.s, b.s), m); c.restore(); c.restore();
}
function drawCells(c: SkCanvas, env: Env, d: Doc, W: number, H: number) {
  if (!d.layout) return; const rs = layoutRects(d.layout, W, H, d.margin), u = Math.min(W, H);
  d.cells.forEach((cell, i) => {
    const q = rs[i]; if (!q) return; const s = q.slot; c.save(); if (s?.r) c.rotate(s.r, q.x + q.w / 2, q.y + q.h / 2);
    let r: Rect = q; if (s?.bw != null) { const b = s.bw * u, bb = (s.bb ?? s.bw) * u; if (s.shadow) { const p = paint('#000000', 0.3); p.setMaskFilter(keep(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, u * 0.012, true))); c.drawRect(R(q.x, q.y + u * 0.008, q.w, q.h), p); } c.drawRect(R(q.x, q.y, q.w, q.h), paint(s.bc ?? '#ffffff')); r = { x: q.x + b, y: q.y + b, w: q.w - 2 * b, h: q.h - b - bb }; }
    const rad = s ? (s.rad ?? 0) * Math.min(r.w, r.h) : (d.margin.corner / 100) * Math.min(r.w, r.h) * 0.5; const sd = shapeD(s?.shape); const path = sd ? svgPath(sd, r.x, r.y, r.w, r.h) : null;
    c.save(); if (path) c.clipPath(path, ClipOp.Intersect, true); else if (rad > 0.5) c.clipRRect(RR(r.x, r.y, r.w, r.h, rad), ClipOp.Intersect, true); else c.clipRect(R(r.x, r.y, r.w, r.h), ClipOp.Intersect, true);
    if (cell.img) { const z = imgSize(cell.img); drawImg(c, env, cell.img, cover(z.w, z.h, r, cell.zoom, cell.ox, cell.oy)); }
    else if (env.ui) { c.drawRect(R(r.x, r.y, r.w, r.h), paint('#d9dfdc')); const p = stroke('#7f8b86', u * 0.007), e = u * 0.03, x = r.x + r.w / 2, y = r.y + r.h / 2; c.drawLine(x - e, y, x + e, y, p); c.drawLine(x, y - e, x, y + e, p); }
    c.restore();
    if (d.border.c && d.border.w > 0) { const w = (d.border.w / 100) * u * 0.06, p = stroke(d.border.c, w); p.setStrokeJoin(StrokeJoin.Miter); if (path) c.drawPath(path, p); else if (rad > 0.5) c.drawRRect(RR(r.x + w / 2, r.y + w / 2, r.w - w, r.h - w, Math.max(0, rad - w / 2)), p); else c.drawRect(R(r.x + w / 2, r.y + w / 2, r.w - w, r.h - w), p); }
    c.restore();
  });
}
export const STAMPS: Record<string, [string, number][]> = { bintang: [['emoji-emosi', 28], ['emoji-emosi', 29], ['emoji-emosi', 27]], hati: [['cinta', 0], ['cinta', 1], ['cinta', 5]], bunga: [['bunga', 2], ['bunga', 3], ['bunga', 6]], daun: [['gugur', 0], ['gugur', 1], ['gugur', 2]], salju: [['salju', 0], ['salju', 1]], kembang: [['pesta', 0], ['pesta', 1]], balon: [['pesta', 4], ['pesta', 5]], kue: [['emoji-makanan', 27], ['emoji-makanan', 26], ['emoji-makanan', 29]], nusantara: [['nusantara', 0], ['nusantara', 1], ['nusantara', 9]], kupu: [['emoji-alam', 35], ['emoji-alam', 36]], jamur: [['gugur', 9], ['gugur', 4]], notasi: [['emoji-aktivitas', 18], ['emoji-aktivitas', 22]] };
export const BRUSHES = ['kuas', 'putus', 'panah', 'neon', 'neon2', 'spidol', 'pelangi', 'titik', ...Object.keys(STAMPS)];
export function drawStroke(c: SkCanvas, env: Env, s: Stroke, W: number) {
  const w = (0.004 + (s.s / 100) ** 1.4 * 0.09) * W;
  if (s.b === 'hapus') { const p = stroke('#000000', w * 1.6); p.setBlendMode(BlendMode.Clear); c.drawPath(ptsPath(s.p, W), p); return; }
  const st = STAMPS[s.b];
  if (st) { const rnd = rng(Math.floor(s.p[0] * 9999) + 7), z = w * 2.4 + W * 0.03; let lx = -9, ly = -9, k = 0; for (let i = 0; i < s.p.length; i += 2) { const x = s.p[i] * W, y = s.p[i + 1] * W; if (Math.hypot(x - lx, y - ly) < z * 0.95) continue; lx = x; ly = y; const [pk, ix] = st[k++ % st.length], q = z * (0.7 + rnd() * 0.5); c.save(); c.translate(x + (rnd() - 0.5) * z * 0.3, y + (rnd() - 0.5) * z * 0.3); c.rotate((rnd() - 0.5) * 60, 0, 0); drawSticker(c, env, pk, ix, -q / 2, -q / 2, q); c.restore(); } return; }
  const path = ptsPath(s.p, W);
  if (s.b === 'neon' || s.b === 'neon2') { const g = stroke(s.c, w * 1.9, 0.75); g.setMaskFilter(keep(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, w * 0.8, true))); c.drawPath(path, g); const p = stroke('#ffffff', w * 0.7); if (s.b === 'neon2') p.setPathEffect(keep(Skia.PathEffect.MakeDash([w * 0.05, w * 1.7], 0))); c.drawPath(path, p); return; }
  if (s.b === 'spidol') { const p = stroke(s.c, w * 2, 0.45); p.setStrokeCap(StrokeCap.Square); c.saveLayer(undefined); c.drawPath(path, p); c.restore(); return; }
  if (s.b === 'pelangi') { const cs = ['#ff4d4d', '#ff9f1c', '#ffe14d', '#3ddc84', '#3da9fc', '#9b5de5'], q = w * 0.42; cs.forEach((k, i) => { c.save(); c.translate(0, (i - 2.5) * q); c.drawPath(path, stroke(k, q * 1.1)); c.restore(); }); return; }
  const p = stroke(s.c, w); if (s.b === 'putus') p.setPathEffect(keep(Skia.PathEffect.MakeDash([w * 1.8, w * 2.4], 0))); if (s.b === 'titik') p.setPathEffect(keep(Skia.PathEffect.MakeDash([w * 0.05, w * 1.9], 0))); c.drawPath(path, p);
  if (s.b === 'panah' && s.p.length >= 4) { const n = s.p.length, x = s.p[n - 2] * W, y = s.p[n - 1] * W; let j = n - 4; while (j > 0 && Math.hypot(s.p[j] * W - x, s.p[j + 1] * W - y) < w * 3) j -= 2; const a = Math.atan2(y - s.p[j + 1] * W, x - s.p[j] * W), q = w * 3.4 + W * 0.012; for (const o of [2.5, -2.5]) c.drawLine(x, y, x + Math.cos(a + o) * q, y + Math.sin(a + o) * q, p); }
}
export function drawStrokes(c: SkCanvas, env: Env, ss: Stroke[], W: number, H: number) { c.saveLayer(undefined, R(0, 0, W, H)); ss.forEach((s) => drawStroke(c, env, s, W)); c.restore(); }

/** Ukuran kotak lapisan pada kanvas lebar W. */
export function layerSize(l: Layer, W: number): { w: number; h: number } {
  if (l.type === 'text') { const b = textBox(l as TextLayer, W); return b ? { w: b.w, h: b.h } : { w: W * 0.3, h: W * 0.08 }; }
  if (l.type === 'image') { const z = imgSize(l.img), w = l.w * W, h = ((w * z.h) / z.w) * l.ky, b = imgBorder(l, W); return { w: w + 2 * b, h: h + 2 * b }; }
  if (l.type === 'sticker') return { w: l.w * W, h: l.w * W * l.ky }; return { w: W, h: W };
}
const imgBorder = (l: ImageLayer, W: number) => (l.bw / 100) * l.w * W * 0.2;
function drawLayer(c: SkCanvas, env: Env, l: Layer, W: number, H: number) {
  if (l.type === 'text' && !l.text.trim() && !env.ui) return;
  if (l.type === 'draw') { const o = l.o < 1; if (o) c.saveLayer(paint('#000000', l.o)); drawStrokes(c, env, (l as DrawLayer).strokes, W, H); if (o) c.restore(); return; }
  const z = layerSize(l, W); c.save(); c.translate(l.x * W, l.y * H); c.rotate(l.r, 0, 0); if (l.flipH) c.scale(-1, 1); if (l.flipV) c.scale(1, -1); c.translate(-z.w / 2, -z.h / 2);
  if (l.type === 'text') { const b = textBox(l, W); if (b) { const o = l.o < 1; if (o) c.saveLayer(paint('#000000', l.o)); paintText(c, l, b, keep, (p, i, x, y, s) => drawSticker(c, env, p, i, x, y, s)); if (o) c.restore(); } }
  else if (l.type === 'image') {
    const p = paint('#000000', l.o); if (l.shadow) p.setImageFilter(keep(Skia.ImageFilter.MakeDropShadow(0, z.w * 0.012, z.w * 0.022, z.w * 0.022, hasAlpha('#000000', 0.5)))); const lay = l.o < 1 || l.shadow; if (lay) c.saveLayer(p);
    const b = imgBorder(l, W), rad = (l.rad / 100) * Math.min(z.w, z.h) * 0.5, sd = shapeD(l.shape); if (b > 0) { if (sd) c.drawPath(svgPath(sd, 0, 0, z.w, z.h), paint(l.bc)); else c.drawRRect(RR(0, 0, z.w, z.h, rad), paint(l.bc)); }
    c.save(); const w = z.w - 2 * b, h = z.h - 2 * b; if (sd) c.clipPath(svgPath(sd, b, b, w, h), ClipOp.Intersect, true); else if (rad > 0.5) c.clipRRect(RR(b, b, w, h, Math.max(0, rad - b)), ClipOp.Intersect, true); drawImg(c, env, l.img, { x: b, y: b, w, h }); c.restore(); if (lay) c.restore();
  } else { const s = l as StickerLayer; const er = !!s.strokes?.length, p = paint('#000000', l.o); if (s.blend) p.setBlendMode(BlendMode.Multiply); if (er) { c.saveLayer(p); drawSticker(c, env, s.p, s.i, 0, 0, z.w, z.h); maskStrokes(c, s.strokes, z.w); c.restore(); } else drawSticker(c, env, s.p, s.i, 0, 0, z.w, z.h, p); }
  c.restore();
}
function drawFrameStyle(c: SkCanvas, env: Env, d: Doc, W: number, H: number) {
  const f = d.frame.style; if (!f) return; const u = Math.min(W, H), k = d.frame.color; const box = (o: number, w: number, r = 0) => { const p = stroke(k, w); p.setStrokeJoin(r ? StrokeJoin.Round : StrokeJoin.Miter); if (r) c.drawRRect(RR(o, o, W - 2 * o, H - 2 * o, r), p); else c.drawRect(R(o, o, W - 2 * o, H - 2 * o), p); };
  const mask = (inner: SkPath) => { const b = keep(Skia.PathBuilder.Make()); b.addRect(R(0, 0, W, H)); b.addPath(inner); b.setFillType(FillType.EvenOdd); c.drawPath(keep(b.build()), paint(k)); };
  const rr = (x: number, y: number, w: number, h: number, r: number) => { const b = keep(Skia.PathBuilder.Make()); b.addRRect(RR(x, y, w, h, r)); return keep(b.build()); };
  if (f === 'tipis') box(u * 0.04, u * 0.005); else if (f === 'tebal') box(u * 0.025, u * 0.05); else if (f === 'ganda') { box(u * 0.03, u * 0.012); box(u * 0.055, u * 0.004); }
  else if (f === 'membulat') mask(rr(u * 0.045, u * 0.045, W - u * 0.09, H - u * 0.09, u * 0.08)); else if (f === 'polaroid') mask(rr(u * 0.045, u * 0.045, W - u * 0.09, H - u * 0.2, u * 0.004));
  else if (f === 'film') { const t = u * 0.09, hor = W >= H * 0.99; const p = paint(k === '#ffffff' ? '#161616' : k); if (hor) { c.drawRect(R(0, 0, W, t), p); c.drawRect(R(0, H - t, W, t), p); } else { c.drawRect(R(0, 0, t, H), p); c.drawRect(R(W - t, 0, t, H), p); } const L = hor ? W : H, n = Math.round(L / (t * 0.72)), q = L / n; for (let i = 0; i < n; i++) for (const e of [t * 0.28, (hor ? H : W) - t * 0.72]) c.drawRRect(hor ? RR((i + 0.22) * q, e, q * 0.56, t * 0.44, t * 0.08) : RR(e, (i + 0.22) * q, t * 0.44, q * 0.56, t * 0.08), paint('#ffffff')); }
  else if (f === 'jahit') { const p = stroke(k, u * 0.008); p.setPathEffect(keep(Skia.PathEffect.MakeDash([u * 0.028, u * 0.022], 0))); c.drawRRect(RR(u * 0.035, u * 0.035, W - u * 0.07, H - u * 0.07, u * 0.03), p); }
  else if (f === 'siku') { const o = u * 0.05, l = u * 0.16, p = stroke(k, u * 0.014); for (const [x, y, a, b] of [[o, o, 1, 1], [W - o, o, -1, 1], [o, H - o, 1, -1], [W - o, H - o, -1, -1]]) { c.drawLine(x, y, x + a * l, y, p); c.drawLine(x, y, x, y + b * l, p); } }
  else if (f === 'pojok') { const l = u * 0.24, p = paint(k); for (const [x, y, a] of [[0, 0, 0], [W, 0, 90], [W, H, 180], [0, H, 270]]) { c.save(); c.translate(x, y); c.rotate(a, 0, 0); c.drawPath(svgPath('M0 0H100L0 100Z', 0, 0, l, l), p); c.drawPath(svgPath('M0 0H100L0 100Z', 0, 0, l * 1.28, l * 1.28), stroke(k, u * 0.004)); c.restore(); } }
  else if (f === 'gelombang') { const r = u * 0.035, p = paint(k), nx = Math.round(W / (r * 1.7)), ny = Math.round(H / (r * 1.7)); for (let i = 0; i <= nx; i++) { c.drawCircle((i / nx) * W, 0, r, p); c.drawCircle((i / nx) * W, H, r, p); } for (let i = 0; i <= ny; i++) { c.drawCircle(0, (i / ny) * H, r, p); c.drawCircle(W, (i / ny) * H, r, p); } }
  else if (f === 'bayang') { const p = paint(k === '#ffffff' ? '#000000' : k, 0.75); p.setMaskFilter(keep(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, u * 0.05, true))); p.setStyle(PaintStyle.Stroke); p.setStrokeWidth(u * 0.09); c.save(); c.clipRect(R(0, 0, W, H), ClipOp.Intersect, true); c.drawRect(R(0, 0, W, H), p); c.restore(); }
  else if (f === 'batik') { const sk = env.img('bg:batik-1'), t = u * 0.075; if (sk) { const b = keep(Skia.PathBuilder.Make()); b.addRect(R(0, 0, W, H)); b.addRect(R(t, t, W - 2 * t, H - 2 * t)); b.setFillType(FillType.EvenOdd); c.save(); c.clipPath(keep(b.build()), ClipOp.Intersect, true); drawBg(c, env, { t: 'img', id: 'bg:batik-1' }, W, H, null); c.restore(); const p = stroke('#e8c98f', u * 0.006); c.drawRect(R(t, t, W - 2 * t, H - 2 * t), p); } }
}
function drawTwibbon(c: SkCanvas, env: Env, d: Doc, W: number, H: number) { const t = d.twibbon!, sk = env.img(t.src), a = t.area; if (!d.photo && env.ui) c.drawRect(R(a.x * W, a.y * H, a.w * W, a.h * H), paint('#d3dbd7')); if (sk) c.drawImageRectOptions(sk, R(0, 0, sk.width(), sk.height()), R(0, 0, W, H), 1, 2, paint()); }
export function drawDoc(c: SkCanvas, d: Doc, W: number, H: number, env: Env) {
  try {
    c.save(); c.clipRect(R(0, 0, W, H), ClipOp.Intersect, true); drawBg(c, env, d.bg, W, H, firstImg(d));
    if (d.photo) drawPhoto(c, env, d, W, H); if (d.twibbon) drawTwibbon(c, env, d, W, H); if (d.cells.length) drawCells(c, env, d, W, H); drawFrameStyle(c, env, d, W, H);
    for (const l of d.layers) if (l.id !== env.hide) drawLayer(c, env, l, W, H); c.restore();
  } finally { flushArena(); }
}
export function withArena(f: () => void) { try { f(); } finally { flushArena(); } }
/** Koordinat titik kanvas -> koordinat lokal lapisan (pusat = 0,0). */
export function toLocal(l: { x: number; y: number; r: number }, px: number, py: number, W: number, H: number) { const a = (-l.r * Math.PI) / 180, dx = px - l.x * W, dy = py - l.y * H; return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) }; }
export function hitLayer(d: Doc, px: number, py: number, W: number, H: number, pad: number): Layer | null { for (let i = d.layers.length - 1; i >= 0; i--) { const l = d.layers[i]; if (l.type === 'draw') continue; const z = layerSize(l, W), q = toLocal(l, px, py, W, H); if (Math.abs(q.x) <= z.w / 2 + pad && Math.abs(q.y) <= z.h / 2 + pad) return l; } return null; }
export function hitCell(d: Doc, px: number, py: number, W: number, H: number): number { if (!d.layout) return -1; const rs = layoutRects(d.layout, W, H, d.margin); for (let i = rs.length - 1; i >= 0; i--) { const r = rs[i]; if (!d.cells[i]) continue; const q = toLocal({ x: (r.x + r.w / 2) / W, y: (r.y + r.h / 2) / H, r: r.slot?.r ?? 0 }, px, py, W, H); if (Math.abs(q.x) <= r.w / 2 && Math.abs(q.y) <= r.h / 2) return i; } return -1; }

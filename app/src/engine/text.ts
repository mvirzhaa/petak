import { PaintStyle, Skia, StrokeJoin, TextAlign, type SkCanvas, type SkParagraph } from '@shopify/react-native-skia';
import type { TextLayer } from './types';
import { DECOS } from './shapes';
import { ensureFont, fontReady, provider } from './fonts';
export const PLACEHOLDER = 'Ketuk untuk tulis';
const ALIGN = { l: TextAlign.Left, c: TextAlign.Center, r: TextAlign.Right };
export const hasAlpha = (hex: string, o: number) => { const c = Skia.Color(hex); return Float32Array.of(c[0], c[1], c[2], c[3] * o); };
export type TextBox = { w: number; h: number; tx: number; ty: number; tw: number; th: number; fs: number; fill: SkParagraph; line?: SkParagraph; shade?: SkParagraph; fat?: SkParagraph; deco?: { x: number; y: number; w: number; h: number }; stk?: { x: number; y: number; s: number } };
const cache = new Map<string, TextBox>();
const ARAB = /[\u0590-\u08ff\ufb50-\ufefc]/; const EMO = /[\u203c\u2049\u2122\u2139\u2190-\u21ff\u2300-\u27bf\u2900-\u297f\u2b00-\u2bff\u3030\u303d\u3297\u3299]|[\ud83c-\ud83e][\udc00-\udfff]/;
const wantEmoji = { asked: false };
export function textBox(l: TextLayer, W: number): TextBox | null {
  if (!fontReady(l.font)) { void ensureFont(l.font).catch(() => ensureFont('poppins')); if (!fontReady('poppins')) { void ensureFont('poppins'); return null; } }
  const raw = l.text || PLACEHOLDER; if (ARAB.test(raw) && !fontReady('amiri')) void ensureFont('amiri');
  if (EMO.test(raw) && !wantEmoji.asked) { wantEmoji.asked = true; void loadEmoji(); }
  const { x: _x, y: _y, r: _r, o: _o, id: _i, ...k } = l; const key = JSON.stringify(k) + W.toFixed(1) + (fontReady(l.font) ? 1 : 0) + (fontReady('amiri') ? 1 : 0) + (fontReady('emoji') ? 1 : 0);
  const hit = cache.get(key); if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
  const fs = Math.max(4, (l.size / 100) * 0.42 * W), text = l.upper ? raw.toUpperCase() : raw;
  const fam = [fontReady(l.font) ? l.font : 'poppins', 'amiri', 'emoji', 'poppins'].filter(fontReady);
  const deco = l.strike || l.under ? (l.under ? 1 : 0) | (l.strike ? 4 : 0) : 0;
  const mk = (color: Float32Array, stroke: number) => {
    const b = Skia.ParagraphBuilder.Make({ textAlign: ALIGN[l.align] }, provider());
    const st = { color, fontFamilies: fam, fontSize: fs, letterSpacing: (l.ls / 100) * fs * 0.8, heightMultiplier: 1 + l.lh / 100, halfLeading: true, decoration: stroke > 0 ? 0 : deco, decorationColor: color, decorationThickness: 1 };
    if (stroke > 0) { const p = Skia.Paint(); p.setAntiAlias(true); p.setStyle(PaintStyle.Stroke); p.setStrokeWidth(stroke); p.setStrokeJoin(StrokeJoin.Round); p.setColor(color); b.pushStyle(st, p); } else b.pushStyle(st);
    b.addText(text); const g = b.build(); b.dispose?.(); return g;
  };
  const fill = mk(hasAlpha(l.color, l.colorO / 100), 0);
  fill.layout(l.boxW ? Math.max(fs * 0.8, l.boxW * W) : 100000); const tw = l.boxW ? Math.max(fs * 0.8, l.boxW * W) : Math.ceil(fill.getLongestLine()) + 1; fill.layout(tw); const th = fill.getHeight();
  const add = (c: string, s: number, o = 1) => { const p = mk(hasAlpha(c, o), s); p.layout(tw); return p; };
  const line = l.stroke && l.strokeW > 0 ? add(l.stroke, (l.strokeW / 100) * fs * 0.36) : undefined;
  const fat = l.bold ? add(l.color, fs * 0.045, l.colorO / 100) : undefined;
  const shade = l.shadow ? add(l.shadow, line ? (l.strokeW / 100) * fs * 0.36 : l.bold ? fs * 0.045 : 0, 0.75) : undefined;
  const pad = l.bg ? fs * 0.3 : fs * 0.1; let w = tw + pad * 2, h = th + pad * (l.bg ? 1.2 : 1), tx = pad, ty = (h - th) / 2; let d: TextBox['deco'], s: TextBox['stk'];
  const D = l.deco ? DECOS[l.deco] : undefined;
  if (D) { const [ix, iy, iw, ih] = D.in; let dw = (tw + fs * 0.3) / (iw / 100), dh = (th + fs * 0.1) / (ih / 100); if (l.deco === 'hati' || l.deco === 'hati2' || l.deco === 'lingkar' || l.deco === 'ledak') { dh = Math.max(dh, dw * 0.72); dw = Math.max(dw, dh * 0.95); } d = { x: 0, y: 0, w: dw, h: dh }; w = dw; h = dh; tx = (ix / 100) * dw + ((iw / 100) * dw - tw) / 2; ty = (iy / 100) * dh + ((ih / 100) * dh - th) / 2; }
  if (l.stk) { const z = fs * 1.5; if (l.stk.at === 'l' || l.stk.at === 'r') { if (l.stk.at === 'l') { tx += z * 0.9; if (d) d.x += z * 0.9; s = { x: 0, y: h / 2 - z / 2, s: z }; } else s = { x: w - z * 0.1, y: h / 2 - z / 2, s: z }; w += z * 0.9; if (h < z) { const e = (z - h) / 2; h = z; ty += e; if (d) d.y += e; s.y = 0; } } else { if (l.stk.at === 't') { ty += z * 0.85; if (d) d.y += z * 0.85; s = { x: w / 2 - z / 2, y: 0, s: z }; } else s = { x: w / 2 - z / 2, y: h - z * 0.15, s: z }; h += z * 0.85; } }
  const box: TextBox = { w, h, tx, ty, tw, th, fs, fill, line, shade, fat, deco: d, stk: s }; cache.set(key, box);
  if (cache.size > 60) { const f = cache.keys().next().value as string; const o = cache.get(f)!; cache.delete(f); setTimeout(() => [o.fill, o.line, o.shade, o.fat].forEach((p) => p?.dispose?.()), 500); }
  return box;
}
async function loadEmoji() { try { const { emojiFontUri } = require('../platform/emoji') as typeof import('../platform/emoji'); const u = emojiFontUri(); if (!u) return; const d = await Skia.Data.fromURI(u); const t = Skia.Typeface.MakeFreeTypeFaceFromData(d); if (t) { provider().registerFont(t, 'emoji'); (await import('./fonts')).markReady('emoji'); } } catch { /* tanpa font emoji, teks tetap tampil */ } }
export function paintText(c: SkCanvas, l: TextLayer, b: TextBox, keep: <T extends { dispose?: () => void }>(o: T) => T, sticker: (p: string, i: number, x: number, y: number, s: number) => void) {
  const D = l.deco ? DECOS[l.deco] : undefined;
  if (D && b.deco) {
    const src = Skia.Path.MakeFromSVGString(D.d); if (src) { keep(src); const m = Skia.Matrix(); m.translate(b.deco.x, b.deco.y); m.scale(b.deco.w / 100, b.deco.h / 100); const pb = Skia.PathBuilder.Make(); pb.addPath(src, m); const path = keep(pb.build()); keep(pb); keep(m);
      const p = keep(Skia.Paint()); p.setAntiAlias(true);
      if (D.line) { const sw = b.fs * 0.09; p.setStyle(PaintStyle.Stroke); p.setStrokeJoin(StrokeJoin.Round); if (D.glow) { p.setStrokeWidth(sw * 2.6); p.setColor(hasAlpha(l.decoC ?? '#ff5e9a', 0.75)); p.setMaskFilter(keep(Skia.MaskFilter.MakeBlur(0, sw * 1.6, true))); c.drawPath(path, p); p.setMaskFilter(null); p.setColor(Skia.Color('#ffffff')); } else p.setColor(Skia.Color(l.decoC ?? '#111111')); p.setStrokeWidth(sw); c.drawPath(path, p); }
      else { p.setColor(Skia.Color(l.decoC ?? '#111111')); c.drawPath(path, p); if (l.decoS) { p.setStyle(PaintStyle.Stroke); p.setStrokeWidth(b.fs * 0.08); p.setStrokeJoin(StrokeJoin.Round); p.setColor(Skia.Color(l.decoS)); c.drawPath(path, p); } } }
  } else if (l.bg) { const p = keep(Skia.Paint()); p.setAntiAlias(true); p.setColor(hasAlpha(l.bg, l.bgO / 100)); c.drawRRect({ rect: Skia.XYWHRect(b.tx - b.fs * 0.3, b.ty - b.fs * 0.16, b.tw + b.fs * 0.6, b.th + b.fs * 0.32), rx: b.fs * 0.12, ry: b.fs * 0.12 }, p); }
  if (b.stk && l.stk) sticker(l.stk.p, l.stk.i, b.stk.x, b.stk.y, b.stk.s);
  c.save();
  if (l.italic) { c.translate(b.tx + b.tw / 2, b.ty + b.th / 2); c.skew(-0.22, 0); c.translate(-b.tx - b.tw / 2, -b.ty - b.th / 2); }
  if (b.shade) { const d = (l.shadowD / 100) * b.fs * 0.22; if (l.shadowB > 0) { const p = keep(Skia.Paint()), s = (l.shadowB / 100) * b.fs * 0.3; p.setImageFilter(keep(Skia.ImageFilter.MakeBlur(s, s, 3))); c.saveLayer(p); b.shade.paint(c, b.tx + d, b.ty + d); c.restore(); } else b.shade.paint(c, b.tx + d, b.ty + d); }
  b.line?.paint(c, b.tx, b.ty); b.fat?.paint(c, b.tx, b.ty); b.fill.paint(c, b.tx, b.ty);
  c.restore();
}

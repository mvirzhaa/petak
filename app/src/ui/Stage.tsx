import { Canvas, Picture, Skia, type SkPicture } from '@shopify/react-native-skia';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, View, type GestureResponderEvent } from 'react-native';
import { clampCell, drawDoc, hitCell, hitLayer, layerSize, toLocal, type Env } from '../engine/render';
import { onAssets, preview } from '../engine/assets';
import { onFont } from '../engine/fonts';
import { clamp, uid, type Cell, type Doc, type Layer, type Tree } from '../engine/types';
import { dividersOf, layoutRects, moveDivider, type Divider } from '../engine/layouts';
import type { Editor, Sel } from '../store/editor';
import { Checker, Icon, sh, type IconName } from './kit';
import { C } from './theme';

/** Gambar ulang saat gambar/font selesai dimuat. */
export function useAssetTick() { const [v, set] = useState(0); useEffect(() => { let q = false; const f = () => { if (!q) { q = true; setTimeout(() => { q = false; set((x) => x + 1); }, 16); } }; const a = onAssets(f), b = onFont(f); return () => { a(); b(); }; }, []); return v; }
export function usePicture(draw: (c: any) => void, w: number, h: number, deps: unknown[]): SkPicture {
  const old = useRef<SkPicture | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pic = useMemo(() => { const r = Skia.PictureRecorder(), c = r.beginRecording(Skia.XYWHRect(0, 0, w, h)); draw(c); const p = r.finishRecordingAsPicture(); r.dispose?.(); return p; }, [w, h, ...deps]);
  useEffect(() => { const o = old.current; old.current = pic; if (o && o !== pic) setTimeout(() => o.dispose?.(), 120); }, [pic]);
  return pic;
}
export function DocView({ doc, w, h, env }: { doc: Doc; w: number; h: number; env?: Partial<Env> }) { const v = useAssetTick(); const pic = usePicture((c) => drawDoc(c, doc, w, h, { img: preview, ui: true, ...env }), w, h, [doc, v, env?.hide, env?.raw]); return <View style={{ width: w, height: h }} pointerEvents="none">{doc.bg.t === 'none' && <Checker size={{ width: w, height: h }} />}<Canvas style={{ width: w, height: h }}><Picture picture={pic} /></Canvas></View>; }

type T = { x: number; y: number };
type G = { k: 'none' | 'layer' | 'cell' | 'photo' | 'scale' | 'width' | 'sx' | 'sy' | 'div'; id?: string; i?: number; dv?: Divider; tree?: Tree; o: Doc; a: T; b?: T; moved: boolean; was: Sel; tapSel?: boolean; t: number };
const HS = 27;
const dist = (a: T, b: T) => Math.hypot(a.x - b.x, a.y - b.y), ang = (a: T, b: T) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
const snapDeg = (r: number) => { const n = ((r % 360) + 540) % 360 - 180; for (const q of [-180, -90, 0, 90, 180]) if (Math.abs(n - q) < 4) return q; return n; };

export function Stage({ ed, w, h, env, onPick, onEditText, onEmptyCell, lock }: { ed: Editor; w: number; h: number; env?: Partial<Env>; onPick?: (u: number, v: number) => void; onEditText?: (id: string) => void; onEmptyCell?: (i: number) => void; lock?: boolean }) {
  const { doc, sel, setSel, update } = ed; useAssetTick(); const g = useRef<G | null>(null), org = useRef<T>({ x: 0, y: 0 }), [guide, setGuide] = useState({ x: false, y: false }), box = useRef<any>(null);
  const layer = sel?.k === 'layer' ? doc.layers.find((l) => l.id === sel.id) : undefined, size = layer ? layerSize(layer, w) : null;
  const pts = (e: GestureResponderEvent): T[] => { const t = e.nativeEvent.touches?.length ? e.nativeEvent.touches : [e.nativeEvent as any]; return Array.from(t).slice(0, 2).map((q: any) => ({ x: q.pageX - org.current.x, y: q.pageY - org.current.y })); };
  const divs = useMemo(() => { if (sel?.k !== 'cell' || sel.swap || doc.layout?.t !== 'tree') return []; const r = layoutRects(doc.layout, w, h, doc.margin)[sel.i]; if (!r) return []; return dividersOf(doc.layout.tree, sel.i).map((dv) => ({ dv, x: dv.side === 'l' ? r.x : dv.side === 'r' ? r.x + r.w : r.x + r.w / 2, y: dv.side === 't' ? r.y : dv.side === 'b' ? r.y + r.h : r.y + r.h / 2 })); }, [sel, doc.layout, doc.margin, w, h]);
  const handles = (l: Layer): { k: string; x: number; y: number; icon: IconName; bg: string }[] => { const z = layerSize(l, w), X = z.w / 2 + 6, Y = z.h / 2 + 6; const a = [{ k: 'del', x: -X, y: -Y, icon: 'close' as IconName, bg: '#17201d' }, { k: 'scale', x: X, y: Y, icon: 'arrow-top-left-bottom-right' as IconName, bg: C.brand }]; if (l.type === 'text') a.push({ k: 'dup', x: X, y: -Y, icon: 'content-copy', bg: C.brand }, { k: 'edit', x: -X, y: Y, icon: 'pencil', bg: C.brand }, { k: 'width', x: X, y: 0, icon: 'arrow-left-right', bg: C.brand }); else a.push({ k: 'dup', x: X, y: -Y, icon: 'content-copy', bg: C.brand }, { k: 'flip', x: -X, y: Y, icon: 'flip-horizontal', bg: C.brand }, { k: 'sx', x: X, y: 0, icon: 'arrow-left-right', bg: C.brand }, { k: 'sy', x: 0, y: Y, icon: 'arrow-up-down', bg: C.brand }); return a; };
  const start = (e: GestureResponderEvent) => {
    org.current = { x: e.nativeEvent.pageX - e.nativeEvent.locationX, y: e.nativeEvent.pageY - e.nativeEvent.locationY }; const p = pts(e), a = p[0], o = ed.get(); const mk = (q: Partial<G>): void => { g.current = { k: 'none', o, a, b: p[1], moved: false, was: sel, t: Date.now(), ...q }; };
    if (onPick) { onPick(clamp(a.x / w, 0, 1), clamp(a.y / h, 0, 1)); mk({}); return; } if (lock) { mk({}); return; }
    if (layer) { const q = toLocal(layer, a.x, a.y, w, h); let hit: string | null = null, best = HS * 0.85; for (const n of handles(layer)) { const d = Math.hypot(q.x - n.x, q.y - n.y); if (d < best) { best = d; hit = n.k; } }
      if (hit === 'del') { setSel(null); update((d) => ({ ...d, layers: d.layers.filter((l) => l.id !== layer.id) })); mk({}); return; }
      if (hit === 'dup') { const n = { ...layer, id: uid(), x: clamp(layer.x + 0.06, 0, 1), y: clamp(layer.y + 0.06, 0, 1) } as Layer; update((d) => ({ ...d, layers: [...d.layers, n] })); setSel({ k: 'layer', id: n.id }); mk({}); return; }
      if (hit === 'edit') { onEditText?.(layer.id); mk({}); return; } if (hit === 'flip') { ed.layer(layer.id, (l) => ({ ...l, flipH: !l.flipH })); mk({}); return; }
      if (hit) { mk({ k: hit as G['k'], id: layer.id }); return; } }
    if (sel?.k === 'cell') for (const d of divs) if (dist(a, d) < 24 && doc.layout?.t === 'tree') { mk({ k: 'div', dv: d.dv, tree: doc.layout.tree }); return; }
    const l = hitLayer(o, a.x, a.y, w, h, 4); if (l) { mk({ k: 'layer', id: l.id, tapSel: sel?.k === 'layer' && sel.id === l.id }); setSel({ k: 'layer', id: l.id }); return; }
    const i = hitCell(o, a.x, a.y, w, h); if (i >= 0) { if (sel?.k === 'cell' && sel.swap && sel.i !== i) { const f = sel.i; update((d) => { const c = [...d.cells], x = c[f].img, y = c[i].img; c[f] = { ...c[f], img: y, zoom: 1, ox: 0, oy: 0 }; c[i] = { ...c[i], img: x, zoom: 1, ox: 0, oy: 0 }; return { ...d, cells: c }; }); setSel(null); mk({}); return; } if (!o.cells[i].img) { setSel({ k: 'cell', i }); onEmptyCell?.(i); mk({}); return; } mk({ k: 'cell', i, tapSel: sel?.k === 'cell' && sel.i === i }); setSel({ k: 'cell', i }); return; }
    if (o.photo) { mk({ k: 'photo' }); if (sel) setSel(null); return; } mk({}); setSel(null);
  };
  const move = (e: GestureResponderEvent) => {
    const s = g.current; if (!s) return; const p = pts(e); if (p.length === 2 && !s.b) { s.a = p[0]; s.b = p[1]; s.o = ed.get(); } if (p.length === 1 && s.b) { s.a = p[0]; s.b = undefined; s.o = ed.get(); }
    const [a, b] = p, dx = (b && s.b ? (a.x + b.x - s.a.x - s.b.x) / 2 : a.x - s.a.x), dy = (b && s.b ? (a.y + b.y - s.a.y - s.b.y) / 2 : a.y - s.a.y); if (!s.moved && Math.hypot(dx, dy) < 4 && !b) return; s.moved = true;
    const z = b && s.b ? dist(a, b) / Math.max(1, dist(s.a, s.b)) : 1, ro = b && s.b ? ang(a, b) - ang(s.a, s.b) : 0;
    const o0 = s.o.layers.find((l) => l.id === s.id);
    if (s.k === 'layer' && o0) { let x = o0.x + dx / w, y = o0.y + dy / h; const sx = Math.abs(x - 0.5) * w < 6, sy = Math.abs(y - 0.5) * h < 6; if (sx) x = 0.5; if (sy) y = 0.5; if (sx !== guide.x || sy !== guide.y) setGuide({ x: sx, y: sy }); ed.layer(s.id!, () => scaled({ ...o0, x: clamp(x, -0.1, 1.1), y: clamp(y, -0.1, 1.1), r: ro ? snapDeg(o0.r + ro) : o0.r } as Layer, z), false); }
    else if (s.k === 'scale' && o0) { const c = { x: o0.x * w, y: o0.y * h }; const q = dist(c, a) / Math.max(8, dist(c, s.a)); ed.layer(s.id!, () => scaled({ ...o0, r: snapDeg(o0.r + ang(c, a) - ang(c, s.a)) } as Layer, q), false); }
    else if ((s.k === 'width' || s.k === 'sx' || s.k === 'sy') && o0) { const A = toLocal(o0, s.a.x, s.a.y, w, h), Bq = toLocal(o0, a.x, a.y, w, h), sz = layerSize(o0, w); if (s.k === 'width' && o0.type === 'text') ed.layer(s.id!, () => ({ ...o0, boxW: clamp((sz.w + 2 * (Bq.x - A.x)) / w, 0.06, 1.4) }), false); else if (o0.type !== 'text' && o0.type !== 'draw') { if (s.k === 'sx') { const q = clamp((sz.w + 2 * (Bq.x - A.x)) / sz.w, 0.1, 10); ed.layer(s.id!, () => ({ ...o0, w: clamp(o0.w * q, 0.03, 3), ky: o0.ky / q }), false); } else ed.layer(s.id!, () => ({ ...o0, ky: clamp((o0.ky * (sz.h + 2 * (Bq.y - A.y))) / sz.h, 0.08, 12) }), false); } }
    else if (s.k === 'div' && s.dv && s.tree) { const dl = s.dv.d === 'c' ? dx / w : dy / h; update((d) => ({ ...d, layout: { t: 'tree', tree: moveDivider(s.tree!, s.dv!, dl) } }), false); }
    else if (s.k === 'cell' && s.o.layout) { const r = layoutRects(s.o.layout, w, h, s.o.margin)[s.i!], c0 = s.o.cells[s.i!]; if (!r || !c0?.img) return; const sr = (-(r.slot?.r ?? 0) * Math.PI) / 180, lx = dx * Math.cos(sr) - dy * Math.sin(sr), ly = dx * Math.sin(sr) + dy * Math.cos(sr); const n = clampCell({ ...c0, zoom: c0.zoom * z, ox: c0.ox + lx / r.w, oy: c0.oy + ly / r.h } as Cell, r); update((d) => ({ ...d, cells: d.cells.map((c, i) => (i === s.i ? n : c)) }), false); }
    else if (s.k === 'photo' && s.o.photo) { const p0 = s.o.photo; let x = p0.x + dx / w, y = p0.y + dy / h; if (Math.abs(x) * w < 6) x = 0; if (Math.abs(y) * h < 6) y = 0; update((d) => ({ ...d, photo: { ...p0, img: d.photo!.img, x: clamp(x, -1, 1), y: clamp(y, -1, 1), s: clamp(p0.s * z, 0.1, 8), r: ro ? snapDeg(p0.r + ro) : p0.r } }), false); }
  };
  const end = () => { const s = g.current; g.current = null; if (guide.x || guide.y) setGuide({ x: false, y: false }); if (!s) return; if (s.moved) { ed.commit(); return; } if (s.tapSel && Date.now() - s.t < 450) { if (s.k === 'layer') { const l = ed.get().layers.find((x) => x.id === s.id); if (l?.type === 'text') onEditText?.(l.id); } else if (s.k === 'cell') setSel(null); } };
  const wheel = useCallback((e: any) => { e.preventDefault(); const q = Math.exp(-e.deltaY * 0.0015), s = ed.sel; if (s?.k === 'layer') ed.layer(s.id, (l) => (e.shiftKey ? { ...l, r: l.r + (e.deltaY > 0 ? 3 : -3) } : scaled(l, q))); else if (s?.k === 'cell') { const d = ed.get(), r = d.layout && layoutRects(d.layout, w, h, d.margin)[s.i]; if (r) update((x) => ({ ...x, cells: x.cells.map((c, i) => (i === s.i ? clampCell({ ...c, zoom: c.zoom * q }, r) : c)) })); } else if (ed.get().photo) update((d) => ({ ...d, photo: { ...d.photo!, s: clamp(d.photo!.s * q, 0.1, 8) } })); }, [ed, w, h, update]);
  useEffect(() => { if (Platform.OS !== 'web' || lock) return; const n = box.current as any; n?.addEventListener?.('wheel', wheel, { passive: false }); return () => n?.removeEventListener?.('wheel', wheel); }, [wheel, lock]);
  const cellR = sel?.k === 'cell' && doc.layout ? layoutRects(doc.layout, w, h, doc.margin)[sel.i] : null;
  return <View ref={box} testID="stage" style={{ width: w, height: h, cursor: onPick ? 'crosshair' : 'default', userSelect: 'none', touchAction: 'none' } as any} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={start} onResponderMove={move} onResponderRelease={end} onResponderTerminate={end}>
    <DocView doc={doc} w={w} h={h} env={env} />
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }}>
      {guide.x && <View style={{ position: 'absolute', left: w / 2 - 0.5, top: 0, bottom: 0, width: 1, backgroundColor: C.hot }} />}{guide.y && <View style={{ position: 'absolute', top: h / 2 - 0.5, left: 0, right: 0, height: 1, backgroundColor: C.hot }} />}
      {cellR && <View style={{ position: 'absolute', left: cellR.x, top: cellR.y, width: cellR.w, height: cellR.h, borderWidth: 2.5, borderColor: sel?.k === 'cell' && sel.swap ? C.hot : C.brand, borderRadius: doc.layout?.t === 'tree' ? (doc.margin.corner / 100) * Math.min(cellR.w, cellR.h) * 0.5 : 2, transform: [{ rotate: (cellR.slot?.r ?? 0) + 'deg' }] }} />}
      {divs.map((d) => { const v = d.dv.d === 'c'; return <View key={d.dv.side} style={{ position: 'absolute', left: d.x - (v ? 9 : 16), top: d.y - (v ? 16 : 9), width: v ? 18 : 32, height: v ? 32 : 18, borderRadius: 9, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...sh(1) }}><Icon name={v ? 'unfold-more-vertical' : 'unfold-more-horizontal'} size={16} color={C.brand} /></View>; })}
      {layer && size && !lock && <View style={{ position: 'absolute', left: layer.x * w, top: layer.y * h, width: 0, height: 0, transform: [{ rotate: layer.r + 'deg' }] }}><View style={{ position: 'absolute', left: -size.w / 2 - 6, top: -size.h / 2 - 6, width: size.w + 12, height: size.h + 12, borderWidth: 1.5, borderColor: C.brand }} />{handles(layer).map((n) => { const s = n.k === 'width' || n.k === 'sx' || n.k === 'sy' ? 19 : HS; return <View key={n.k} testID={'h-' + n.k} style={{ position: 'absolute', left: n.x - s / 2, top: n.y - s / 2, width: s, height: s, borderRadius: s / 2, backgroundColor: n.bg, borderWidth: 1.5, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon name={n.icon} size={s * 0.58} color="#fff" /></View>; })}</View>}
    </View>
  </View>;
}
export function scaled(l: Layer, q: number): Layer { if (l.type === 'text') { const s = clamp(l.size * q, 2, 160); return { ...l, size: s, boxW: l.boxW ? (l.boxW * s) / l.size : undefined }; } if (l.type === 'image' || l.type === 'sticker') return { ...l, w: clamp(l.w * q, 0.03, 4) }; return l; }
/** Ukuran kanvas terbesar yang muat di area yang tersedia. */
export const fit = (r: number, W: number, H: number) => { const w = Math.max(20, Math.min(W, H * r)); return { w: Math.round(w), h: Math.round(w / r) }; };

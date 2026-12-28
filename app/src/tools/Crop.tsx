import { Canvas, Picture } from '@shopify/react-native-skia';
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { drawImg, withArena } from '../engine/render';
import { preview } from '../engine/assets';
import { clamp, flipH, flipV, rotate90, type Crop, type ImgState } from '../engine/types';
import { usePicture, useAssetTick, fit } from '../ui/Stage';
import { PanelHead, ToolBtn } from '../ui';
import { RatioStrip } from './panels';
import { Full } from './Full';
import { useBack } from '../ui/nav';
const FULL: Crop = { x: 0, y: 0, w: 1, h: 1 };
export function CropTool({ img, onDone, onCancel }: { img: ImgState; onDone: (i: ImgState) => void; onCancel: () => void }) {
  const [i, setI] = useState(img), [ratio, setRatio] = useState<{ id: string; r: number } | null>(null); useBack(() => { onCancel(); return true; });
  const ow = i.rot % 2 ? i.h : i.w, oh = i.rot % 2 ? i.w : i.h; const setC = (c: Crop) => setI((x) => ({ ...x, crop: c }));
  const apply = (id: string, r: number, base = i) => { const bw = base.rot % 2 ? base.h : base.w, bh = base.rot % 2 ? base.w : base.h, k = (r * bh) / bw; let w = 1, h = 1 / k; if (h > 1) { h = 1; w = k; } setRatio({ id, r }); setI({ ...base, crop: { x: (1 - w) / 2, y: (1 - h) / 2, w, h } }); };
  return <Full dark stage={(W, H) => <Area i={i} ow={ow} oh={oh} W={W - 44} H={H - 44} r={ratio?.r ?? null} setC={setC} />} panel={<View style={{ paddingBottom: 10 }}><PanelHead title="Potong" onX={onCancel} onOk={() => onDone(i)} /><RatioStrip value={ratio?.id ?? 'bebas'} free={() => { setRatio(null); }} onChange={(id, r) => apply(id, r)} /><View style={{ flexDirection: 'row', justifyContent: 'center', gap: 26 }}><ToolBtn icon="rotate-right" label="Putar 90°" onPress={() => { const n = rotate90(i); if (ratio) apply(ratio.id, ratio.r, n); else setI(n); }} /><ToolBtn icon="flip-vertical" label="Vertikal" onPress={() => setI(flipV(i))} /><ToolBtn icon="flip-horizontal" label="Horizontal" onPress={() => setI(flipH(i))} /></View></View>} />;
}
function Area({ i, ow, oh, W, H, r, setC }: { i: ImgState; ow: number; oh: number; W: number; H: number; r: number | null; setC: (c: Crop) => void }) {
  const z = fit(ow / oh, W, H), v = useAssetTick(), full = { ...i, crop: FULL }, pic = usePicture((c) => withArena(() => drawImg(c, { img: preview, ui: true }, full, { x: 0, y: 0, w: z.w, h: z.h })), z.w, z.h, [i.src, i.rot, i.flipH, i.flipV, i.filter, i.adjust, i.mask, v]);
  const c = i.crop, g = useRef<{ k: string; c: Crop; x: number; y: number } | null>(null), kr = r ? (r * oh) / ow : 0;
  const px = { x: c.x * z.w, y: c.y * z.h, w: c.w * z.w, h: c.h * z.h }; const pts: [string, number, number][] = [['tl', 0, 0], ['t', 0.5, 0], ['tr', 1, 0], ['r', 1, 0.5], ['br', 1, 1], ['b', 0.5, 1], ['bl', 0, 1], ['l', 0, 0.5]];
  const down = (e: any) => { const x = e.nativeEvent.locationX - 22, y = e.nativeEvent.locationY - 22; let k = '', best = 34; for (const [n, u, q] of pts) { const d = Math.hypot(px.x + u * px.w - x, px.y + q * px.h - y); if (d < best) { best = d; k = n; } } if (!k && x > px.x && x < px.x + px.w && y > px.y && y < px.y + px.h) k = 'm'; g.current = k ? { k, c, x: e.nativeEvent.pageX, y: e.nativeEvent.pageY } : null; };
  const move = (e: any) => { const s = g.current; if (!s) return; const dx = (e.nativeEvent.pageX - s.x) / z.w, dy = (e.nativeEvent.pageY - s.y) / z.h, o = s.c, MIN = 0.05; if (s.k === 'm') { setC({ ...o, x: clamp(o.x + dx, 0, 1 - o.w), y: clamp(o.y + dy, 0, 1 - o.h) }); return; }
    let x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h; if (s.k.includes('l')) x1 = clamp(x1 + dx, 0, x2 - MIN); if (s.k.includes('r')) x2 = clamp(x2 + dx, x1 + MIN, 1); if (s.k.includes('t')) y1 = clamp(y1 + dy, 0, y2 - MIN); if (s.k.includes('b')) y2 = clamp(y2 + dy, y1 + MIN, 1);
    if (kr) { let w = x2 - x1, h = y2 - y1; if (s.k === 't' || s.k === 'b') w = h * kr; else h = w / kr; const ax = s.k.includes('l') ? x2 : s.k.includes('r') ? x1 : (x1 + x2) / 2, ay = s.k.includes('t') ? y2 : s.k.includes('b') ? y1 : (y1 + y2) / 2; const mw = s.k.includes('l') ? ax : s.k.includes('r') ? 1 - ax : 2 * Math.min(ax, 1 - ax), mh = s.k.includes('t') ? ay : s.k.includes('b') ? 1 - ay : 2 * Math.min(ay, 1 - ay); const q = Math.min(1, mw / w, mh / h); w *= q; h *= q; x1 = s.k.includes('l') ? ax - w : s.k.includes('r') ? ax : ax - w / 2; y1 = s.k.includes('t') ? ay - h : s.k.includes('b') ? ay : ay - h / 2; x2 = x1 + w; y2 = y1 + h; }
    setC({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 }); };
  const sh = 'rgba(20,28,25,.62)';
  return <View testID="crop" style={{ width: z.w + 44, height: z.h + 44, padding: 22, touchAction: 'none', userSelect: 'none' } as any} onStartShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={down} onResponderMove={move} onResponderRelease={() => { g.current = null; }}><View pointerEvents="none" style={{ width: z.w, height: z.h }}><Canvas style={{ width: z.w, height: z.h }}><Picture picture={pic} /></Canvas>
    <View style={{ position: 'absolute', left: 0, top: 0, width: z.w, height: px.y, backgroundColor: sh }} /><View style={{ position: 'absolute', left: 0, top: px.y + px.h, width: z.w, bottom: 0, backgroundColor: sh }} /><View style={{ position: 'absolute', left: 0, top: px.y, width: px.x, height: px.h, backgroundColor: sh }} /><View style={{ position: 'absolute', left: px.x + px.w, right: 0, top: px.y, height: px.h, backgroundColor: sh }} />
    <View style={{ position: 'absolute', left: px.x, top: px.y, width: px.w, height: px.h, borderWidth: 1.5, borderColor: '#fff' }}>{[1, 2].map((n) => <React.Fragment key={n}><View style={{ position: 'absolute', left: `${n * 33.33}%`, top: 0, bottom: 0, width: 1, backgroundColor: '#ffffff77' }} /><View style={{ position: 'absolute', top: `${n * 33.33}%`, left: 0, right: 0, height: 1, backgroundColor: '#ffffff77' }} /></React.Fragment>)}</View>
    {pts.map(([k, u, q]) => <View key={k} style={{ position: 'absolute', left: px.x + u * px.w - 8, top: px.y + q * px.h - 8, width: 16, height: 16, borderRadius: 8, backgroundColor: '#fff', borderWidth: 3, borderColor: '#0f766e' }} />)}</View></View>;
}

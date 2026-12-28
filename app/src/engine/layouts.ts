import type { Rect, Slot, Split, Tree, Layout } from './types';
import { clamp } from './types';
const isLeaf = (t: Tree): t is { i: number } => 'i' in t;
const eq = (n: number) => Array.from({ length: n }, () => 1 / n);
/** groups: jumlah sel tiap baris (d='r': baris ditumpuk ke bawah) atau tiap kolom. */
function bands(groups: number[], d: 'r' | 'c', w?: number[]): Tree {
  let i = 0; const inner = d === 'r' ? 'c' : 'r'; const tot = w?.reduce((a, b) => a + b, 0) ?? 1;
  const k = groups.map((g): Tree => (g === 1 ? { i: i++ } : { d: inner, s: eq(g), k: Array.from({ length: g }, () => ({ i: i++ })) }));
  return k.length === 1 ? k[0] : { d, s: w ? w.map((x) => x / tot) : eq(groups.length), k };
}
function shift(t: Tree, o: number): Tree { return isLeaf(t) ? { i: t.i + o } : { ...t, k: t.k.map((c) => shift(c, o)) }; }
const count = (t: Tree): number => (isLeaf(t) ? 1 : t.k.reduce((a, c) => a + count(c), 0));
function join(d: 'r' | 'c', s: number[], ts: Tree[]): Tree { let o = 0; const k = ts.map((t) => { const r = shift(t, o); o += count(t); return r; }); return { d, s, k }; }
function partitions(n: number, parts: number, max: number): number[][] { const out: number[][] = []; const go = (left: number, p: number, acc: number[]) => { if (p === 0) { if (left === 0) out.push(acc); return; } for (let v = 1; v <= Math.min(max, left - p + 1); v++) go(left - v, p - 1, [...acc, v]); }; go(n, parts, []); return out; }
const cache = new Map<number, Tree[]>();
export function layoutsFor(n: number): Tree[] {
  if (cache.has(n)) return cache.get(n)!;
  const out: Tree[] = []; const add = (t: Tree) => out.push(t);
  if (n === 1) add({ i: 0 });
  else if (n <= 12) {
    const root = Math.sqrt(n);
    const all: { g: number[]; q: number }[] = [];
    for (let p = 1; p <= Math.min(n, 5); p++) for (const g of partitions(n, p, Math.min(n, 5))) { const mx = Math.max(...g), mn = Math.min(...g); all.push({ g, q: Math.abs(p - root) * 1.2 + (mx - mn) * 0.8 + (g.length === 1 || mx === 1 ? 1.2 : 0) }); }
    all.sort((a, b) => a.q - b.q);
    for (const { g } of all.slice(0, 9)) { add(bands(g, 'r')); add(bands(g, 'c')); }
    // satu foto besar + sisanya
    if (n >= 3) for (const big of [0.6, 0.5]) { const rest = (d: 'r' | 'c') => bands(Array.from({ length: Math.ceil((n - 1) / (n > 6 ? 2 : 1)) }, (_, i) => (n > 6 ? (i * 2 + 1 < n - 1 ? 2 : 1) : 1)), d); const one: Tree = { i: 0 };
      add(join('c', [big, 1 - big], [one, rest('r')])); add(join('r', [big, 1 - big], [one, rest('c')])); add(join('c', [1 - big, big], [rest('r'), one])); add(join('r', [1 - big, big], [rest('c'), one])); }
    if (n >= 5) { const a = Math.floor((n - 1) / 2), b = n - 1 - a; add(join('c', [0.27, 0.46, 0.27], [bands(eqOnes(a), 'r'), { i: 0 }, bands(eqOnes(b), 'r')])); add(join('r', [0.27, 0.46, 0.27], [bands(eqOnes(a), 'c'), { i: 0 }, bands(eqOnes(b), 'c')])); }
    if (n === 5) { add(join('c', [1 / 3, 2 / 3], [{ d: 'r', s: [2 / 3, 1 / 3], k: [{ i: 0 }, { i: 1 }] }, { d: 'r', s: [1 / 3, 2 / 3], k: [{ i: 0 }, { d: 'c', s: [0.5, 0.5], k: [{ i: 1 }, { i: 2 }] }] }])); }
    if (n === 2) for (const d of ['r', 'c'] as const) for (const q of [2 / 3, 1 / 3]) add(join(d, [q, 1 - q], [{ i: 0 }, { i: 0 }]));
    if (n >= 2) { add(bands(all[0].g, 'r', all[0].g.map((_, i) => 1 + (i % 2) * 0.8))); add(bands(all[0].g, 'c', all[0].g.map((_, i) => 1.8 - (i % 2) * 0.8))); }
  } else {
    const spread = (rows: number) => { const g = Array.from({ length: rows }, () => Math.floor(n / rows)); for (let i = 0; i < n % rows; i++) g[Math.round((i * rows) / (n % rows)) % rows]++; return g; };
    const r0 = Math.round(Math.sqrt(n));
    for (const r of [r0, r0 - 1, r0 + 1, r0 + 2, Math.max(2, r0 - 2)]) { add(bands(spread(r), 'r')); add(bands(spread(r), 'c')); }
    add(join('r', [0.42, 0.58], [{ i: 0 }, bands(spread2(n - 1, Math.max(2, r0 - 1)), 'r')])); add(join('c', [0.42, 0.58], [{ i: 0 }, bands(spread2(n - 1, Math.max(2, r0 - 1)), 'c')]));
  }
  const seen = new Set<string>(); const res = out.filter((t) => { if (count(t) !== n) return false; const k = cellRects(t, { x: 0, y: 0, w: 1, h: 1 }).map((r) => [r.x, r.y, r.w, r.h].map((v) => v.toFixed(2)).join()).sort().join('|'); if (seen.has(k)) return false; seen.add(k); return true; });
  cache.set(n, res); return res;
}
const eqOnes = (n: number) => Array.from({ length: n }, () => 1);
const spread2 = (n: number, rows: number) => { const g = Array.from({ length: rows }, () => Math.floor(n / rows)); for (let i = 0; i < n % rows; i++) g[i]++; return g; };
export function cellRects(t: Tree, r: Rect): Rect[] {
  const out: Rect[] = []; const go = (n: Tree, q: Rect) => { if (isLeaf(n)) { out[n.i] = q; return; } let p = 0; n.k.forEach((c, i) => { const s = n.s[i]; go(c, n.d === 'c' ? { x: q.x + p * q.w, y: q.y, w: s * q.w, h: q.h } : { x: q.x, y: q.y + p * q.h, w: q.w, h: s * q.h }); p += s; }); }; go(t, r); return out;
}
/** Kotak akhir tiap sel di kanvas WxH, sudah dikurangi margin. */
export function layoutRects(l: Layout, W: number, H: number, m: { outer: number; inner: number }): (Rect & { slot?: Slot })[] {
  if (l.t === 'slots') return l.slots.map((s) => ({ x: s.x * W, y: s.y * H, w: s.w * W, h: s.h * H, slot: s }));
  const u = Math.min(W, H), o = (m.outer / 100) * u * 0.14, g = (m.inner / 100) * u * 0.12, e = o - g / 2;
  return cellRects(l.tree, { x: e, y: e, w: W - 2 * e, h: H - 2 * e }).map((r) => ({ x: r.x + g / 2, y: r.y + g / 2, w: Math.max(1, r.w - g), h: Math.max(1, r.h - g) }));
}
export type Divider = { side: 'l' | 'r' | 't' | 'b'; path: number[]; b: number; d: 'r' | 'c' };
/** Garis pemisah yang menempel pada sel i dan bisa digeser. */
export function dividersOf(t: Tree, i: number): Divider[] {
  const chainOf = (n: Tree, path: number[]): number[] | null => { if (isLeaf(n)) return n.i === i ? path : null; for (let k = 0; k < n.k.length; k++) { const r = chainOf(n.k[k], [...path, k]); if (r) return r; } return null; };
  const p = chainOf(t, []); if (!p) return []; const found: Partial<Record<Divider['side'], Divider>> = {}; let n = t;
  for (let q = 0; q < p.length; q++) { const s = n as Split, k = p[q], path = p.slice(0, q); if (k > 0) { const side = s.d === 'c' ? 'l' : 't'; found[side] = { side, path, b: k - 1, d: s.d }; } if (k < s.k.length - 1) { const side = s.d === 'c' ? 'r' : 'b'; found[side] = { side, path, b: k, d: s.d }; } n = s.k[k]; }
  return Object.values(found) as Divider[];
}
/** Geser pemisah sejauh delta (pecahan dari kanvas). */
export function moveDivider(t: Tree, dv: Divider, delta: number): Tree {
  const go = (n: Tree, path: number[], scale: number): Tree => { const s = n as Split; if (!path.length) { const a = s.s[dv.b], b = s.s[dv.b + 1], min = Math.min(0.06, a, b), dd = clamp(delta / scale, min - a, b - min); const ns = [...s.s]; ns[dv.b] = a + dd; ns[dv.b + 1] = b - dd; return { ...s, s: ns }; } const [h, ...rest] = path; return { ...s, k: s.k.map((c, i) => (i === h ? go(c, rest, s.d === dv.d ? scale * s.s[h] : scale) : c)) }; };
  return go(t, dv.path, 1);
}
export const RATIOS: { id: string; r: number; label: string; icon?: string }[] = [
  { id: '1:1', r: 1, label: 'IG 1:1', icon: 'instagram' }, { id: '4:5', r: 0.8, label: 'IG 4:5', icon: 'instagram' }, { id: '5:4', r: 1.25, label: '5:4' }, { id: '3:4', r: 0.75, label: '3:4' }, { id: '4:3', r: 4 / 3, label: '4:3' }, { id: 'fb', r: 820 / 312, label: 'Sampul', icon: 'facebook' }, { id: '2:3', r: 2 / 3, label: '2:3' }, { id: '3:2', r: 1.5, label: '3:2' }, { id: '9:16', r: 9 / 16, label: '9:16' }, { id: '16:9', r: 16 / 9, label: '16:9' }, { id: '1:2', r: 0.5, label: '1:2' }, { id: '2:1', r: 2, label: '2:1' }, { id: 'xpost', r: 1200 / 675, label: 'Post X' }, { id: 'xhead', r: 3, label: 'Header X' }, { id: 'a4', r: 210 / 297, label: 'A4' }, { id: 'wall', r: 1080 / 2340, label: 'Wallpaper', icon: 'cellphone-lock' }];

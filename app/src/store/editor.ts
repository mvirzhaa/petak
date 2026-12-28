import { useCallback, useMemo, useRef, useState } from 'react';
import type { Doc, Layer } from '../engine/types';
export type Sel = { k: 'layer'; id: string } | { k: 'cell'; i: number; swap?: boolean } | null;
export type Upd = (f: (d: Doc) => Doc, commit?: boolean) => void;
/** Keadaan editor dengan urungkan/ulangi. Perubahan sementara (saat digeser) baru masuk riwayat ketika commit. */
export function useEditor(init: Doc) {
  const [doc, setDoc] = useState(init), cur = useRef(init), base = useRef(init), un = useRef<Doc[]>([]), re = useRef<Doc[]>([]), [sel, setSel] = useState<Sel>(null), [, bump] = useState(0);
  const update: Upd = useCallback((f, commit = true) => { const n = f(cur.current); cur.current = n; if (commit && n !== base.current) { un.current.push(base.current); if (un.current.length > 60) un.current.shift(); re.current = []; base.current = n; bump((x) => x + 1); } setDoc(n); }, []);
  const commit = useCallback(() => update((d) => d, true), [update]);
  const jump = (from: Doc[], to: Doc[]) => { const p = from.pop(); if (!p) return; to.push(base.current); base.current = cur.current = p; setDoc(p); setSel(null); bump((x) => x + 1); };
  const undo = useCallback(() => jump(un.current, re.current), []), redo = useCallback(() => jump(re.current, un.current), []);
  /** Kembalikan ke keadaan saat panel dibuka. */
  const revert = useCallback((to: Doc) => { while (un.current.length && base.current !== to) base.current = un.current.pop()!; cur.current = base.current = to; setDoc(to); bump((x) => x + 1); }, []);
  const layer = useCallback((id: string, f: (l: Layer) => Layer, c = true) => update((d) => ({ ...d, layers: d.layers.map((l) => (l.id === id ? f(l) : l)) }), c), [update]);
  return useMemo(() => ({ doc, get: () => cur.current, sel, setSel, update, commit, undo, redo, revert, layer, canUndo: un.current.length > 0, canRedo: re.current.length > 0, dirty: un.current.length > 0 }), [doc, sel, update, commit, undo, redo, revert, layer, un.current.length, re.current.length]);
}
export type Editor = ReturnType<typeof useEditor>;

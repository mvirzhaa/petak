import React, { createContext, useContext } from 'react';
import type { Doc, ImgState } from '../engine/types';
export type Route = { n: 'home' } | { n: 'editor'; doc: Doc; id?: string } | { n: 'multifit'; imgs: ImgState[] } | { n: 'templates' } | { n: 'twibbon'; kode?: string } | { n: 'saved'; docs: Doc[]; edge: number; fmt: 'jpg' | 'png' } | { n: 'proyek' } | { n: 'akun' } | { n: 'toko' } | { n: 'setelan' } | { n: 'tentang' };
export type PickOpt = { min?: number; max: number; title?: string };
export type Nav = { go: (r: Route) => void; replace: (r: Route) => void; back: () => void; home: () => void; pick: (o: PickOpt) => Promise<ImgState[] | null>; onBack: (f: () => boolean) => () => void };
export const NavCtx = createContext<Nav>(null as any); export const useNav = () => useContext(NavCtx);
/** Tombol kembali (HP dan browser) ditangani dulu oleh komponen yang terakhir dipasang. */
export function useBack(f: () => boolean, on = true) { const n = useNav(), r = React.useRef(f); r.current = f; React.useEffect(() => (on ? n.onBack(() => r.current()) : undefined), [on, n]); }

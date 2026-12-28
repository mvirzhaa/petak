import React from 'react';
import { Image, View } from 'react-native';
import { Asset } from 'expo-asset';
import type { StickerPack } from '../data/stickers.gen';
import { packInfo } from '../engine/assets';
import { cellRects } from '../engine/layouts';
import type { Tree } from '../engine/types';
import { fileUri } from '../platform/files';
/** Satu stiker dari lembar stiker. */
export const StickerThumb = ({ pack, i, size, src }: { pack: string; i: number; size: number; src: any }) => { const p = packInfo.get(pack); if (!p || !src) return <View style={{ width: size, height: size }} />; return <View style={{ width: size, height: size, overflow: 'hidden' }}><Image source={src} resizeMode="stretch" style={{ position: 'absolute', width: size * p.col, height: size * p.rows, left: -(i % p.col) * size, top: -Math.floor(i / p.col) * size }} /></View>; };
export const LayoutThumb = ({ tree, s = 42, on, c }: { tree: Tree; s?: number; on?: boolean; c: string }) => <View style={{ width: s, height: s }}>{cellRects(tree, { x: 0, y: 0, w: s, h: s }).map((r, i) => <View key={i} style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, padding: 1 }}><View style={{ flex: 1, borderWidth: on ? 2 : 1.5, borderColor: c, borderRadius: 2 }} /></View>)}</View>;
export function useFileUri(id?: string | null) { const [u, set] = React.useState<string | null>(null); React.useEffect(() => { let ok = true; set(null); if (id) fileUri(id).then((x) => ok && set(x)); return () => { ok = false; }; }, [id]); return u; }
export const FileImage = ({ id, style }: { id: string; style: any }) => { const u = useFileUri(id); return u ? <Image source={{ uri: u }} style={style} resizeMode="cover" /> : <View style={[style, { backgroundColor: '#dfe5e2' }]} />; };
export const packSrc = (p: StickerPack) => p.src; export const assetSrc = (m: number) => ({ uri: Asset.fromModule(m).uri });

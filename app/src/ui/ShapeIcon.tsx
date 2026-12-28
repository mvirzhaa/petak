import React, { useMemo } from 'react';
import { Image, Platform } from 'react-native';
import { ImageFormat, Skia } from '@shopify/react-native-skia';
import { shapeD } from '../engine/shapes';
const cache = new Map<string, string>();
/** Ikon bentuk: SVG biasa di web, gambar kecil di Android, supaya puluhan ikon tidak membuka puluhan kanvas. */
export function ShapeIcon({ id, s, c }: { id: string; s: number; c: string }) {
  const d = shapeD(id)!; const uri = useMemo(() => { if (Platform.OS === 'web') return ''; const k = id + c; const hit = cache.get(k); if (hit) return hit; const sf = Skia.Surface.Make(100, 100), p = Skia.Path.MakeFromSVGString(d); if (!sf || !p) return ''; const q = Skia.Paint(); q.setAntiAlias(true); q.setColor(Skia.Color(c)); sf.getCanvas().drawPath(p, q); sf.flush(); const u = 'data:image/png;base64,' + sf.makeImageSnapshot().encodeToBase64(ImageFormat.PNG); cache.set(k, u); return u; }, [id, c, d]);
  if (Platform.OS === 'web') return React.createElement('svg', { width: s, height: s, viewBox: '0 0 100 100' }, React.createElement('path', { d, fill: c }));
  return <Image source={{ uri }} style={{ width: s, height: s }} />;
}

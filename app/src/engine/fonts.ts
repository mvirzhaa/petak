import { Skia, type SkTypefaceFontProvider } from '@shopify/react-native-skia';
import { Asset } from 'expo-asset';
import * as Font from 'expo-font';
import { fileUri, putUri } from '../platform/files';
export type FontDef = { id: string; nama: string; src?: number; custom?: boolean; contoh?: string };
export const FONTS: FontDef[] = [
  { id: 'poppins', nama: 'Poppins', src: require('../../assets/fonts/Poppins-Medium.ttf') }, { id: 'poppins-b', nama: 'Poppins Bold', src: require('../../assets/fonts/Poppins-Bold.ttf') },
  { id: 'marker', nama: 'Permanent Marker', src: require('../../assets/fonts/PermanentMarker-Regular.ttf') }, { id: 'bebas', nama: 'Bebas Neue', src: require('../../assets/fonts/BebasNeue-Regular.ttf') },
  { id: 'poiret', nama: 'Poiret One', src: require('../../assets/fonts/PoiretOne-Regular.ttf') }, { id: 'pacifico', nama: 'Pacifico', src: require('../../assets/fonts/Pacifico-Regular.ttf') },
  { id: 'lobster', nama: 'Lobster', src: require('../../assets/fonts/Lobster-Regular.ttf') }, { id: 'amatic', nama: 'Amatic SC', src: require('../../assets/fonts/AmaticSC-Bold.ttf') },
  { id: 'vibes', nama: 'Great Vibes', src: require('../../assets/fonts/GreatVibes-Regular.ttf') }, { id: 'alex', nama: 'Alex Brush', src: require('../../assets/fonts/AlexBrush-Regular.ttf') },
  { id: 'sacramento', nama: 'Sacramento', src: require('../../assets/fonts/Sacramento-Regular.ttf') }, { id: 'parisienne', nama: 'Parisienne', src: require('../../assets/fonts/Parisienne-Regular.ttf') },
  { id: 'satisfy', nama: 'Satisfy', src: require('../../assets/fonts/Satisfy-Regular.ttf') }, { id: 'caveat', nama: 'Caveat Brush', src: require('../../assets/fonts/CaveatBrush-Regular.ttf') },
  { id: 'indie', nama: 'Indie Flower', src: require('../../assets/fonts/IndieFlower-Regular.ttf') }, { id: 'abril', nama: 'Abril Fatface', src: require('../../assets/fonts/AbrilFatface-Regular.ttf') },
  { id: 'dmserif', nama: 'DM Serif', src: require('../../assets/fonts/DMSerifDisplay-Regular.ttf') }, { id: 'cinzel', nama: 'Cinzel Deco', src: require('../../assets/fonts/CinzelDecorative-Bold.ttf') },
  { id: 'righteous', nama: 'Righteous', src: require('../../assets/fonts/Righteous-Regular.ttf') }, { id: 'archivo', nama: 'Archivo Black', src: require('../../assets/fonts/ArchivoBlack-Regular.ttf') },
  { id: 'bangers', nama: 'Bangers', src: require('../../assets/fonts/Bangers-Regular.ttf') }, { id: 'titan', nama: 'Titan One', src: require('../../assets/fonts/TitanOne-Regular.ttf') },
  { id: 'shrikhand', nama: 'Shrikhand', src: require('../../assets/fonts/Shrikhand-Regular.ttf') }, { id: 'creepster', nama: 'Creepster', src: require('../../assets/fonts/Creepster-Regular.ttf') },
  { id: 'monoton', nama: 'Monoton', src: require('../../assets/fonts/Monoton-Regular.ttf') }, { id: 'elite', nama: 'Special Elite', src: require('../../assets/fonts/SpecialElite-Regular.ttf') },
  { id: 'pixel', nama: 'Press Start', src: require('../../assets/fonts/PressStart2P-Regular.ttf') }, { id: 'amiri', nama: 'Amiri (Arab)', src: require('../../assets/fonts/Amiri-Regular.ttf'), contoh: 'أبجد هوز' },
];
export const customFonts: FontDef[] = [];
let prov: SkTypefaceFontProvider | null = null; const loaded = new Set<string>(), busy = new Map<string, Promise<void>>(), subs = new Set<() => void>();
export const provider = () => (prov ??= Skia.TypefaceFontProvider.Make());
export const fontReady = (id: string) => loaded.has(id);
export const markReady = (id: string) => { loaded.add(id); subs.forEach((f) => f()); };
export const onFont = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
async function register(id: string, uri: string) { const d = await Skia.Data.fromURI(uri); const t = Skia.Typeface.MakeFreeTypeFaceFromData(d); if (!t) throw new Error('Berkas font tidak bisa dibaca'); provider().registerFont(t, id); loaded.add(id); subs.forEach((f) => f()); }
/** Muat font untuk kanvas (Skia). Aman dipanggil berulang. */
export function ensureFont(id: string): Promise<void> {
  if (loaded.has(id)) return Promise.resolve(); if (busy.has(id)) return busy.get(id)!;
  const p = (async () => { const f = FONTS.find((x) => x.id === id); if (f?.src) { const a = Asset.fromModule(f.src); await a.downloadAsync(); await register(id, a.localUri ?? a.uri); } else { const u = await fileUri('u:font-' + id); if (u) await register(id, u); else throw new Error('Font tidak ditemukan'); } })();
  busy.set(id, p); p.catch(() => {}).finally(() => busy.delete(id)); return p;
}
/** Muat font untuk daftar pilihan di antarmuka. */
export const loadUiFonts = () => Font.loadAsync(Object.fromEntries(FONTS.map((f) => ['f-' + f.id, f.src!])));
export async function addCustomFont(id: string, nama: string, uri: string) { const u = await putUri('u:font-' + id, uri); await register(id, u); await Font.loadAsync({ ['f-' + id]: { uri: u } as any }).catch(() => {}); if (!customFonts.some((f) => f.id === id)) customFonts.push({ id, nama, custom: true }); }

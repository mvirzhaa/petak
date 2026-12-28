import * as ML from 'expo-media-library/legacy';
import * as Picker from 'expo-image-picker';
export type GalFoto = { key: string; uri: string }; export type Album = { id: string; nama: string; n?: number };
export const HAS_GALLERY = true;
export async function askPermission(): Promise<boolean> { const p = await ML.requestPermissionsAsync(false, ['photo']); return p.granted; }
export async function albums(): Promise<Album[]> { const a = await ML.getAlbumsAsync(); return [{ id: '', nama: 'Terbaru' }, ...a.filter((x) => x.assetCount > 0).sort((x, y) => y.assetCount - x.assetCount).map((x) => ({ id: x.id, nama: x.title, n: x.assetCount }))]; }
export async function photos(album: string, after?: string): Promise<{ items: GalFoto[]; next?: string }> { const r = await ML.getAssetsAsync({ first: 90, after, album: album || undefined, mediaType: 'photo', sortBy: [['creationTime', false]] }); return { items: r.assets.map((a) => ({ key: a.id, uri: a.uri })), next: r.hasNextPage ? r.endCursor : undefined }; }
export async function camera(depan = false): Promise<string[]> { const p = await Picker.requestCameraPermissionsAsync(); if (!p.granted) throw new Error('Izin kamera belum diberikan'); const r = await Picker.launchCameraAsync({ quality: 1, cameraType: depan ? Picker.CameraType.front : Picker.CameraType.back }); return r.canceled ? [] : r.assets.map((a) => a.uri); }
export async function system(max: number): Promise<string[]> { const r = await Picker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: max > 1, selectionLimit: max, quality: 1, orderedSelection: true }); return r.canceled ? [] : r.assets.map((a) => a.uri); }

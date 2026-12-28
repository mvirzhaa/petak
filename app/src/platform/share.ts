import * as ML from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';
import { writeTemp } from './files';
export type Hasil = { b64: string; nama: string; fmt: 'jpg' | 'png' };
export const TARGET = ['more', 'instagram', 'whatsapp', 'facebook', 'messenger', 'x', 'telegram'] as const; export type Target = (typeof TARGET)[number];
/** Simpan ke galeri, album "Petak". */
export async function saveToDevice(h: Hasil): Promise<{ uri: string; info: string }> { const uri = await writeTemp(h.nama, h.b64); const p = await ML.requestPermissionsAsync(true); if (!p.granted) throw new Error('Izin menyimpan ke galeri belum diberikan'); const a = await ML.createAssetAsync(uri); try { const al = await ML.getAlbumAsync('Petak'); if (al) await ML.addAssetsToAlbumAsync([a], al, false); else await ML.createAlbumAsync('Petak', a, false); } catch { /* tetap tersimpan di galeri utama */ } return { uri, info: 'Tersimpan di Galeri, album Petak' }; }
const PKG: Record<string, string> = { instagram: 'INSTAGRAM', whatsapp: 'WHATSAPP', facebook: 'FACEBOOK', messenger: 'MESSENGER', x: 'TWITTER', telegram: 'TELEGRAM' };
export async function shareTo(t: Target, uri: string, fmt: 'jpg' | 'png'): Promise<string | void> { const mime = fmt === 'jpg' ? 'image/jpeg' : 'image/png'; if (t !== 'more') { try { const S = (await import('react-native-share')).default as any; await S.shareSingle({ social: S.Social[PKG[t]], url: uri, type: mime }); return; } catch (e: any) { if (/cancel|did not share/i.test(String(e?.message))) return; /* aplikasi tidak terpasang -> lembar berbagi umum */ } } await Sharing.shareAsync(uri, { mimeType: mime, dialogTitle: 'Bagikan' }); }

/** Penyimpanan berkas di HP (Android). Versi web ada di files.web.ts. */
import * as FS from 'expo-file-system/legacy';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
const DIR = FS.documentDirectory + 'aset/';
let ready: Promise<unknown> | null = null;
const init = () => (ready ??= FS.makeDirectoryAsync(DIR, { intermediates: true }).catch(() => {}));
export const safeName = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '_');
const name = (id: string) => DIR + safeName(id);
export async function listFiles(): Promise<string[]> { await init(); return FS.readDirectoryAsync(DIR); }
export async function fileUri(id: string): Promise<string | null> { await init(); const i = await FS.getInfoAsync(name(id)); return i.exists ? i.uri : null; }
export async function putBase64(id: string, b64: string): Promise<string> { await init(); await FS.writeAsStringAsync(name(id), b64, { encoding: 'base64' }); return name(id); }
export async function putUri(id: string, uri: string): Promise<string> { await init(); await FS.copyAsync({ from: uri, to: name(id) }); return name(id); }
export async function download(id: string, url: string, headers: Record<string, string> = {}): Promise<string> { await init(); const r = await FS.downloadAsync(url, name(id), { headers }); if (r.status !== 200) { await FS.deleteAsync(name(id), { idempotent: true }); throw new Error('Unduhan gagal (' + r.status + ')'); } return r.uri; }
export async function removeFile(id: string) { await FS.deleteAsync(name(id), { idempotent: true }); }
/** Simpan foto ke folder aplikasi: orientasi EXIF dibetulkan, sisi terpanjang dibatasi. */
export async function importImage(id: string, uri: string, maxEdge = 3072): Promise<{ w: number; h: number }> {
  await init(); let ctx = ImageManipulator.manipulate(uri); let ref = await ctx.renderAsync();
  const m = Math.max(ref.width, ref.height);
  if (m > maxEdge) { ctx = ImageManipulator.manipulate(uri).resize(ref.width >= ref.height ? { width: maxEdge } : { height: maxEdge }); ref = await ctx.renderAsync(); }
  const png = /\.(png|webp|gif)(\?|$)/i.test(uri);
  const out = await ref.saveAsync({ format: png ? SaveFormat.PNG : SaveFormat.JPEG, compress: 0.93 });
  await FS.deleteAsync(name(id), { idempotent: true }); await FS.moveAsync({ from: out.uri, to: name(id) });
  return { w: out.width, h: out.height };
}
/** Unggah berkas (multipart) lewat modul native: fetch bawaan Expo tidak menerima { uri } di FormData. */
export async function upload(url: string, field: string, id: string, params: Record<string, string>, headers: Record<string, string>): Promise<{ status: number; body: string }> { const uri = await fileUri(id); if (!uri) throw new Error('Berkas tidak ditemukan'); const r = await FS.uploadAsync(url, uri, { httpMethod: 'POST', uploadType: FS.FileSystemUploadType.MULTIPART, fieldName: field, mimeType: 'application/octet-stream', parameters: params, headers }); return { status: r.status, body: r.body }; }
/** Data proyek disimpan sebagai berkas, bukan AsyncStorage, karena baris SQLite Android dibatasi 2 MB. */
const TDIR = FS.documentDirectory + 'data/';
export async function putText(k: string, v: string) { await FS.makeDirectoryAsync(TDIR, { intermediates: true }).catch(() => {}); await FS.writeAsStringAsync(TDIR + safeName(k), v); }
export async function getText(k: string): Promise<string | null> { try { return await FS.readAsStringAsync(TDIR + safeName(k)); } catch { return null; } }
export async function delText(k: string) { await FS.deleteAsync(TDIR + safeName(k), { idempotent: true }); }
export async function writeTemp(nameExt: string, b64: string): Promise<string> { const p = FS.cacheDirectory + nameExt; await FS.writeAsStringAsync(p, b64, { encoding: 'base64' }); return p; }

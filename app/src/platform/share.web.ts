import { writeTemp } from './files';
export type Hasil = { b64: string; nama: string; fmt: 'jpg' | 'png' };
export const TARGET = ['more', 'instagram', 'whatsapp', 'facebook', 'messenger', 'x', 'telegram'] as const; export type Target = (typeof TARGET)[number];
export async function saveToDevice(h: Hasil): Promise<{ uri: string; info: string }> { const uri = await writeTemp(h.nama, h.b64); const a = document.createElement('a'); a.href = uri; a.download = h.nama; document.body.appendChild(a); a.click(); a.remove(); return { uri, info: 'Terunduh ke folder Download' }; }
const URLS: Record<string, string> = { instagram: 'https://www.instagram.com/', whatsapp: 'https://web.whatsapp.com/', facebook: 'https://www.facebook.com/', messenger: 'https://www.messenger.com/', x: 'https://x.com/compose/post', telegram: 'https://web.telegram.org/' };
/** Browser HP: lembar berbagi asli. Desktop: salin gambar lalu buka situs tujuan untuk ditempel. */
export async function shareTo(t: Target, uri: string, fmt: 'jpg' | 'png'): Promise<string | void> {
  const b = await (await fetch(uri)).blob(), f = new File([b], 'petak.' + fmt, { type: fmt === 'jpg' ? 'image/jpeg' : 'image/png' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e: any) { if (e?.name === 'AbortError') return; } }
  let copied = false; try { const im = await createImageBitmap(b), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d')!.drawImage(im, 0, 0); const png = await new Promise<Blob>((ok) => c.toBlob((x) => ok(x!), 'image/png')); await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); copied = true; } catch { /* izin papan klip ditolak */ }
  if (t !== 'more') window.open(URLS[t], '_blank', 'noopener'); return copied ? 'Gambar disalin. Tempel (Ctrl+V) di aplikasi tujuan.' : 'Gambar sudah ada di folder Download. Lampirkan dari sana.';
}

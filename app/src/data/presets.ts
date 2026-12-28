import type { TextLayer } from '../engine/types';
import { uid } from '../engine/types';
type P = Partial<TextLayer> & { contoh: string };
export const newText = (o: Partial<TextLayer> = {}): TextLayer => ({ id: uid(), type: 'text', x: 0.5, y: 0.5, r: 0, o: 1, text: '', font: 'poppins', size: 23, color: '#ffffff', colorO: 100, bg: null, bgO: 100, stroke: null, strokeW: 40, shadow: '#000000', shadowD: 30, shadowB: 20, align: 'c', ls: 0, lh: 0, ...o });
/** Nilai awal gaya; preset menimpa sebagian. Teks, posisi, dan ukuran tetap milik pengguna. */
export const STYLE_RESET: Partial<TextLayer> = { colorO: 100, bg: null, bgO: 100, stroke: null, strokeW: 40, shadow: null, shadowD: 30, shadowB: 0, bold: false, italic: false, under: false, strike: false, upper: false, ls: 0, lh: 0, deco: null, decoC: undefined, decoS: undefined, stk: null };
export const PRESETS: { id: string; nama: string; items: P[] }[] = [
  { id: 'gugur', nama: 'Gugur', items: [
    { contoh: 'Halo Oktober', font: 'pacifico', color: '#c8553d', stroke: '#fff4e0', strokeW: 60, stk: { p: 'gugur', i: 0, at: 'l' } },
    { contoh: 'Musim Panen', font: 'lobster', color: '#fff4e0', deco: 'pita', decoC: '#a4471f' },
    { contoh: 'Kopi & Hujan', font: 'caveat', color: '#5b2c0f', deco: 'kuas', decoC: '#f2c98a' },
    { contoh: 'daun jatuh', font: 'satisfy', color: '#fbe3c0', shadow: '#4a2c1a', shadowD: 40, shadowB: 15, stk: { p: 'gugur', i: 8, at: 't' } },
    { contoh: 'HANGAT', font: 'titan', color: '#f6a623', stroke: '#5b2c0f', strokeW: 70, stk: { p: 'gugur', i: 7, at: 'r' } },
    { contoh: 'Labu Manis', font: 'shrikhand', color: '#ef6c1a', stroke: '#fff', strokeW: 50 },
    { contoh: 'senja sore', font: 'indie', color: '#6b3512', deco: 'sobek', decoC: '#fbeed3' },
    { contoh: 'Teduh', font: 'dmserif', color: '#3f5e3a', deco: 'bingkai', decoC: '#3f5e3a' }] },
  { id: 'chic', nama: 'Chic', items: [
    { contoh: 'MODERN', font: 'poiret', color: '#ffffff', ls: 30, shadow: '#000000', shadowD: 20, shadowB: 30 },
    { contoh: 'Elegan', font: 'vibes', color: '#111111' },
    { contoh: 'GAYA', font: 'abril', color: '#ffffff', deco: 'kotak', decoC: '#111111', ls: 12 },
    { contoh: 'Tenang', font: 'cinzel', color: '#b08d57' },
    { contoh: 'edisi khusus', font: 'elite', color: '#222222', deco: 'bingkai', decoC: '#222222' },
    { contoh: 'Paris', font: 'parisienne', color: '#d6246e', deco: 'garis', decoC: '#d6246e' },
    { contoh: 'MINIMAL', font: 'bebas', color: '#ffffff', deco: 'pil', decoC: '#0f766e', ls: 14 },
    { contoh: 'no. 27', font: 'dmserif', color: '#111111', italic: true, under: true }] },
  { id: 'simpel', nama: 'Simpel', items: [
    { contoh: 'Lebaran', font: 'lobster', color: '#ffffff', stroke: '#0f766e', strokeW: 100 },
    { contoh: 'KAMU & AKU', font: 'marker', color: '#111111', deco: 'hati2', decoC: '#d62828' },
    { contoh: 'Rp9.900', font: 'poppins-b', color: '#111111', deco: 'kotak', decoC: '#ffffff' },
    { contoh: 'suka banget', font: 'caveat', color: '#5b4a1f', deco: 'sobek', decoC: '#e8d9a8' },
    { contoh: 'peluk cium', font: 'satisfy', color: '#c1121f', stk: { p: 'cinta', i: 0, at: 'l' } },
    { contoh: 'OKTOBER', font: 'monoton', color: '#b5446e' },
    { contoh: 'catatan kecil', font: 'indie', color: '#ffffff', shadow: '#000000', shadowD: 20, shadowB: 20 },
    { contoh: 'LIBURAN', font: 'bebas', color: '#ffffff', deco: 'bingkai', decoC: '#ffffff', ls: 20 }] },
  { id: 'balon', nama: 'Balon', items: [
    { contoh: 'aku sayang kamu', font: 'caveat', color: '#c9184a', deco: 'hati', decoC: '#ff9db0' },
    { contoh: 'UPS!', font: 'titan', color: '#ffffff', stroke: '#ff5ecb', strokeW: 40, deco: 'neon', decoC: '#ff5ecb' },
    { contoh: 'Selamat', font: 'indie', color: '#ffffff', deco: 'ledak', decoC: '#c98bd9' },
    { contoh: 'Rekam Hidup', font: 'poppins', color: '#ffffff', deco: 'pil', decoC: '#5b6066' },
    { contoh: 'KEREN', font: 'archivo', color: '#ffffff', deco: 'obrolan', decoC: '#111111' },
    { contoh: 'karena kamu', font: 'elite', color: '#111111', deco: 'obrolan2', decoC: '#111111' },
    { contoh: 'Nyam...', font: 'caveat', color: '#ff7a00', deco: 'awan2', decoC: '#ff7a00' },
    { contoh: 'cinta', font: 'pacifico', color: '#d62828', deco: 'lingkar', decoC: '#ffe5ec', decoS: '#d62828' },
    { contoh: 'BRUUM!', font: 'bangers', color: '#e63946', stroke: '#ffffff', strokeW: 60, deco: 'ledak', decoC: '#ffd23f', decoS: '#1b1b1b' },
    { contoh: 'halo awan', font: 'titan', color: '#0a83c2', deco: 'awan', decoC: '#ffffff' },
    { contoh: 'NEON', font: 'monoton', color: '#ffffff', stroke: '#00b4d8', strokeW: 40, shadow: '#00b4d8', shadowD: 0, shadowB: 60 },
    { contoh: 'game over', font: 'pixel', color: '#c5e17a', deco: 'kotak', decoC: '#12232b' }] },
  { id: 'libur', nama: 'Liburan', items: [
    { contoh: 'Selamat Tahun Baru', font: 'lobster', color: '#ffd23f', stroke: '#3e1470', strokeW: 90, stk: { p: 'pesta', i: 0, at: 't' } },
    { contoh: '2027', font: 'titan', color: '#ffb703', stroke: '#7b2cbf', strokeW: 100, stk: { p: 'pesta', i: 3, at: 'l' } },
    { contoh: 'Selamat Idulfitri', font: 'vibes', color: '#0f766e', stk: { p: 'nusantara', i: 9, at: 't' } },
    { contoh: 'Ramadan', font: 'cinzel', color: '#f1dfb5', deco: 'kubah', decoC: '#12453f', decoS: '#e8c98f' },
    { contoh: 'Mudik', font: 'bangers', color: '#ffffff', deco: 'pita', decoC: '#0f766e', stk: { p: 'nusantara', i: 0, at: 'l' } },
    { contoh: 'Selamat Ulang Tahun', font: 'pacifico', color: '#ff5d8f', stroke: '#ffffff', strokeW: 80, stk: { p: 'pesta', i: 7, at: 't' } },
    { contoh: 'Pantai', font: 'shrikhand', color: '#0a83c2', stroke: '#ffffff', strokeW: 60, stk: { p: 'nusantara', i: 6, at: 'r' } },
    { contoh: 'Merdeka!', font: 'archivo', color: '#ffffff', stroke: '#c1121f', strokeW: 100 },
    { contoh: 'SERAM', font: 'creepster', color: '#ff7a00', stroke: '#1b1b1b', strokeW: 100 },
    { contoh: 'Musim Salju', font: 'sacramento', color: '#ffffff', shadow: '#0a4a7a', shadowD: 30, shadowB: 30, stk: { p: 'salju', i: 0, at: 'l' } }] },
];

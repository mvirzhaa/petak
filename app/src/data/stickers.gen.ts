// Dibuat otomatis oleh tools/build-stickers.mjs
export type StickerPack = { id: string; grup: 'emoji' | 'stiker' | 'dress'; nama: string; n: number; col: number; rows: number; src: number };
export const STICKER_PACKS: StickerPack[] = [
  { id: 'emoji-wajah', grup: 'emoji', nama: 'Wajah', n: 70, col: 8, rows: 9, src: require('../../assets/emoji/emoji-wajah.webp') },
  { id: 'emoji-tangan', grup: 'emoji', nama: 'Tangan', n: 30, col: 8, rows: 4, src: require('../../assets/emoji/emoji-tangan.webp') },
  { id: 'emoji-emosi', grup: 'emoji', nama: 'Emosi', n: 30, col: 8, rows: 4, src: require('../../assets/emoji/emoji-emosi.webp') },
  { id: 'emoji-perayaan', grup: 'emoji', nama: 'Perayaan', n: 30, col: 8, rows: 4, src: require('../../assets/emoji/emoji-perayaan.webp') },
  { id: 'emoji-aktivitas', grup: 'emoji', nama: 'Aktivitas', n: 30, col: 8, rows: 4, src: require('../../assets/emoji/emoji-aktivitas.webp') },
  { id: 'emoji-makanan', grup: 'emoji', nama: 'Makanan', n: 35, col: 8, rows: 5, src: require('../../assets/emoji/emoji-makanan.webp') },
  { id: 'emoji-alam', grup: 'emoji', nama: 'Alam', n: 40, col: 8, rows: 5, src: require('../../assets/emoji/emoji-alam.webp') },
  { id: 'emoji-perjalanan', grup: 'emoji', nama: 'Perjalanan', n: 30, col: 8, rows: 4, src: require('../../assets/emoji/emoji-perjalanan.webp') },
  { id: 'bunga', grup: 'stiker', nama: 'Bunga', n: 10, col: 5, rows: 2, src: require('../../assets/stickers/bunga.webp') },
  { id: 'gugur', grup: 'stiker', nama: 'Gugur', n: 10, col: 5, rows: 2, src: require('../../assets/stickers/gugur.webp') },
  { id: 'nusantara', grup: 'stiker', nama: 'Nusantara', n: 10, col: 5, rows: 2, src: require('../../assets/stickers/nusantara.webp') },
  { id: 'pesta', grup: 'stiker', nama: 'Tahun Baru', n: 10, col: 5, rows: 2, src: require('../../assets/stickers/pesta.webp') },
  { id: 'cinta', grup: 'stiker', nama: 'Cinta', n: 9, col: 5, rows: 2, src: require('../../assets/stickers/cinta.webp') },
  { id: 'tempel', grup: 'stiker', nama: 'Kertas & Selotip', n: 10, col: 5, rows: 2, src: require('../../assets/stickers/tempel.webp') },
  { id: 'salju', grup: 'stiker', nama: 'Salju', n: 8, col: 5, rows: 2, src: require('../../assets/stickers/salju.webp') },
  { id: 'label', grup: 'stiker', nama: 'Label', n: 10, col: 5, rows: 2, src: require('../../assets/stickers/label.webp') },
  { id: 'tato', grup: 'dress', nama: 'Tato', n: 11, col: 5, rows: 3, src: require('../../assets/stickers/tato.webp') },
  { id: 'otot', grup: 'dress', nama: 'Otot', n: 8, col: 5, rows: 2, src: require('../../assets/stickers/otot.webp') },
  { id: 'wajah', grup: 'dress', nama: 'Wajah', n: 10, col: 5, rows: 2, src: require('../../assets/stickers/wajah.webp') },
  { id: 'aksesori', grup: 'dress', nama: 'Aksesori', n: 13, col: 5, rows: 3, src: require('../../assets/stickers/aksesori.webp') },
];

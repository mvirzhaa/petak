/** Semua bentuk digambar dalam kotak 100x100. */
const poly = (n: number, r2: number | null, rot = -90, R = 50) => { const m = r2 == null ? n : n * 2; let d = ''; for (let i = 0; i < m; i++) { const a = ((rot + (i * 360) / m) * Math.PI) / 180, q = r2 == null || i % 2 === 0 ? R : r2; d += `${i ? 'L' : 'M'}${(50 + Math.cos(a) * q).toFixed(2)} ${(50 + Math.sin(a) * q).toFixed(2)}`; } return d + 'Z'; };
const scallop = (n: number, R = 44) => { let d = ''; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; if (!i) d = `M${50 + Math.cos(a) * R} ${50 + Math.sin(a) * R}`; const r = R * Math.sin(Math.PI / n) * 1.02; d += `A${r} ${r} 0 0 1 ${50 + Math.cos(b) * R} ${50 + Math.sin(b) * R}`; } return d + 'Z'; };
export const SHAPES: { id: string; d: string }[] = [
  { id: 'kotak', d: 'M0 0H100V100H0Z' },
  { id: 'bulat', d: 'M50 0A50 50 0 0 1 50 100A50 50 0 0 1 50 0Z' },
  { id: 'sudut', d: 'M18 0H82A18 18 0 0 1 100 18V82A18 18 0 0 1 82 100H18A18 18 0 0 1 0 82V18A18 18 0 0 1 18 0Z' },
  { id: 'hati', d: 'M50 95C-18 52-6 6 25 6C40 6 48 16 50 24C52 16 60 6 75 6C106 6 118 52 50 95Z' },
  { id: 'ketupat', d: 'M50 0L100 50L50 100L0 50Z' },
  { id: 'bintang', d: poly(5, 20) },
  { id: 'segitiga', d: 'M50 4L100 94H0Z' },
  { id: 'segienam', d: poly(6, null) },
  { id: 'segitiga-b', d: 'M0 6H100L50 96Z' },
  { id: 'lebar', d: 'M0 22H100V78H0Z' },
  { id: 'tinggi', d: 'M22 0H78V100H22Z' },
  { id: 'segilima', d: poly(5, null) },
  { id: 'segienam-r', d: poly(6, null, 0) },
  { id: 'bintang6', d: poly(6, 29) },
  { id: 'bunga', d: scallop(6, 34) },
  { id: 'renda', d: scallop(12, 43) },
  { id: 'lengkung', d: 'M10 100V44A40 42 0 0 1 90 44V100Z' },
  { id: 'kubah', d: 'M14 100V46C14 24 38 22 50 0C62 22 86 24 86 46V100Z' },
  { id: 'daun', d: 'M0 0H56A44 44 0 0 1 100 44V100H44A44 44 0 0 1 0 56Z' },
  { id: 'gumpal', d: 'M48 3C72-2 95 14 97 38C99 60 92 88 66 96C42 103 10 92 4 66C-2 40 20 8 48 3Z' },
  { id: 'awan', d: 'M24 82C4 82-2 60 14 52C10 32 32 24 42 34C50 12 82 18 82 42C102 44 104 80 80 82Z' },
  { id: 'tiket', d: 'M6 20H94A0 0 0 0 1 94 20V40A10 10 0 0 0 94 60V80H6V60A10 10 0 0 0 6 40Z' },
];
const map = new Map(SHAPES.map((s) => [s.id, s.d]));
export const shapeD = (id?: string | null) => (id ? map.get(id) : undefined);

/** Hiasan di belakang teks. in = area teks di dalam kotak 100x100. */
export type Deco = { d: string; in: [number, number, number, number]; line?: boolean; glow?: boolean };
export const DECOS: Record<string, Deco> = {
  kotak: { d: 'M0 0H100V100H0Z', in: [8, 14, 84, 72] },
  bingkai: { d: 'M2 4H98V96H2Z', in: [10, 18, 80, 64], line: true },
  pil: { d: 'M16 0H84C105 0 105 100 84 100H16C-5 100-5 0 16 0Z', in: [12, 14, 76, 72] },
  obrolan: { d: 'M10 0H90Q100 0 100 14V62Q100 76 90 76H38L20 100L24 76H10Q0 76 0 62V14Q0 0 10 0Z', in: [9, 12, 82, 52] },
  obrolan2: { d: 'M10 2H90Q98 2 98 14V62Q98 74 90 74H38L22 96L25 74H10Q2 74 2 62V14Q2 2 10 2Z', in: [10, 14, 80, 48], line: true },
  neon: { d: 'M16 4H84L97 38L84 74H58L46 97L44 74H16L3 38Z', in: [16, 14, 68, 48], line: true, glow: true },
  awan: { d: 'M22 78C2 80-4 56 12 48C6 24 30 14 42 26C52 4 84 10 84 32C104 34 104 74 82 76C70 86 58 84 50 78L34 98L36 80C30 82 26 82 22 78Z', in: [18, 28, 66, 42] },
  awan2: { d: 'M22 78C4 80-1 57 13 48C8 25 30 15 42 27C52 6 83 11 83 32C101 35 102 73 81 75C70 85 58 83 50 77L35 95L37 79C30 82 26 81 22 78Z', in: [18, 29, 66, 42], line: true },
  ledak: { d: poly(14, 37), in: [22, 30, 56, 40] },
  hati: { d: map.get('hati')!, in: [18, 24, 64, 38] },
  hati2: { d: 'M50 93C-15 52-4 9 25 9C40 9 48 18 50 26C52 18 60 9 75 9C104 9 115 52 50 93Z', in: [20, 26, 60, 36], line: true },
  pita: { d: 'M0 16H12V4H88V16H100L93 50L100 84H76V96H12V84H0L7 50Z', in: [16, 14, 68, 72] },
  sobek: { d: 'M0 8L6 2L14 7L22 1L32 6L42 2L52 7L62 1L72 6L82 2L92 7L100 3L97 26L100 50L96 74L100 97L90 93L80 98L70 94L60 99L50 93L38 98L28 94L16 99L8 94L0 98L4 72L0 48L4 26Z', in: [9, 16, 82, 68] },
  kuas: { d: 'M2 22C30 8 70 4 98 12C94 24 102 34 97 48C101 62 95 74 99 86C70 98 34 92 4 97C8 80-2 70 3 56C-2 42 6 34 2 22Z', in: [8, 18, 84, 62] },
  garis: { d: 'M4 92C30 84 68 98 96 88', in: [0, 0, 100, 80], line: true },
  lingkar: { d: 'M50 0A50 50 0 0 1 50 100A50 50 0 0 1 50 0Z', in: [16, 24, 68, 52] },
  label: { d: 'M0 0H86L100 50L86 100H0Z', in: [8, 14, 74, 72] },
  kubah: { d: 'M0 100V34C16 34 40 28 50 0C60 28 84 34 100 34V100Z', in: [12, 42, 76, 46] },
};
export const FRAME_STYLES = ['tipis', 'tebal', 'ganda', 'membulat', 'polaroid', 'film', 'jahit', 'siku', 'pojok', 'gelombang', 'bayang', 'batik'];

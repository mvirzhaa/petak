import sharp from 'sharp'; import fs from 'fs'; import { T, heart, star, burst, maple, leaf } from './lib.mjs'; import { packs, dress } from './stickers.mjs';
const u = '../app/assets/ui/';
const uri = async (id, w = 420, h = 420) => 'data:image/jpeg;base64,' + (await sharp(`../app/assets/bg/${id}.webp`).resize(w, h, { fit: 'cover' }).jpeg({ quality: 88 }).toBuffer()).toString('base64');
const mark = (s, o = {}) => { const a = o.a || '#ffffff', b = o.b || '#ff7a45'; return `<g transform="scale(${s})"><rect x="0" y="0" width="46" height="58" rx="11" fill="${a}"/><rect x="0" y="66" width="46" height="34" rx="11" fill="${a}" opacity=".78"/><rect x="54" y="42" width="46" height="58" rx="11" fill="${a}"/><rect x="56" y="-4" width="38" height="38" rx="10" fill="${b}" transform="rotate(12 75 15)"/></g>`; };
const svg = (w, h, s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`);
const T0 = '#0f766e';
await sharp(svg(1024, 1024, `<rect width="1024" height="1024" fill="${T0}"/>` + T(262, 272, 0, 5, mark(1)))).png().toFile(u + 'icon.png');
await sharp(svg(1024, 1024, T(322, 330, 0, 3.8, mark(1)))).png().toFile(u + 'adaptive.png');
await sharp(svg(1024, 1024, T(322, 330, 0, 3.8, mark(1, { b: '#fff' })))).png().toFile(u + 'adaptive-mono.png');
await sharp(svg(480, 480, T(60, 70, 0, 3.6, mark(1, { a: T0 })))).png().toFile(u + 'splash.png');
await sharp(svg(240, 240, T(20, 25, 0, 2, mark(1, { a: T0 })))).png().toFile(u + 'logo.png');
await sharp(svg(64, 64, `<rect width="64" height="64" rx="14" fill="${T0}"/>` + T(14, 15, 0, 0.36, mark(1)))).png().toFile(u + 'favicon.png');
const W = 1200, H = 760, im = (h, x, y, w, hh, r = 10) => `<clipPath id="c${x}${y}"><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}"/></clipPath><image xlink:href="${h}" x="${x}" y="${y}" width="${w}" height="${hh}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${x}${y})"/>`;
const pol = (h, x, y, w, r) => T(x, y, r, 1, `<rect x="${-w / 2 - 16}" y="${-w / 2 - 16}" width="${w + 32}" height="${w + 76}" fill="#00000026" transform="translate(5 8)"/><rect x="${-w / 2 - 16}" y="${-w / 2 - 16}" width="${w + 32}" height="${w + 76}" fill="#fff"/><image xlink:href="${h}" x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}"/>`);
const st = (p, i, x, y, s, r = 0) => T(x, y, r, s, `<g transform="translate(-100 -100)">${p.items[i]}</g>`);
const A = {}; for (const k of ['alam-1', 'alam-2', 'alam-3', 'alam-4', 'alam-5', 'alam-6', 'tahunbaru-1', 'bersalju-1', 'bersalju-2', 'bersalju-4', 'bunga-2', 'gugur-1', 'kertas-3']) A[k] = await uri(k);
const film = (x, y, r, ids) => T(x, y, r, 1, `<rect x="-330" y="-105" width="660" height="210" rx="6" fill="#1f1a24"/>` + Array.from({ length: 22 }, (_, i) => `<rect x="${-318 + i * 29.6}" y="-95" width="15" height="13" rx="3" fill="#fff"/><rect x="${-318 + i * 29.6}" y="82" width="15" height="13" rx="3" fill="#fff"/>`).join('') + ids.map((k, i) => `<image xlink:href="${A[k]}" x="${-318 + i * 214}" y="-72" width="206" height="144" preserveAspectRatio="xMidYMid slice"/>`).join(''));
const B = [
  `<rect width="${W}" height="${H}" fill="#e9dccb"/><image xlink:href="${await uri('kertas-1', 1200, 760)}" width="${W}" height="${H}" opacity=".7"/>` + film(360, 210, -7, ['alam-1', 'alam-2', 'alam-6']) + film(480, 500, 4, ['bersalju-1', 'alam-5', 'alam-3']) + pol(A['tahunbaru-1'], 985, 330, 270, 7) + st(packs.tempel, 1, 985, 160, 1, 6) + st(packs.bunga, 7, 1040, 640, 1.2) + st(packs.cinta, 4, 170, 670, 1.1, -8),
  `<rect width="${W}" height="${H}" fill="#0f766e"/>` + im(A['alam-2'], 60, 60, 340, 640, 26) + im(A['alam-1'], 424, 60, 420, 310, 26) + im(A['bersalju-2'], 424, 394, 200, 306, 26) + im(A['alam-3'], 648, 394, 196, 306, 26) + im(A['alam-4'], 868, 60, 272, 640, 26) + st(packs.gugur, 1, 420, 380, 1, 20) + st(packs.nusantara, 1, 1070, 620, 1.1) + st(dress.aksesori, 0, 630, 210, 1.2, -8),
  `<image xlink:href="${await uri('batik-4', 1200, 760)}" width="${W}" height="${H}"/><rect x="60" y="60" width="1080" height="640" fill="#fbf4e4"/>` + pol(A['alam-5'], 300, 330, 310, -6) + pol(A['alam-1'], 690, 390, 300, 4) + pol(A['bersalju-4'], 990, 290, 230, 9) + st(packs.nusantara, 0, 150, 610, 1.15, -8) + st(packs.nusantara, 9, 520, 150, 0.95) + st(packs.tempel, 0, 300, 150, 0.95, -10) + st(packs.tempel, 6, 990, 160, 0.6) + st(packs.bunga, 6, 1010, 600, 1.05),
];
for (let i = 0; i < B.length; i++) await sharp(svg(W, H, B[i])).webp({ quality: 84 }).toFile(`${u}banner-${i + 1}.webp`);

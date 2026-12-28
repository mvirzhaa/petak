import sharp from 'sharp';
/** Siapkan bingkai twibbon: ubah ke WebP dan cari lubang transparan terbesar sebagai tempat foto. */
export async function siapkanBingkai(buf) {
  const { data, info } = await sharp(buf, { density: 200, limitInputPixels: 60e6 }).rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true }).ensureAlpha().webp({ quality: 92, alphaQuality: 100 }).toBuffer({ resolveWithObject: true });
  const { data: a, info: k } = await sharp(data).resize(320, 320, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = k.width, H = k.height, C = k.channels, lihat = new Uint8Array(W * H); let best = null;
  for (let s = 0; s < W * H; s++) {
    if (lihat[s] || a[s * C + 3] > 40) continue; const st = [s]; lihat[s] = 1; let n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
    while (st.length) { const p = st.pop(), x = p % W, y = (p - x) / W; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const [q, ok] of [[p - 1, x > 0], [p + 1, x < W - 1], [p - W, y > 0], [p + W, y < H - 1]]) if (ok && !lihat[q] && a[q * C + 3] <= 40) { lihat[q] = 1; st.push(q); } }
    if (!best || n > best.n) best = { n, x0, x1, y0, y1 };
  }
  if (!best || best.n < W * H * 0.02) return null; const r = (v) => Math.round(v * 1e4) / 1e4;
  return { berkas: data, lebar: info.width, tinggi: info.height, area: { x: r(best.x0 / W), y: r(best.y0 / H), w: r((best.x1 - best.x0 + 1) / W), h: r((best.y1 - best.y0 + 1) / H) } };
}
export const slug = (t) => t.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'twibbon';

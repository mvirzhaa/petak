/** AI Cutout: model segmentasi objek utama (U²-Net) dijalankan di server dengan ONNX Runtime (cukup CPU). */
import * as ort from 'onnxruntime-node'; import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const CFG = (n) => (/isnet/i.test(n) ? { s: 1024, mean: [0.5, 0.5, 0.5], std: [1, 1, 1] } : { s: 320, mean: [0.485, 0.456, 0.406], std: [0.229, 0.224, 0.225] });
export function buatCutout(berkas) {
  let ses = null, antre = Promise.resolve(); const cfg = CFG(path.basename(berkas));
  const muat = () => (ses ??= (async () => { if (!fs.existsSync(berkas)) throw Object.assign(new Error('Model AI Cutout belum ada di folder models/'), { status: 503 }); return ort.InferenceSession.create(berkas, { graphOptimizationLevel: 'all' }); })().catch((e) => { ses = null; throw e; }));
  async function proses(buf) {
    const s = await muat(), S = cfg.s; const im = sharp(buf, { limitInputPixels: 60e6 }).rotate().flatten({ background: '#fff' }).removeAlpha().toColourspace('srgb');
    const { data: kecil } = await im.clone().resize(S, S, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true }); let mx = 1; for (const v of kecil) if (v > mx) mx = v;
    const x = new Float32Array(3 * S * S); for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++) x[c * S * S + i] = (kecil[i * 3 + c] / mx - cfg.mean[c]) / cfg.std[c];
    const out = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, S, S]) }), d = out[s.outputNames[0]].data; let lo = Infinity, hi = -Infinity; for (let i = 0; i < S * S; i++) { if (d[i] < lo) lo = d[i]; if (d[i] > hi) hi = d[i]; }
    const m = Buffer.alloc(S * S); for (let i = 0; i < S * S; i++) m[i] = Math.round(((d[i] - lo) / Math.max(1e-6, hi - lo)) * 255);
    const g = await im.clone().resize(1280, 1280, { fit: 'inside', withoutEnlargement: true }).greyscale().raw().toBuffer({ resolveWithObject: true }), W = g.info.width, H = g.info.height;
    const mb = await sharp(m, { raw: { width: S, height: S, channels: 1 } }).resize(W, H, { fit: 'fill', kernel: 'cubic' }).greyscale().raw().toBuffer();
    const a = halus(g.data, mb, W, H, Math.max(2, Math.round(Math.max(W, H) / 160)), 1e-4), px = Buffer.alloc(W * H * 4, 255); for (let i = 0; i < W * H; i++) { let v = (a[i] - 0.12) / 0.74; v = v < 0 ? 0 : v > 1 ? 1 : v; px[i * 4 + 3] = Math.round(v * 255); }
    return sharp(px, { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 7 }).toBuffer();
  }
  /** Satu per satu agar memori server tidak melonjak. */
  return { muat, potong: (b) => { const p = antre.then(() => proses(b)); antre = p.catch(() => {}); return p; } };
}
/** Guided filter: tepi topeng mengikuti tepi foto (rambut, garis objek). */
function halus(I8, P8, W, H, r, eps) {
  const n = W * H, I = new Float32Array(n), P = new Float32Array(n); for (let i = 0; i < n; i++) { I[i] = I8[i] / 255; P[i] = P8[i] / 255; }
  const box = (a) => { const t = new Float32Array(n), o = new Float32Array(n); for (let y = 0; y < H; y++) { let s = 0, c = 0, y0 = y * W; for (let x = 0; x < Math.min(r, W); x++) { s += a[y0 + x]; c++; } for (let x = 0; x < W; x++) { if (x + r < W) { s += a[y0 + x + r]; c++; } if (x - r - 1 >= 0) { s -= a[y0 + x - r - 1]; c--; } t[y0 + x] = s / c; } } const s = new Float64Array(W); let c = 0; for (let y = 0; y < Math.min(r, H); y++) { for (let x = 0; x < W; x++) s[x] += t[y * W + x]; c++; } for (let y = 0; y < H; y++) { if (y + r < H) { for (let x = 0; x < W; x++) s[x] += t[(y + r) * W + x]; c++; } if (y - r - 1 >= 0) { for (let x = 0; x < W; x++) s[x] -= t[(y - r - 1) * W + x]; c--; } for (let x = 0; x < W; x++) o[y * W + x] = s[x] / c; } return o; };
  const mul = (a, b) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] * b[i]; return o; }; const mI = box(I), mP = box(P), cII = box(mul(I, I)), cIP = box(mul(I, P)), a = new Float32Array(n), b = new Float32Array(n); for (let i = 0; i < n; i++) { a[i] = (cIP[i] - mI[i] * mP[i]) / (cII[i] - mI[i] * mI[i] + eps); b[i] = mP[i] - a[i] * mI[i]; } const A = box(a), B = box(b), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = A[i] * I[i] + B[i]; return o;
}

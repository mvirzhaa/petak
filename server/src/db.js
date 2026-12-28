import pg from 'pg'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
export function buatDb(url) {
  const pool = new pg.Pool({ connectionString: url, max: 10 }); pool.on('error', (e) => console.error('Koneksi database terputus:', e.message));
  const q = (t, v) => pool.query(t, v);
  async function migrasi() { const c = await pool.connect(); try { await c.query('SELECT pg_advisory_lock(724511)'); await c.query('CREATE TABLE IF NOT EXISTS migrasi (nama text PRIMARY KEY, waktu timestamptz DEFAULT now())'); const d = path.join(here, '../migrasi'); for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.sql')).sort()) { if ((await c.query('SELECT 1 FROM migrasi WHERE nama=$1', [f])).rowCount) continue; await c.query('BEGIN'); try { await c.query(fs.readFileSync(path.join(d, f), 'utf8')); await c.query('INSERT INTO migrasi(nama) VALUES($1)', [f]); await c.query('COMMIT'); console.log('Migrasi', f, 'selesai'); } catch (e) { await c.query('ROLLBACK'); throw e; } } } finally { await c.query('SELECT pg_advisory_unlock(724511)').catch(() => {}); c.release(); } }
  return { pool, q, migrasi, tutup: () => pool.end() };
}

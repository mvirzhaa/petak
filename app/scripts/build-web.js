// Bangun versi web lalu taruh di server/web
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const out = path.join(__dirname, '../../server/web'), r = spawnSync('npx', ['expo', 'export', '-p', 'web', '--output-dir', 'dist', '--clear'], { stdio: 'inherit', shell: true, cwd: path.join(__dirname, '..'), env: { ...process.env, PETAK_WEB: '1', CI: '1' } });
if (r.status) process.exit(r.status); fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(__dirname, '../dist'), out, { recursive: true }); 
// Ganti nama folder assets/node_modules supaya tidak ikut terabaikan oleh .gitignore, zip, atau docker.
const nm = path.join(out, 'assets/node_modules'); if (fs.existsSync(nm)) { fs.renameSync(nm, path.join(out, 'assets/pustaka')); const js = path.join(out, '_expo/static/js/web'); for (const f of fs.readdirSync(js)) { const q = path.join(js, f), t = fs.readFileSync(q, 'utf8'); if (t.includes('assets/node_modules')) fs.writeFileSync(q, t.replaceAll('assets/node_modules', 'assets/pustaka')); } }
fs.rmSync(path.join(__dirname, '../dist'), { recursive: true, force: true }); console.log('Selesai. Versi web ada di server/web');

import sharp from 'sharp'; import fs from 'fs'; import { packs, dress } from './stickers.mjs';
const S = 384, COL = 5, out = '../app/assets/stickers/';
const die = `<defs><filter id="d" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="4.2" result="m"/><feGaussianBlur in="m" stdDeviation=".7" result="b"/><feComponentTransfer in="b" result="e"><feFuncA type="linear" slope="3" intercept="-.8"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="e" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
const meta = [];
for (const [grp, obj, outline] of [['stiker', packs, true], ['dress', dress, false]]) for (const [id, p] of Object.entries(obj)) {
  const comps = await Promise.all(p.items.map(async (svg, i) => ({ input: await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-13 -13 226 226" width="${S}" height="${S}">${outline ? die + `<g filter="url(#d)">${svg}</g>` : svg}</svg>`)).png().toBuffer(), left: (i % COL) * S, top: Math.floor(i / COL) * S })));
  const rows = Math.ceil(p.items.length / COL);
  await sharp({ create: { width: S * COL, height: S * rows, channels: 4, background: '#0000' } }).composite(comps).webp({ quality: 90, alphaQuality: 95 }).toFile(out + id + '.webp');
  meta.push({ id, grup: grp, nama: p.nama, n: p.items.length, col: COL, rows });
}
const E = {
  Wajah: '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😌 😍 🥰 😘 😗 😋 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 😐 😑 😏 😒 🙄 😬 😔 😪 😴 😷 🤒 🤧 🥵 🥶 😵 🤯 🤠 🥳 😎 🤓 😕 😟 😮 😲 😳 🥺 😨 😰 😢 😭 😱 😖 😞 😤 😡 😠 🤬 😈 💀 💩 🤡 👻 👽 🤖',
  Tangan: '👋 🤚 ✋ 🖖 👌 🤏 ✌ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 👍 👎 ✊ 👊 👏 🙌 👐 🤲 🤝 🙏 💪 🧠 👀 👅 👄',
  Emosi: '❤ 🧡 💛 💚 💙 💜 🖤 🤍 💔 💕 💞 💓 💗 💖 💘 💝 💯 💢 💥 💫 💦 💨 💣 💬 💭 💤 🔥 ✨ ⭐ 🌟',
  Perayaan: '🎉 🎊 🎈 🎂 🎁 🎀 🎆 🎇 🎄 🎃 🎋 🎍 🎎 🎏 🎐 🎑 🧧 🕌 🌙 🕯 💌 💍 💐 🏆 🥇 🎓 👑 📸 🎬 🎤',
  Aktivitas: '⚽ 🏀 🏈 ⚾ 🎾 🏐 🏉 🎱 🏓 🏸 🥊 🎣 🛹 🎮 🎲 🎯 🎳 🎨 🎸 🎹 🥁 🎷 🎧 📚 💻 📱 ✏ 📌 💡 ⏰',
  Makanan: '🍎 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥥 🥑 🌶 🌽 🍞 🧀 🍗 🍔 🍟 🍕 🌭 🍿 🍚 🍜 🍢 🍡 🍦 🍩 🍪 🍫 🍰 🍭 ☕ 🍵 🥤 🧃',
  Alam: '🌸 🌹 🌺 🌻 🌼 🌷 🌱 🌴 🌵 🍀 🍁 🍂 🍃 🍄 🌍 🌕 ☀ ⛅ 🌧 ⛈ 🌈 ☁ ❄ 🌊 🐶 🐱 🐰 🐼 🐨 🐯 🦁 🐸 🐵 🐔 🐧 🦋 🐝 🐢 🐠 🐬',
  Perjalanan: '🚗 🚌 🏍 🚲 🚂 ✈ 🚀 🛸 ⛵ 🚢 🗺 🧭 🏔 🌋 🏖 🏝 🏕 🏠 🏢 🗼 🎡 🎢 ⛺ 🌅 🌃 🧳 📍 🚦 🛵 🚁',
};
const ES = 200, EC = 8, emo = [];
for (const [nama, list] of Object.entries(E)) {
  const arr = list.split(' ').filter(Boolean), comps = [], ok = [];
  for (const e of arr) { const cp = [...e].map((q) => q.codePointAt(0)).filter((q) => q !== 0xfe0f).map((q) => q.toString(16)).join('-'); const p = `node_modules/@twemoji/svg/${cp}.svg`; if (!fs.existsSync(p)) { console.log('tidak ada', e, cp); continue; } const i = ok.length; ok.push(e); comps.push({ input: await sharp(p, { density: 400 }).resize(ES - 12, ES - 12).png().toBuffer(), left: (i % EC) * ES + 6, top: Math.floor(i / EC) * ES + 6 }); }
  const id = 'emoji-' + nama.toLowerCase(), rows = Math.ceil(ok.length / EC);
  await sharp({ create: { width: ES * EC, height: ES * rows, channels: 4, background: '#0000' } }).composite(comps).webp({ quality: 88 }).toFile('../app/assets/emoji/' + id + '.webp');
  emo.push({ id, grup: 'emoji', nama, n: ok.length, col: EC, rows });
}
const all = [...emo, ...meta];
fs.mkdirSync('../app/src/data', { recursive: true });
fs.writeFileSync('../app/src/data/stickers.gen.ts', `// Dibuat otomatis oleh tools/build-stickers.mjs\nexport type StickerPack = { id: string; grup: 'emoji' | 'stiker' | 'dress'; nama: string; n: number; col: number; rows: number; src: number };\nexport const STICKER_PACKS: StickerPack[] = [\n${all.map((m) => `  { id: '${m.id}', grup: '${m.grup}', nama: '${m.nama}', n: ${m.n}, col: ${m.col}, rows: ${m.rows}, src: require('../../assets/${m.grup === 'emoji' ? 'emoji' : 'stickers'}/${m.id}.webp') },`).join('\n')}\n];\n`);

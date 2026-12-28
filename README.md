# Petak

Pengolah gambar untuk **web** (Node.js + PostgreSQL) dan **Android** (React Native). Kedua versi memakai kode editor yang sama, jadi hasil di HP dan di browser sama.

| Folder | Isi |
| --- | --- |
| `app/` | Aplikasi React Native (Expo SDK 58 + Skia): Android dan web |
| `server/` | API Node.js, AI Cutout, panel admin, dan hasil build web di `server/web/` |
| `contoh-twibbon/` | Tiga bingkai contoh untuk diunggah lewat panel admin |
| `tools/` | Skrip pembuat stiker, latar, logo, dan bingkai contoh |

## 1. Jalankan versi web (Windows)

Butuh Node.js 20+ dan PostgreSQL 14+.

1. Buat database lewat **SQL Shell (psql)**:
   ```sql
   CREATE ROLE petak LOGIN PASSWORD 'ganti_sandi';
   CREATE DATABASE petak OWNER petak;
   ```
2. Di Command Prompt:
   ```bat
   cd server
   npm install
   copy .env.example .env
   notepad .env
   npm start
   ```
   Di `.env`, isi `DATABASE_URL`, `ADMIN_EMAIL`, dan `ADMIN_SANDI`. Tabel dibuat otomatis.
3. Buka `http://localhost:8080`. Panel admin ada di `http://localhost:8080/admin/`.

Hasil build web sudah disertakan. Setelah mengubah kode di `app/`, bangun ulang dengan `cd app && npm install && npm run build:web`.

### Server kampus

- **Docker:** isi `server/.env`, lalu `DB_PASSWORD=... docker compose up -d --build`.
- **Di subfolder** (misalnya `https://domain/petak`): isi `BASE_PATH=/petak`. Tidak perlu build ulang.
- **nginx:**
  ```nginx
  location /petak/ {
      proxy_pass http://127.0.0.1:8080;
      proxy_set_header Host $host;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
      proxy_set_header X-Forwarded-Proto $scheme;
      client_max_body_size 45m;
      proxy_read_timeout 120s;
  }
  ```
- Cadangkan database **dan** folder `DATA_DIR` (foto proyek dan paket toko).

### Memperbarui versi yang sudah berjalan

1. Cadangkan database.
2. Ekstrak zip baru menimpa folder lama. `.env` dan `data/` tidak ada di dalam zip, jadi tidak tertimpa.
3. Di `server/`, jalankan `npm install`, lalu mulai ulang server. Tabel baru dibuat otomatis.
4. Buat APK baru bila ada perubahan di `app/`.

### Twibbon

Admin membuka **Panel admin → Twibbon → Tambah twibbon**, lalu mengunggah bingkai PNG yang punya lubang transparan (disarankan 1080×1080 atau 1080×1350). Server mencari lubang terbesar dan foto pengguna otomatis dipaskan di sana. Bingkai tanpa bagian transparan ditolak.

- **Salin tautan** memberi alamat seperti `https://domain/petak/?twibbon=kode` yang langsung membuka bingkai itu di browser.
- Caption (opsional) muncul setelah gambar disimpan, lengkap dengan tombol salin.
- Foto pengguna diolah di perangkatnya dan tidak dikirim ke server, kecuali saat memakai AI Cutout atau menyimpan proyek ke akun.

## 2. Buat APK Android

Isi alamat server di `app/app.json` → `extra.apiUrl` (misalnya `https://petak.kampus.ac.id`), lalu pilih satu cara:

| Cara | Yang dibutuhkan | Perintah |
| --- | --- | --- |
| **A. EAS** (paling mudah) | Akun gratis expo.dev | `cd app`, `npm install`, `npm i -g eas-cli`, `eas login`, `eas build -p android --profile preview` |
| **B. GitHub Actions** | Repo GitHub | Tab *Actions* → *Buat APK* → *Run workflow*, isi alamat server |
| **C. Android Studio** | JDK 17, Android SDK | `cd app`, `npm install`, `npx expo run:android --variant release` |

Di Windows, taruh proyek di path pendek seperti `C:\petak` untuk cara C, karena build native bisa gagal bila path terlalu panjang.

APK dari cara B dan C ditandatangani kunci debug: cukup untuk dipasang langsung, tetapi untuk Play Store pakai `eas build -p android --profile production`. Ganti juga `package` di `app.json` sebelum rilis pertama. Google Play meminta alasan untuk izin `READ_MEDIA_IMAGES`; aplikasi edit foto termasuk pemakaian yang wajar, tetapi formulirnya tetap harus diisi.

Untuk uji di jaringan lokal, `apiUrl` boleh `http://192.168.x.x:8080`. Alamat server juga bisa diganti di aplikasi: Menu → Pengaturan.

## 3. Yang butuh server

Semua alat edit berjalan di perangkat dan tetap bisa dipakai tanpa internet di Android. Server hanya dipakai untuk:

- **AI Cutout:** foto diproses di memori server lalu dibuang, tidak disimpan.
- **Akun:** menyimpan proyek agar bisa dibuka di HP dan web.
- **Twibbon:** daftar bingkai dari admin. Yang sudah dibuka tersimpan di proyek.
- **Toko:** paket stiker, latar, dan font yang diunggah admin.

Model bawaan `u2netp.onnx` ringan (4,5 MB). Untuk tepi yang lebih rapi, unduh `silueta.onnx` (44 MB) dari halaman rilis v0.0.0 proyek `danielgatis/rembg` di GitHub, taruh di `server/models/`, lalu isi `CUTOUT_MODEL=silueta.onnx`.

## 4. Tes

```bat
cd app    && npm test && npm run typecheck
cd server && npm test
```

Tes server memakai database `petak_test` (atau `TEST_DATABASE_URL`) dan **mengosongkannya** setiap kali dijalankan.

## 5. Mengganti nama atau logo

- Nama: `app/src/config.ts` (`APP`), `app/app.json` (`name`), `app/public/index.html`.
- Logo, ikon, banner: `app/assets/ui/`.
- Warna: `app/src/ui/theme.ts`.
- Template: `app/src/data/templates.ts`. Preset teks: `app/src/data/presets.ts`. Filter: `app/src/engine/color.ts`.

## Lisensi aset

Twemoji (CC-BY 4.0, atribusi ada di menu Tentang), Google Fonts (SIL OFL 1.1 / Apache 2.0), Noto Color Emoji (OFL 1.1), model U²-Net (Apache 2.0). Stiker, latar, template, dan logo dibuat khusus untuk proyek ini.

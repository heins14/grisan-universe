# Batch #200 — Aethelgard Edu-RPG 3D dan Legenda Pecahan 3D

Tanggal: 2027-01-01

## Tujuan
Menghadirkan dua game 3D sebagai entri mandiri di Hub Game dan Lounge tanpa menimpa versi lain. Fokus permainan adalah eksplorasi, interaksi NPC, misi pengetahuan, dan kuis yang dapat dimainkan dengan keyboard maupun layar sentuh.

## Perubahan
- Menambahkan `public/games/aethelgard-edu-rpg-3d.html` sebagai Aethelgard Edu-RPG 3D.
- Menambahkan `public/games/legenda-pecahan-3d.html` sebagai Legenda Pecahan 3D.
- Menambahkan kedua ID baru ke `app/games/catalog.ts`; entri Aethelgard 2D tetap terpisah dan tidak ditimpa.
- Kedua game memiliki dunia Three.js, karakter pemain, lingkungan 3D, NPC, kamera mengikuti pemain, joystick sentuh, kontrol keyboard, interaksi, panel kuis, progres, dan layar selesai.
- Aethelgard memuat tiga tantangan pengetahuan bertema eksplorasi desa.
- Legenda Pecahan memuat lima tantangan pecahan: pecahan senilai, penjumlahan berpenyebut sama, pembacaan pecahan, penyederhanaan, dan soal cerita.
- File sumber asli pada folder `UploadGame/` tetap dipertahankan tanpa perubahan.

## Batas implementasi batch ini
- Ini merupakan implementasi eksplorasi 3D awal yang berdiri sendiri, bukan salinan visual penuh dari seluruh mekanik pada file UploadGame asli.
- Hasil dan bintang masih lokal pada sesi browser. Belum ada pencatatan Poin Universe atau multiplayer tersinkron; katalog menandai keduanya sebagai `standalone` dan `local-only` agar tidak menyesatkan.
- Three.js dimuat melalui CDN, sehingga koneksi internet diperlukan untuk memuat engine 3D.
- Pengujian kode tidak menggantikan pemeriksaan perangkat nyata; pengujian perangkat akan menjadi tahap validasi terpisah, bukan alasan menghentikan pengembangan.

## Pengujian
- Tes baru `scripts/aethelgard-legenda-3d.test.mjs` memeriksa entri katalog terpisah, struktur Three.js, input sentuh dan keyboard, interaksi NPC, alur jawaban, tombol kembali ke Hub, parse JavaScript, jumlah soal, dan indeks jawaban yang valid.
- Pemeriksaan lokal berbasis sumber memastikan Aethelgard memiliki 3 soal dan Legenda Pecahan 5 soal; seluruh opsi dan indeks jawaban valid.
- CI PR #212 final run #53159511286 lulus: 500 tes game/room/regresi (termasuk empat tes baru untuk kedua game 3D), Content Pack tests, validasi Content Pack, TypeScript check, dan production build.

## Status
- PR: https://github.com/heins14/grisan-universe/pull/212
- Branch: `feat/aethelgard-legenda-3d-safe-exploration-batch-200`
- Commit fitur dan tes sebelum dokumentasi: `9e10d7822afaadb3b8fcdfec58e60f0226dd14ad`.
- PR #212 merged ke `main` melalui squash commit `bff8acbeff96b9f80de56dd87db1725687cf2ddc`.
- CI PR final #53159511286 lulus pada commit `17b66d002bac6695e829191c4d35263481c286ac`: 500 tes game/room/regresi, Content Pack tests, validasi Content Pack, TypeScript, dan production build.
- Main CI #53159631054 lulus seluruh tahapan: Content Pack tests, 500 tes game/room/regresi, validasi Content Pack, TypeScript, dan production build.
- Code Archive run #53159630961 membuat artifact kode `18408574862` untuk commit fitur, ukuran 1,317,669 bytes, SHA-256 `19ed0de9ea220bf947391243b8b3449469a1efc16fbc0b2d83d59c2a3d14ffa9`. Arsip main terbaru pada run #53159702237: artifact `18409676817`, ukuran 1,317,841 bytes, SHA-256 `58e69c1aad3954e1eb826311fb339e81e2a0980f68f16fab94cbcf6cbb4964dd`, kedaluwarsa 2027-04-01.
- Vercel Production deployment `dpl_5JUQfMRWPGS5kviCEPeNhoHwqdr7` berstatus READY untuk commit `bff8acbeff96b9f80de56dd87db1725687cf2ddc`; alias `mini-universe.vercel.app` sudah terpasang.

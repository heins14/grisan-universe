# Batch #201 — Restore Original Aethelgard and Legenda Pecahan 3D

Tanggal: 2027-01-02

## Alasan koreksi
Batch #200 sebelumnya mengganti dua game asli dengan implementasi baru yang mengubah tampilan, mekanisme, dan alur. Itu tidak sesuai instruksi integrasi. Batch ini mengembalikan source asli sebagai file game publik, bukan membuat ulang game.

## Source of truth dan pemulihan
- Aethelgard source of truth: `UploadGame/aethelgard_edu_rpg_3d_roblox_style_mobile.html`
  - Git blob SHA sebelum pemulihan: `32ee4ba573a2200c809421b00792c395763d19e5`
  - Dipulihkan ke `public/games/aethelgard-edu-rpg-3d.html` tanpa perubahan isi.
- Legenda Pecahan source of truth: `UploadGame/legenda_pecahan_3d (1).html`
  - Git blob SHA sebelum pemulihan: `e6bd3506821dea8af08c02fbf4246ae923572be8`
  - Dipulihkan ke `public/games/legenda-pecahan-3d.html` tanpa perubahan isi.
- Source asli pada `UploadGame/` tidak diubah.
- Katalog tetap menampilkan keduanya sebagai entri terpisah.

## Aturan integrasi selanjutnya
1. File asli adalah source of truth. Tidak menulis ulang HTML, CSS, scene, karakter, aset, UI, kontrol, aturan, quest, mode, AI, maupun gameplay loop.
2. Integrasi Grisan dikerjakan sebagai adapter/bridge eksternal terpisah. Gunakan event/observer pada batas halaman, atau perubahan minimal yang diisolasi dan dapat dibuktikan tidak mengubah permainan.
3. Result bridge hanya membaca hasil akhir yang memang dihitung oleh game asli, lalu mengirim ringkasan sekali pada akhir sesi. Jangan mengganti sistem skor asli.
4. Multiplayer memakai room/session adapter eksternal. Jangan mengganti mode lokal/solo, AI, pilihan hero, map, atau loop game. Pertahankan mode bawaan yang sudah tersedia.
5. Jangan klaim online multiplayer atau penyimpanan Poin Universe sampai sinkronisasi dan pencatatan hasil benar-benar teruji.
6. Setiap perubahan adapter wajib punya tes kontrak yang membuktikan source asli tetap identik.

## Pengujian
- Tes `scripts/aethelgard-legenda-3d.test.mjs` diubah menjadi tes kesetaraan konten: file publik harus identik byte-for-byte dengan source UploadGame.
- Tes memverifikasi kedua game tetap terpisah di katalog.
- Tes tersebut tetap dimasukkan dalam perintah `test:games`.

## Status
- Batch #201 adalah pemulihan source. Integrasi hasil dan multiplayer belum diklaim selesai.
- PR #213 merged ke `main` melalui commit `54e0c6beb6d16fa6045948037449f9eae8cb3eaa`.
- CI main run #53214184158 sukses: Content Pack tests, 499 tes game/room/regresi (0 gagal), validasi Content Pack, TypeScript, dan production build.
- Code Archive run #53214184395 sukses: artifact `18431925444`, ukuran 1,371,480 bytes, SHA-256 `9b5c0cc0047aaeb80dd6257f37a1da26b00424530da9cb23cb03c8217e2297e6`, kedaluwarsa 2027-04-01.
- Vercel Production deployment `dpl_5KKACV7jD437PG23tmaKLvvLkNME` berstatus READY untuk commit pemulihan; alias `mini-universe.vercel.app` terpasang.
- URL produksi Aethelgard: `https://mini-universe.vercel.app/games/aethelgard-edu-rpg-3d.html`.
- URL produksi Legenda Pecahan: `https://mini-universe.vercel.app/games/legenda-pecahan-3d.html`.
- Pemulihan source sudah tampil di deployment produksi. Integrasi hasil/Poin Universe dan multiplayer platform masih menjadi pekerjaan berikutnya dan tidak boleh dilakukan dengan mengubah source game.

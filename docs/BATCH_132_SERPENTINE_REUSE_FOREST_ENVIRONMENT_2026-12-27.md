# Batch #132 — Reuse lingkungan hutan Dikejar Macan untuk Serpentine 3D

Tanggal: 27 Desember 2026  
Branch: `fix/serpentine-reuse-forest-environment-batch-132`  
Base: `9d9a8bf956b57604d47b463fdf916643b0258bb4`  
Status: menunggu CI; belum dirilis ke Production.

## Alasan dan pendekatan

Masukan pengguna tepat: Serpentine tidak perlu membangun lingkungan taman dari nol. `public/games/dikejar-macan.html` sudah memiliki bahasa visual lingkungan 3D hutan yang lebih matang dan menggunakan Three.js yang sama. Keduanya dapat berbagi gaya aset tanpa menyatukan mekanik game.

## Perubahan

- Mengganti tajuk pohon taman Serpentine dari gumpalan icosahedron menjadi tiga tingkat pohon kerucut low-poly dengan batang pohon, mengadaptasi proporsi dan warna `createTree()` dari Dikejar Macan.
- Menambahkan jamur hutan dengan batang dan tudung, mengikuti `createMushroom()` Dikejar Macan.
- Memperkuat warna tanah, rumput, grid, langit dan kabut; taman memakai hijau hutan yang lebih pekat, bukan bidang putih.
- Menambah jalur tanah melingkar, rumput dekoratif, batu, dan pepohonan di perimeter arena.
- Dunia Salju tetap tema berbeda: pohon pinus bertingkat dengan aksen salju, gunung dan ground biru-es. Tidak menggunakan palet taman.
- Arena grid 21×21, pagar, kamera follow, ular, apel, kuis, skor, collision, input keyboard/joystick, pause dan restart tetap menggunakan sistem Serpentine.

## Batas lingkup

- Tidak menyalin track runner, tiger, player, obstacle spawning, quiz gate, score/boost logic atau kontrol tiga lajur Dikejar Macan.
- Tidak mengubah core game, catalog, backend, result policy, Supabase, Auth atau room.
- Perubahan ini hanya pada presentasi lingkungan 3D Serpentine dan regression tests.

## Regression tests

Memperbarui `scripts/serpentine-3d.test.mjs` untuk mengunci:
- bentuk pohon kerucut low-poly yang mengikuti aset Dikejar Macan;
- jamur dan jalur tanah hutan;
- palet taman dan salju tetap berbeda serta cukup jenuh;
- grid, ular, kuis dan kontrol tetap milik Serpentine, tanpa dependency racing/backend.

## Verifikasi dan batas

- CI masih harus menjalankan suite game, TypeScript dan Production build.
- Belum ada verifikasi screenshot/render browser nyata atau uji perangkat; test source tidak membuktikan kualitas visual runtime.
- Jangan deploy sebelum CI lulus.

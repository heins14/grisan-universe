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

- CI PR dan main telah lulus: Content Pack tests, game core/room protocol/regression tests, Content Pack validation, TypeScript check, dan Production build.
- Belum ada verifikasi screenshot/render browser nyata atau uji perangkat; test source tidak membuktikan kualitas visual runtime.
- Merge dilakukan setelah CI PR lulus; deployment Production masih menunggu bukti deployment untuk commit Batch #132.


## Verifikasi final

- PR #131 merged ke `main`; merge commit: `68735b1f83eb91986368e36ec987905920a6f2cc`.
- CI PR #52083055380 SUCCESS dan CI main #52083412227 SUCCESS.
- Lulus: Content Pack tests, game core/room protocol/regression tests, Content Pack validation, TypeScript check, Production build.
- Code Archive run #52083412404 SUCCESS; artifact `17965646534`, 867.668 byte, SHA-256 `f842604587e3abfe11ffd25923ab9977963c39fca66fdade520a68e24fca245a`, kedaluwarsa 27 Maret 2027.
- Belum ada bukti deployment Production yang memakai merge commit Batch #132 saat laporan ini diperbarui; deployment tetap ditahan sampai status deployment bisa diverifikasi.
- Browser render/WebGL/device visual test belum dilakukan. CI source tests tidak menggantikan pemeriksaan tampilan nyata.


## Production deployment dan smoke check (27 Desember 2026)

- Deployment Production `dpl_9x7DjR8KnJavdYE6TKda2ZfxLU1P` berstatus `READY`, alias utama `mini-universe.vercel.app`, commit runtime `68735b1f83eb91986368e36ec987905920a6f2cc`.
- HTTP smoke check untuk `https://mini-universe.vercel.app/games/serpentine-3d.html` mengembalikan `HTTP/2 200` dan `content-type: text/html`.
- Ini membuktikan deployment dan route HTML dapat diakses, bukan membuktikan WebGL berhasil dirender atau visual sesuai ekspektasi.
- Browser/WebGL screenshot dan pengujian interaksi keyboard/touch belum berhasil dijalankan di desktop pemeriksaan (browser tidak tersedia). Pemeriksaan visual nyata masih terbuka; jangan menyebutnya lulus.
- Archive terbaru saat pemeriksaan: run #52083534780, artifact `17965232463`, SHA-256 `7647131ae5af7b220afa859bdfbdf89282f4e02131a4adf357b0cc74c26c95ba`.


## Browser QA Production — 27 Desember 2026

Browser Chromium berhasil dipasang pada sandbox QA dan digunakan untuk membuka route Production secara langsung.

- Desktop 1440×900 dan viewport mobile 390×844: HTTP 200.
- Three.js canvas terpasang dan memiliki ukuran sesuai viewport pada kedua ukuran.
- WebGL context berhasil dibuat (renderer terdeteksi sebagai WebKit WebGL pada Chromium/SwiftShader).
- Tidak ditemukan JavaScript page error, console error, atau request gagal pada pemuatan awal.
- Tidak ditemukan horizontal overflow pada kedua viewport.
- Interaksi tema Dunia Salju → Taman Ceria berhasil diklik pada desktop dan mobile.
- Tombol MULAI BERMAIN berhasil memulai sesi; tombol jeda mengubah UI menjadi status permainan dijeda dan tombol lanjut tersedia.
- Input keyboard ArrowUp dikirim tanpa memunculkan error JavaScript.
- Pengujian ini menggunakan browser headless dengan SwiftShader; ini bukan pengganti pengujian GPU/perangkat fisik.
- Belum dibuktikan secara penuh: mengarahkan ular sampai apel, siklus kuis dan jawaban benar/salah, pertumbuhan, tabrakan/akhir permainan, restart setelah game over, serta sentuhan joystick pada perangkat nyata. Tidak ada klaim E2E penuh untuk bagian tersebut.

**Kesimpulan:** hambatan browser sebelumnya sudah diatasi. Render WebGL dasar dan alur UI awal telah diverifikasi pada dua viewport. Visual estetika akhir tetap perlu dinilai dari screenshot/perangkat, dan siklus gameplay penuh masih menjadi pekerjaan QA lanjutan. Tidak ada perubahan runtime dalam pembaruan dokumentasi ini.


## Browser gameplay E2E lanjutan — 27 Desember 2026

Pengujian browser diperluas dengan harness QA sementara yang diinjeksikan hanya pada salinan respons HTML selama sesi pengujian. Tidak ada hook QA yang ditambahkan ke file Production.

Hasil pada route Production (Chromium headless + SwiftShader):

- Mulai sesi: state awal berjalan, ular memiliki 3 segmen.
- Apel yang ditempatkan tepat di depan ular memicu overlay kuis.
- Jawaban salah: skor tetap 0, panjang ular tetap 3, sesi kembali berjalan.
- Jawaban benar: skor bertambah 10 dan indeks soal maju; pada tick gerak berikutnya panjang ular bertambah menjadi 4.
- Jeda dan lanjut: status UI berubah sesuai tombol.
- Tabrakan dinding pada batas grid: memicu overlay akhir permainan.
- Tombol MAIN LAGI: mengembalikan skor 0, ular 3 segmen di posisi awal, dan sesi berjalan kembali.
- Rekor lokal tetap mencapai 10 selama sesi uji; tidak ditemukan page error atau console error.
- Uji dilakukan deterministik dengan menempatkan apel/posisi ular melalui harness QA, sehingga membuktikan kontrak alur fungsi dan UI, bukan durasi navigasi manual atau kualitas kontrol fisik.

Batas tersisa:
- Tabrakan dengan tubuh sendiri sudah diuji di unit test core (fungsi resolveSnakeStep) tetapi belum dipaksa melalui browser E2E.
- Joystick sudah diperiksa struktur dan event pointerdown; belum ada uji sentuhan pada perangkat HP fisik.
- Visual akhir belum dinilai oleh pengguna/perangkat fisik; browser headless menggunakan SwiftShader.

**Kesimpulan QA:** alur game utama mulai → apel → kuis salah/benar → pertumbuhan → tabrakan dinding → game over → restart lulus pada browser. Ini menutup celah besar QA Batch #132, tetapi bukan klaim semua kondisi perangkat dan seluruh visual sudah tervalidasi.


### QA tambahan: joystick sentuh dan collision tubuh (27 Desember 2026)
- Chromium mobile emulation 390×844 dengan touch enabled: tap joystick bawah memicu pointerdown dan mengantre arah bawah dengan benar.
- Skenario ular membentuk loop dan bergerak ke segmen tubuh sendiri: game berakhir seperti yang diharapkan.
- Tidak ada page error atau console error.
- Ini tetap emulasi sentuhan browser, bukan perangkat HP fisik.


## Optimasi performa render — 27 Desember 2026 (Batch lanjutan)

Keluhan gameplay patah-patah ditindaklanjuti dengan pengurangan beban render, tanpa mengubah aturan atau alur permainan.

Perubahan pada `public/games/serpentine-3d.html`:
- Pixel ratio dibatasi secara responsif: maksimum 1.1 pada viewport mobile dan 1.25 pada desktop (tetap memakai DPR perangkat jika lebih rendah).
- Antialias MSAA dimatikan untuk mengurangi biaya GPU.
- Realtime shadow map dimatikan; sebelumnya renderer memakai PCFSoftShadowMap 1024×1024 dan banyak objek lingkungan sebagai shadow caster.
- Menggunakan hint `powerPreference: "high-performance"`.
- Three.js, model karakter ular/apel, dekorasi, tema, kamera, input, soal, skor, pertumbuhan, collision, dan alur game tetap dipertahankan.

Validasi:
- 30/30 tes Serpentine lulus, termasuk syntax check inline module dan regression test render budget.
- `npm run test:games`: 340/340 tes lulus.
- GitHub check TypeScript + Production build: SUCCESS.
- Perbandingan browser sandbox Chromium headless + SwiftShader (bukan GPU perangkat pengguna), idle sampling:
  - Desktop baseline sekitar 3.5 FPS, optimized sekitar 5.7 FPS.
  - Mobile baseline sekitar 10.6 FPS, optimized sekitar 20.1 FPS.
  - Nilai sandbox sangat dipengaruhi software rendering dan beban host; angka ini hanya perbandingan A/B pada lingkungan sama, bukan janji FPS perangkat nyata.
- Belum ada pengukuran pada perangkat HP/GPU fisik. Hasil visual dapat tampak sedikit lebih halus tepinya karena MSAA dan bayangan realtime dinonaktifkan.

**Kesimpulan:** optimasi memang mengurangi beban dan memperbaiki hasil A/B pada browser sandbox, paling terlihat pada viewport mobile. Kualitas gerak di perangkat pengguna masih perlu konfirmasi nyata; bila masih tersendat, langkah berikutnya profiling CPU/GPU di perangkat target, bukan mengubah aturan game.


## Verifikasi setelah Production deploy — 27 Desember 2026

- Production deployment READY: `dpl_Codf4PDkKRVNqH5mmDHN1Bfh8BEi`, commit `eda1682252cdb18aca3ada1925106bd4001f5fbe`, alias `mini-universe.vercel.app`.
- Route `/games/serpentine-3d.html`: HTTP 200.
- Browser Chromium pada desktop 1440×900 dan mobile 390×844: WebGL canvas aktif, tanpa JS error, request gagal, atau horizontal overflow.
- Browser E2E ulang pada Production: apel → kuis salah/benar → skor dan pertumbuhan → jeda/lanjut → tabrakan dinding → game over → restart lulus.
- Emulasi sentuhan mobile: joystick mengantre arah dengan benar; self-collision mengakhiri sesi seperti yang diharapkan.
- Tidak ada perubahan alur game, database, atau backend.
- Code Archive terbaru SUCCESS: run `52086860896`, artifact `17967525062`, ukuran 871,772 byte, SHA-256 `e90bb383dc65282ac94f99a7dcd7d5a13ce899cf4a4aae17a18a4c9190e26c8f`, kedaluwarsa 27 Maret 2027.
- Keterbatasan tetap: browser QA memakai Chromium headless/SwiftShader; belum ada pengukuran pada HP/GPU fisik. FPS A/B sandbox tidak mewakili perangkat pengguna.

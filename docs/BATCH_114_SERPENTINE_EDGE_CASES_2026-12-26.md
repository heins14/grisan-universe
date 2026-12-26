# Batch #114 — Serpentine Gameplay Edge-Case Hardening

Tanggal: 26 Desember 2026  
Status: merged ke main melalui PR #113 (commit 73cda4e); main CI #51960604231 SUCCESS; Code Archive #51960604215 SUCCESS; Vercel Production READY. Uji visual browser/WebGL masih pending.

## Alasan batch
Review lanjutan atas implementasi Batch #113 menemukan dua bagian yang sebaiknya dibuat lebih deterministik dan mudah diverifikasi:
1. Pemilihan lokasi apel masih tertanam langsung di fungsi Three.js, sehingga aturan bahwa apel tidak boleh muncul di tubuh ular belum dapat diuji sebagai unit terpisah.
2. Resize viewport mengubah posisi kamera tetapi tidak secara eksplisit mengarahkan ulang kamera ke kepala ular aktif; orientasi dapat terasa meleset setelah perubahan ukuran layar ketika permainan sedang berjalan.

## Perubahan
- Ekstrak `getAvailableAppleCells(snake, size, margin)` ke modul core murni.
- Fungsi spawn memvalidasi ukuran/margin, mengabaikan posisi ular yang malformed, dan hanya mengembalikan petak kosong di dalam margin arena.
- `placeApple()` sekarang menggunakan helper core; jika tidak ada petak tersedia, kondisi menang tetap memakai alur lama.
- Tambahkan pengujian untuk tidak-overlap dengan ular, batas petak, papan penuh, parameter tidak valid, dan input snake malformed.
- Resize sekarang memusatkan posisi dan arah pandang kamera pada kepala ular aktif; jarak kamera tetap responsif untuk viewport portrait dan desktop.
- Hapus petunjuk lama yang menyebut lintasan es pada HUD default, karena tema awal kini taman.

## Batas perubahan
- Tidak mengubah bank soal, jumlah pilihan, aturan skor, pertumbuhan, collision, kecepatan, pause/restart, keyboard/joystick, penyimpanan rekor lokal, atau kebijakan local-only.
- Tidak mengubah game lain, katalog, room allowlist, Supabase, database, Auth/RLS, maupun dependency.
- Dirilis bersama PR #113 ke Production; tidak membuat Preview deployment.

## Pengujian kode
Tes tambahan:
- Kandidat apel tidak beririsan dengan koordinat ular.
- Kandidat apel selalu berada di dalam batas margin arena.
- Kondisi papan penuh menghasilkan daftar kosong.
- Dimensi/margin invalid dan input malformed ditangani aman.
- Kamera melakukan recenter dan lookAt setelah resize.
- Syntax check inline ES module tetap menjadi bagian regression test.

Gerbang CI yang wajib diulang setelah commit Batch #114:
1. `npm run test:games`
2. Content Pack tests dan validation.
3. TypeScript check.
4. Production build.

## Hasil CI Batch #114
- Run #51954987809 SUCCESS pada HEAD kode Batch #114.
- Game/regression tests: 289/289 lulus.
- Content Pack tests: 4/4 lulus; Content Pack validation lulus.
- TypeScript check dan Production build lulus.
- Tes baru mencakup helper spawn apel, kondisi papan penuh/input invalid, kamera resize, dan syntax inline ES module.

## Arsip kode
- Kode dan tes sudah berada di main melalui PR #113.
- Workflow Code Archive main #51960604215 SUCCESS untuk commit gabungan 73cda4e; deployment Production Vercel READY.

## Verifikasi visual yang masih pending
- Resize dari desktop ke portrait saat ular sudah bergerak.
- Periksa kepala ular tetap menjadi titik fokus dan papan tidak keluar dari framing.
- Periksa apel tidak pernah muncul di atas ular selama banyak restart.
- Periksa kondisi akhir saat ruang spawn habis.
- Console browser dan performa GPU pada dua tema.

## Catatan rilis
Batch #114 dirilis dalam satu batch gabungan #113–#117 agar perubahan tetap dekat dengan main dan tidak menumpuk PR/deployment. CI utama sesudah merge lulus; uji visual browser/WebGL tetap pending dan tidak diklaim lulus.


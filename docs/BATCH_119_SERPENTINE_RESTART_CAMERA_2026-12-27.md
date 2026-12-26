# Batch #119 — Serpentine Restart Camera Focus

Tanggal: 27 Desember 2026  
Status: PR #115 merged ke `main` pada commit `d44fb48`; PR CI #52020048372 SUCCESS (297/297 game/regression tests, 4/4 Content Pack tests, validation, TypeScript, Production build). Rilis Production dikoordinasikan bersama batch #120.

## Temuan audit
Setelah permainan berakhir jauh dari titik tengah, tombol Main Lagi membangun ulang ular pada posisi awal tetapi kamera tetap pada posisi lama. Karena kamera hanya mengikuti kepala secara bertahap pada tick gerak berikutnya, ular dapat tidak terlihat atau berada di luar komposisi awal untuk sementara.

## Perbaikan
- Ekstrak pemusatan kamera ke helper `focusCamera()`.
- `resize()` menggunakan helper yang sama agar aturan posisi kamera konsisten.
- `startGame()` memanggil helper setelah ular awal dibuat dan digambar, sebelum permainan dilanjutkan.
- Tidak mengubah kecepatan, aturan gerak, collision, kuis, skor, tema, atau sistem penyimpanan.

## Pengujian
- Regression test memastikan helper memposisikan kamera berdasarkan kepala ular aktif.
- Regression test memastikan `startGame()` memanggil pemusatan kamera setelah membuat ular baru dan sebelum menempatkan apel.
- Regression test memastikan resize memakai helper yang sama.
- Suite penuh game/regression, Content Pack, TypeScript, dan Production build akan dijalankan melalui CI.
- Uji visual WebGL desktop/HP tetap dicatat terpisah dan tidak diklaim lulus dari tes kode.

## Batas perubahan
- Hanya halaman Serpentine, regression test, README, PROJECT_MASTER, dan laporan batch.
- Tidak mengubah Supabase, database, Auth/RLS, dependency, katalog, allowlist, atau game lain.
- Tidak membuat Preview deployment. Production hanya setelah CI lulus dan merge.

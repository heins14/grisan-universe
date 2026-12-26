# Batch #115 — Serpentine Camera Follow Consistency

Tanggal: 26 Desember 2026  
Status: implementasi pada branch Batch #113; menunggu CI ulang; belum merge dan belum deploy.

## Temuan audit
Review terhadap fungsi `resize()` dan `step()` menemukan perbedaan target kamera:
- Saat inisialisasi/resize, kamera ditempatkan di belakang kepala ular dengan offset tambahan 9 unit.
- Saat gerakan pertama, fungsi `step()` menginterpolasi kamera ke target tanpa offset 9 unit.
Akibatnya kamera berpotensi bergeser mendadak mendekati ular setelah gerakan pertama, lalu terasa tidak konsisten dengan framing awal.

## Perbaikan
- Samakan target follow kamera pada setiap langkah gerak dengan offset belakang yang sama seperti saat resize.
- Arah pandang tetap mengikuti kepala ular.
- Tidak mengubah kecepatan ular, arah gerak, collision, spawn apel, kuis, skor, pertumbuhan, pause/restart, atau kontrol.
- Tambahkan regression test untuk menyamakan offset awal/resize dan target follow setelah bergerak.

## Pengujian
- Regression test baru memeriksa konsistensi offset kamera.
- Syntax check inline ES module tetap dijalankan oleh suite Serpentine.
- CI wajib lulus ulang untuk commit Batch #115: game tests, Content Pack tests/validation, TypeScript, dan Production build.
- Hasil CI Batch #114 (289/289) tidak dianggap sebagai hasil untuk commit Batch #115.

## Batas rilis
- Tetap pada Draft PR #113; belum merge dan belum deploy.
- Tidak mengubah game lain, Supabase, database, Auth/RLS, dependency, katalog, maupun allowlist.
- Uji visual WebGL desktop/HP masih pending.
- Kode dan tes tersimpan pada commit branch; arsip main akan dihasilkan oleh workflow Code Archive setelah merge ke main.


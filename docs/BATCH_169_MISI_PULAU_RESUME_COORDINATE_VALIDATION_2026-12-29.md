# Batch #169 — Validasi Posisi Checkpoint Saat Resume Misi Pulau

Tanggal: 2026-12-29

## Temuan audit
Pemeriksaan resume lokal Misi Pulau sudah memvalidasi ID soal, jawaban, pilihan TKA, dan posisi pemain. Namun koordinat checkpoint dari snapshot `localStorage` hanya diperiksa sebagai angka finite. Snapshot yang rusak atau diedit dapat memindahkan marker soal dari posisi pulau yang deterministik; pemain lalu bisa kesulitan menemukan checkpoint yang sebenarnya.

## Perbaikan
- Saat memulihkan run lokal, koordinat setiap soal kini harus sama persis dengan koordinat layout yang dibangkitkan ulang dari `matchId`.
- Teks soal kosong ditolak.
- Paket soal TKA tetap dipertahankan; posisi marker TKA tetap mengikuti layout pulau yang sama.
- Jika snapshot tidak cocok, resume lokal ditolak dan alur fallback checkpoint yang sudah ada tetap digunakan.

## Alur yang dipertahankan
Masuk akun → pulihkan checkpoint → pulihkan cadangan lokal bila valid → jelajah pulau → jawab 20 checkpoint dan aktivitas → portal keluar → simpan hasil. Tidak ada perubahan aturan soal, aktivitas, skor, layout, multiplayer, API, database, atau frekuensi penyimpanan.

## Pengujian kode
- Regression test memastikan validator resume mengikat posisi soal ke layout deterministik dan menolak teks soal kosong.
- CI lengkap menunggu sebelum merge: Misi Pulau core/free-roam/lifecycle, room protocol/security, Content Pack, TypeScript, dan Production build.
- Uji browser/WebGL dan HP belum dilakukan dan tidak diklaim.

## Arsip
Catatan ini ikut masuk PR bersama source dan regression test. Setelah CI dan merge, changelog serta known issues disinkronkan dan Code Archive diverifikasi.

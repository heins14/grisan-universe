# Batch #224 — Papan Peringkat dan ledger musim

Tanggal: 2 Januari 2027
Acuan: Batch #221 (formula reward), Batch #223 (result pipeline dan pemulihan antrean).

## Temuan

Penjelasan di halaman Papan Peringkat masih memakai pembagian lama game kuis/non-kuis dan menyatakan game non-kuis hanya mendapat poin partisipasi. Ini tidak sesuai dengan formula terpadu Batch #221 yang berlaku untuk 13 game native.

## Pemeriksaan akhir leaderboard

- Edge Function membaca season berstatus aktif dan membatasi agregasi ledger ke `season_id` tersebut.
- Mode Total Poin menjumlahkan `points_delta` dari `player_point_events` per pemain.
- Ranking disusun dari total poin, sementara `myRank` dihitung dari daftar penuh sebelum tampilan dipotong ke 100 entri.
- Mode balapan memakai hasil terbaik per pemain pada season aktif dan kriteria urutan yang berbeda dari Total Poin.
- Lingkup kelas membatasi pemain berdasarkan kelas akun; lingkup global mencakup seluruh pemain.
- Kolom sekolah tidak ditampilkan, sesuai keputusan produk sebelumnya.
- Grisan Circuit dan Misi Pulau tetap memakai formula khusus dan tidak disamakan dengan 13 game native.

## Perbaikan

- Mengganti penjelasan lama dengan formula 13 game native yang berlaku: partisipasi, jawaban benar/pasangan, objective, rekor waktu, dan konversi skor native.
- Menegaskan Circuit dan Misi Pulau memakai formula khusus.
- Menambah regression test untuk mencegah teks kuis/non-kuis lama kembali dan memeriksa agregasi ledger berdasarkan season aktif.

## Pengujian dan status

- PR #239 merged ke main pada commit `50da132dd49fa69f0aa149a435a34168c8c08c41`.
- CI run `53274776152` sukses: Content Pack tests, regression suite, validasi Content Packs, TypeScript, dan production build. Regression suite lulus setelah tes kompatibilitas bonus podium dipertahankan.
- Code Archive run `53274776103` sukses. Artifact `18456910282`, ukuran 1.448.355 byte, SHA-256 `d74f6a638eb40087d6984272f90d77ac9165032f04cb0c72653f932217d5d344`.
- Vercel production deployment `dpl_78TUDPdJZZk9bHfhsuEa8x66oojJ` berstatus READY; alias `mini-universe.vercel.app` aktif.
- Belum melakukan uji akun pemain langsung untuk memverifikasi tampilan ranking dengan data produksi.
- Catatan Batch #223 tetap menjadi acuan untuk alur sesi sampai ledger; batch ini melengkapi pemeriksaan tahap akhir ledger ke leaderboard.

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

- Regression test baru menunggu CI.
- Belum melakukan uji akun pemain langsung untuk memverifikasi tampilan ranking dengan data produksi.
- Catatan Batch #223 tetap menjadi acuan untuk alur sesi sampai ledger; batch ini melengkapi pemeriksaan tahap akhir ledger ke leaderboard.

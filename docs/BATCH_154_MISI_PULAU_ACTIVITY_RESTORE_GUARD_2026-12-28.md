# Batch #154 — Misi Pulau: guard pemulihan aktivitas dari checkpoint akun

Tanggal: 2026-12-28

## Temuan audit dan akar masalah

Audit lintas alur pemulihan Batch #151 menemukan bahwa helper pemulihan checkpoint akun mengisi `completedActivityStages` berdasarkan jumlah soal yang sudah dijawab. Hitungan soal hanya menunjukkan checkpoint soal yang selesai; data itu tidak membuktikan pemain sudah menyelesaikan aktivitas pulau (pecahan bintang atau gerbang). Jika snapshot aktivitas browser tidak tersedia atau tidak lolos validasi, status hasil inferensi tersebut dapat membuat aktivitas terlewati setelah pemulihan.

## Perbaikan

- Pemulihan checkpoint akun sekarang memulai `completedActivityStages` sebagai array kosong.
- Status aktivitas hanya dipulihkan dari snapshot aktivitas yang cocok dengan run, pemain, dan waktu mulai serta lolos validasi `restoreMissionActivitySnapshot`.
- Jika snapshot aktivitas tidak tersedia/tidak valid, aktivitas yang belum dapat dibuktikan harus dimainkan kembali. Ini lebih aman dan tetap mempertahankan alur petualangan.
- Tidak mengubah jumlah soal, urutan checkpoint, mekanik aktivitas, portal akhir, penilaian, atau jalur simpan Supabase.

## Pengujian

- Menambah regresi source-level yang memastikan pemulihan checkpoint akun tidak menyimpulkan aktivitas selesai dari jumlah soal.
- Suite `misi-pulau-free-roam`, lifecycle, Content Pack, validasi konten, TypeScript, dan production build wajib lulus pada CI PR dan pascamerge.
- Browser reload/offline-online dan perangkat fisik tetap dicatat terpisah; tidak diklaim telah dilakukan.

## Status

Perubahan dibuat di branch `fix/misi-pulau-activity-restore-guard-batch-154`. PR/CI/merge/archive/deployment akan dicatat setelah hasilnya tersedia.

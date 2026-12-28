# Batch #154 — Misi Pulau: guard pemulihan aktivitas dari checkpoint akun

Tanggal: 2026-12-28

## Temuan audit dan akar masalah

Audit lintas alur pemulihan Batch #151 menemukan bahwa helper pemulihan checkpoint akun mengisi `completedActivityStages` berdasarkan jumlah soal yang sudah dijawab. Hitungan soal hanya menunjukkan checkpoint soal yang selesai; data itu tidak membuktikan pemain sudah menyelesaikan aktivitas pulau (pecahan bintang atau gerbang). Jika snapshot aktivitas browser tidak tersedia atau tidak lolos validasi, status hasil inferensi tersebut dapat membuat aktivitas terlewati setelah pemulihan.

## Perbaikan

- Pemulihan checkpoint akun sekarang memulai `completedActivityStages` sebagai array kosong.
- Status aktivitas hanya dipulihkan dari snapshot aktivitas yang cocok dengan run, pemain, dan waktu mulai serta lolos validasi `restoreMissionActivitySnapshot`.
- Jika snapshot aktivitas tidak tersedia/tidak valid, aktivitas yang belum dapat dibuktikan harus dimainkan kembali.
- Tidak mengubah jumlah soal, urutan checkpoint, mekanik aktivitas, portal akhir, penilaian, atau jalur simpan Supabase.

## Pengujian

- Menambah regresi source-level yang memastikan pemulihan checkpoint akun tidak menyimpulkan aktivitas selesai dari jumlah soal.
- PR CI #1284 (run ID `52294398553`): **success**. Semua langkah lulus: Content Pack tests, game core/room protocol/regression tests, validasi Content Packs, TypeScript, dan production build.
- Browser reload/offline-online dan perangkat fisik tetap dicatat terpisah; tidak diklaim telah dilakukan.

## Hasil merge, arsip, dan deployment

- PR #153: https://github.com/heins14/grisan-universe/pull/153
- Squash merge ke `main`: `ee01e661872136c8162d4d01b280b69c00a6e025`.
- Post-merge CI: belum ditemukan run yang terhubung ke merge commit saat dokumentasi ini diperbarui; jangan disamakan dengan PR CI.
- Code Archive artifact khusus commit merge: belum tersedia pada run #1284 (tidak ada artifact pada run PR). Arsip kode penuh perlu dicatat dari workflow Code Archive saat artefaknya tersedia.
- Production deployment: belum diverifikasi untuk commit merge ini. Tidak mengklaim sudah tayang.
- Browser reload/offline-online dan perangkat fisik: belum diuji.

## Status

Perbaikan telah merged ke `main`. CI PR lulus, tetapi verifikasi pascamerge, arsip kode penuh dari workflow, deployment Production, dan uji perangkat nyata tetap dipisahkan sebagai pekerjaan yang belum terkonfirmasi.

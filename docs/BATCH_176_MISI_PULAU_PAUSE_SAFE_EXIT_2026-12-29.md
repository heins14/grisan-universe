# Batch #176 — Misi Pulau: pause-safe exit and full journey regression

Tanggal: 29 Desember 2026

## Temuan
Pemeriksaan portal akhir pada loop dunia sebelumnya tidak memeriksa `disabledRef`. Ketika permainan dijeda atau panel soal menonaktifkan gerakan, karakter yang sudah berada di dekat portal masih dapat memicu callback penyelesaian pada frame berikutnya.

## Perbaikan
- Gate penyelesaian portal sekarang memerlukan `!disabledRef.current`, konsisten dengan gate gerak, checkpoint, dan aktivitas.
- Tidak mengubah aturan kemenangan: seluruh 20 soal dan 3 aktivitas harus selesai, lalu pemain mendekati portal.
- Tidak mengubah penyimpanan checkpoint, hasil, Supabase, Realtime, multiplayer, atau frekuensi sinkronisasi.

## Pengujian
- Tambah tes alur solo penuh: 20 soal dijawab benar, ketiga aktivitas diselesaikan sesuai urutan, lalu hasil akhir dihitung.
- Tambah tes regresi bahwa portal hanya dapat menyelesaikan misi saat gameplay aktif; pause dan panel soal tetap memblokir gerak dan penyelesaian.
- Tetap jalankan seluruh suite Misi Pulau dan seluruh CI project: game/core/regression tests, Content Pack tests, validation, TypeScript, dan Production build.

## Batas verifikasi
CI dan tes otomatis memeriksa alur state dan kode. Pengujian visual WebGL serta sentuhan di HP fisik tetap QA terpisah.

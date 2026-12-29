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
- CI PR #1352 dan Main CI #1353 SUCCESS: Content Pack tests, game/core/room/regression suite, Content Pack validation, TypeScript check, dan Production build lulus.

## Batas verifikasi
CI dan tes otomatis memeriksa alur state dan kode. Pengujian visual WebGL serta sentuhan di HP fisik tetap QA terpisah.


## Hasil terverifikasi
- PR [#175](https://github.com/heins14/grisan-universe/pull/175) merged squash ke `main`; merge commit `b405f460eb3cdf0359537f3e4795d79279b4887d`.
- PR CI [#1352](https://github.com/heins14/grisan-universe/actions/runs/52450911502) SUCCESS; Main CI [#1353](https://github.com/heins14/grisan-universe/actions/runs/52451033831) SUCCESS.
- Code Archive [#1935](https://github.com/heins14/grisan-universe/actions/runs/52451033810) SUCCESS; artifact `18114962467`, ukuran 1.034.646 byte, SHA-256 `e65fac4d0a632e4c99b02f202c4690a805d740aca550d7e02b57c23386fdbff0`, kedaluwarsa 29 Maret 2027.
- Production deployment Vercel `dpl_34yfgWY5RHMutobnMjgFQCuTFGS7` READY dari commit yang sama; alias `https://mini-universe.vercel.app`.
- Tidak ada perubahan database, Supabase, Realtime, TKA, atau data pemain.
- QA WebGL visual dan joystick pada HP nyata tetap belum dilakukan; hasil CI tidak diklaim sebagai pengujian perangkat nyata.

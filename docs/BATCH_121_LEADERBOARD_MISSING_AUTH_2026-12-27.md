# Batch #121 — Perbaikan Status HTTP Leaderboard Tanpa Sesi (27 Desember 2026)

## Temuan terkonfirmasi

Audit log Production menemukan 43 request POST ke `/functions/v1/leaderboard` yang berakhir HTTP 500 dalam 24 jam audit. Seluruh 43 request tidak membawa identitas pengguna/JWT. Sebaliknya, 16 request POST terautentikasi pada rentang yang sama berhasil HTTP 200. Pemeriksaan ini memperjelas temuan awal Batch #120: error bukan berasal dari query leaderboard global/overall.

Akar masalah ada pada pemeriksaan awal Edge Function: kondisi konfigurasi menggabungkan variabel server dan `Authorization` dalam satu cabang HTTP 500. Akibatnya, request tanpa header login salah diklasifikasikan sebagai kegagalan konfigurasi server.

## Perbaikan

- Memisahkan validasi konfigurasi server dari validasi sesi.
- Konfigurasi server yang benar-benar hilang tetap menghasilkan HTTP 500.
- Header `Authorization` yang tidak ada sekarang menghasilkan HTTP 401 dengan pesan sesi/login yang sesuai.
- Token yang ada tetapi tidak valid tetap ditangani oleh pemeriksaan `auth.getUser()` dan menghasilkan HTTP 401.
- Tidak mengubah query, aturan ranking, cakupan global/kelas/sekolah, data, tabel, RLS, atau alur permainan.

## Pengujian kode

- Regression test memastikan header Authorization yang hilang menghasilkan 401, bukan 500.
- Regression test memastikan konfigurasi server yang hilang tetap 500.
- Regression test memastikan konfigurasi lengkap dan header tersedia lolos preflight.
- CI akan menjalankan seluruh game/regression tests, Content Pack tests/validation, TypeScript, Production build, serta Supabase Functions checks.
- Setelah rilis, log Production perlu diperiksa ulang: request tanpa sesi harus berakhir 401; request dengan sesi valid harus tetap 200.

## Batas verifikasi

Perbaikan ini tidak mengubah hasil ranking untuk pengguna yang sudah login. Pengujian visual/browser dan dua akun/perangkat tetap pending dan tidak diklaim lulus oleh tes kode. Tidak ada Preview deployment yang direncanakan; Production mengikuti gerbang CI dan verifikasi rilis.

## Status

Dibuat pada branch `fix/leaderboard-missing-auth-batch-121`. Status CI, PR, Production, dan Code Archive akan dilengkapi setelah gerbang batch selesai.

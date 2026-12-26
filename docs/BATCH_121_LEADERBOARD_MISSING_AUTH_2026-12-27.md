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

- Verifikasi pascadeploy dari log Production: dua request POST tanpa sesi setelah v15 aktif menghasilkan HTTP 401 (bukan 500).

## Batas verifikasi

Perbaikan ini tidak mengubah hasil ranking untuk pengguna yang sudah login. Pengujian visual/browser dan dua akun/perangkat tetap pending dan tidak diklaim lulus oleh tes kode. Tidak ada Preview deployment yang direncanakan; Production mengikuti gerbang CI dan verifikasi rilis.

## Status

Dibuat pada branch `fix/leaderboard-missing-auth-batch-121`; PR [#117](https://github.com/heins14/grisan-universe/pull/117) merged ke `main` pada commit `ca873b1e193c28a2c036882f7fa31efac4a55f40`.

- PR CI: Mini Universe CI #52022258114 SUCCESS; Supabase Functions CI #52022258059 SUCCESS setelah perbaikan type narrowing yang ditemukan pada pemeriksaan pertama.
- Main CI: [#52022371597](https://github.com/heins14/grisan-universe/actions/runs/52022371597) SUCCESS; [Supabase Functions CI #52022371522](https://github.com/heins14/grisan-universe/actions/runs/52022371522) SUCCESS.
- Supabase Production Edge Function `leaderboard` aktif v15, `verify_jwt=true`; source terpasang diverifikasi memuat pemisahan status 401/500.
- Vercel Production deployment `dpl_3FsUUu8wqysxScvdGXieCHCaqN1u` READY pada commit yang sama; alias `https://mini-universe.vercel.app` terpasang. Smoke check HTTP halaman utama dan `/leaderboard` keduanya 200. Tidak ada Preview deployment untuk commit ini.
- Code Archive merge commit [#52022371500](https://github.com/heins14/grisan-universe/actions/runs/52022371500) SUCCESS; artifact `17941082311`, ukuran 827.041 byte, SHA-256 `d5c42f8ac71198c27ccc788fbdc0996a297b9ab5eefd59fdd0699e7366531b5c`, retensi sampai 26 Maret 2027. Pembaruan dokumentasi ini juga memicu Code Archive baru pada commit main berikutnya.

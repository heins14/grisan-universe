# Batch #171 — Serpentine 3D: Fallback CDN Three.js

Tanggal: 29 Desember 2026
Status: PR #170 merged ke main; merge commit `48687c25f91f1cd5238e9e64393c0a6371c78b67`.

## Temuan
Pembuatan material Three.js dilakukan pada top-level module. Saat CDN Three.js tidak tersedia, akses ke `THREE.MeshStandardMaterial` melempar ReferenceError sebelum blok `try/catch` inisialisasi renderer, sehingga pesan fallback tidak sempat tampil.

## Perbaikan
- Pembuatan material dipindahkan ke dalam `init3D()`.
- `init3D()` sudah dipanggil di dalam try/catch yang menampilkan pesan dukungan WebGL/CDN dan menonaktifkan tombol mulai.
- Tidak mengubah aturan game, alur Hub, skor lokal, kontrol, arena, tema, API, database, atau Supabase.

## Pengujian
- Regression test memastikan tidak ada pembuatan material Three.js di top-level dan material dibuat di dalam `init3D()`.
- CI PR [#1336](https://github.com/heins14/grisan-universe/actions/runs/52420890141) SUCCESS: Content Pack tests, game core/room protocol/regression tests, validator, TypeScript, dan Production build.
- Uji browser dengan CDN diblokir, WebGL nyata, dan HP belum dilakukan.
- Main CI [#1337](https://github.com/heins14/grisan-universe/actions/runs/52421004715) SUCCESS: seluruh suite, validator, TypeScript, dan Production build lulus.
- Code Archive #1896: artifact `18102097432`, 983.289 byte, SHA-256 `e07193402c3ef194750cc55258f455fa7a7db1e8142259cd5039d9b2f9875e06`.
- Code Archive #1899 untuk dokumentasi terbaru: artifact `18103340304`, 983.817 byte, SHA-256 `9e25db589e0dd0d19477749c15273d93b959c60fa841d3c62c33d413031b8ab2`.
- Vercel tidak menunjukkan deployment untuk merge commit ini. Uji browser dengan CDN diblokir dan uji perangkat nyata belum dilakukan.

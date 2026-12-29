# Batch #173 — Serpentine: Tes transisi pemulihan WebGL

Tanggal: 29 Desember 2026  
PR: [#172](https://github.com/heins14/grisan-universe/pull/172)  
Merge commit: `21850f54ccf2d57bfa5ef6efeea713b90ab84a35`

## Tujuan
Batch #172 sudah menambahkan event handler pemulihan WebGL. Audit kualitas lanjutan menemukan tes awal baru memeriksa wiring, belum menjalankan keputusan transisi state secara langsung.

## Perbaikan
- Menambahkan helper murni `captureWebGLRecoveryState` dan `restoreWebGLRecoveryState` ke `public/games/serpentine-3d-core.mjs`.
- Runtime menggunakan helper yang sama; tidak ada duplikasi aturan status.
- Tes langsung mencakup kondisi aktif, dijeda, kuis terbuka, layar mulai, dan ronde selesai.
- Tidak mengubah gameplay, skor, kontrol, Hub, backend, atau Supabase.

## Pengujian
- CI PR [#1342](https://github.com/heins14/grisan-universe/actions/runs/52421991377) SUCCESS: Content Pack, game core/room protocol/regression, validator, TypeScript, dan Production build.
- Main CI #1343 sedang berjalan.
- Code Archive #1913 artifact `18103206397`, 985.971 byte, SHA-256 `1ad0f475318a6c59736ad8ebc4f90cb73446b4e79ac738666be898c30e96f172`.
- Uji browser/WebGL nyata dan perangkat HP belum dilakukan.

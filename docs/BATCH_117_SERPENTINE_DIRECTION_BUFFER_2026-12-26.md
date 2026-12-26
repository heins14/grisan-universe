# Batch #117 — Serpentine Direction Input Buffer

Tanggal: 26 Desember 2026  
Status: merged ke main melalui PR #113 (commit 73cda4e); main CI #51960604231 SUCCESS; Code Archive #51960604215 SUCCESS; Vercel Production READY. Uji visual browser/WebGL masih pending.

## Temuan audit
Input arah sebelumnya membandingkan arah baru hanya dengan arah gerak aktif. Dalam satu interval gerak, pemain dapat mengirim dua perubahan arah sebelum ular bergerak. Contoh: ular bergerak ke kanan, input atas lalu kiri tiba sebelum tick berikutnya. Input kedua dapat membuat ular berbelok langsung ke kiri dan menabrak tubuhnya sendiri, meskipun pemain bermaksud membuat satu belokan.

## Perubahan
- Tambahkan helper murni getNextQueuedDirection(current, queued, next) di core.
- Maksimal satu perubahan arah disimpan untuk setiap tick gerakan.
- Input berlawanan arah langsung ditolak.
- Input diagonal, nol, atau malformed diabaikan tanpa merusak antrean.
- Integrasikan helper yang sama ke jalur keyboard dan joystick melalui requestDirection.
- Tidak mengubah kecepatan, collision resolver, kuis, skor, tema, spawn apel, kamera, maupun penyimpanan skor lokal.

## Pengujian
- Regression tests untuk satu belokan valid, dua input cepat, reversal, arah tegak lurus lanjutan, serta input malformed.
- Suite scripts/serpentine-3d.test.mjs tetap memeriksa wiring keyboard/joystick dan syntax inline ES module.
- CI #51960167932 SUCCESS: 295/295 game/regression tests (0 gagal), 4/4 Content Pack tests, Content Pack validation, TypeScript check, dan Production build lulus.
- Browser/WebGL desktop dan HP tetap menunggu pengujian visual nyata dan tidak diklaim lulus.

## Batas rilis
- Hanya file core, halaman Serpentine, tes, dan dokumentasi pada branch feature.
- Tidak ada perubahan game lain, Supabase, Auth/RLS, database, dependency, katalog, atau allowlist.
- Tidak ada Preview deployment. Batch ini dirilis bersama PR #113 ke Production.
- Code Archive resmi main untuk commit gabungan 73cda4e berhasil pada run #51960604215.

# Batch #116 — Serpentine Movement & Collision Resolution

Tanggal: 26 Desember 2026  
Status: merged ke main melalui PR #113 (commit 73cda4e); main CI #51960604231 SUCCESS; Code Archive #51960604215 SUCCESS; Vercel Production READY. Uji visual browser/WebGL masih pending.

## Alasan batch
Gerakan ular sebelumnya menggabungkan perhitungan posisi berikutnya, pemeriksaan batas arena, pemeriksaan tabrakan diri, dan pembaruan tubuh langsung di fungsi Three.js. Unit test telah menguji helper secara terpisah, tetapi belum ada satu fungsi core yang menguji keputusan gerakan sebagai satu transisi utuh.

## Perubahan
- Tambahkan `resolveSnakeStep(snake, direction, grow, size)` sebagai fungsi core murni.
- Hasil transisi eksplisit: `moved`, `wall`, `self`, atau `invalid`.
- Validasi arah harus berupa satu langkah kardinal (atas/bawah/kiri/kanan), bukan diagonal, nol, atau input malformed.
- Fungsi game menggunakan hasil resolver yang sama untuk menentukan tabrakan atau memperbarui posisi.
- Pertahankan aturan klasik: ular boleh memasuki petak ekor yang sedang ditinggalkan jika tidak tumbuh; saat tumbuh, petak ekor tetap dianggap terisi.
- Tambahkan regression tests untuk gerak normal, dinding, tabrakan tubuh, ekor yang bergerak, kondisi tumbuh, arah invalid, dan state kosong.

## Batas perubahan
- Tidak mengubah kontrol keyboard/joystick, kecepatan, soal, skor, pertumbuhan setelah jawaban benar, spawn apel, tema, kamera, pause/restart, atau local-only.
- Tidak mengubah game lain, Supabase, database, Auth/RLS, dependency, katalog, maupun allowlist.
- Tidak ada deploy Production/Preview.

## Pengujian dan hasil CI
- Batch ini menambah 3 test case terintegrasi pada suite Serpentine.
- CI pertama #51956033770 menemukan dua masalah pada test: satu assertion lama masih memeriksa wiring sebelum refactor, dan satu fixture arah aman ternyata menunjuk ke segmen tubuh. Keduanya diperbaiki; ini bukan kegagalan runtime game.
- CI ulang #51956152332 SUCCESS: 293/293 game/regression tests, 4/4 Content Pack tests, Content Pack validation, TypeScript check, dan Production build lulus.
- Syntax check inline module tetap menjadi bagian suite.

## Arsip dan rilis
- Perubahan menjadi bagian dari main melalui PR #113.
- README, PROJECT_MASTER, dan laporan batch diselaraskan dengan status rilis.
- Code Archive main #51960604215 SUCCESS; Vercel Production deployment READY. Tidak ada Preview deployment.
- Verifikasi visual browser/WebGL desktop dan HP tetap pending dan tidak diklaim lulus.


# Batch #174 — Kotak Ilmu Racing: bot event and 3D lifecycle

Tanggal: 29 Desember 2026  
Status: merged ke main dan seluruh CI otomatis lulus.

## Temuan audit
1. Event bot "Jam Waktu" memilih salah satu bot, tetapi timer perlambatan justru dipasang pada pemain. Efek dan pesan UI tidak konsisten.
2. Saat balapan diulang, mesh racer lama dilepas dari scene tanpa melepas geometry/material GPU.
3. Saat karakter preview diganti, model sebelumnya juga dilepas tanpa disposal resource.

## Perubahan
- Timer Jam Waktu sekarang dipasang pada bot yang dipilih; kecepatannya turun sementara melalui mekanisme slow timer yang sudah ada.
- Timer bot dibatasi minimum nol agar tidak terus menjadi nilai negatif.
- Menambahkan `disposeObject3D` yang mengumpulkan geometry dan material unik sebelum disposal.
- Resource racer lama dibersihkan ketika replay/restart dimulai.
- Resource model preview dibersihkan setiap kali pilihan karakter berubah.
- Tidak mengubah desain lintasan, jumlah putaran, soal, kontrol, skor, leaderboard lokal, atau alur game.
- Tidak mengganti atau mengubah Grisan Circuit/Getasan Circuit, integrasi Hub, Supabase, dan data pemain.

## Regression coverage
File: `scripts/kotak-ilmu-racing-3d.test.mjs`
- Parse syntax untuk inline runtime HTML.
- Jam Waktu mengenai bot yang dipilih, bukan pemain.
- Timer bot memengaruhi kecepatan bot dan tidak negatif.
- Disposal resource pada replay dan restart.
- Disposal model preview ketika karakter diganti.
- Geometry/material yang direferensikan berulang hanya dikumpulkan sekali.

Tes otomatis dan hasil CI akan dicatat setelah workflow PR selesai. Pemeriksaan browser/WebGL dan HP tetap menjadi verifikasi terpisah; tidak dianggap lulus oleh tes source.


## Hasil CI dan arsip
- PR [#173](https://github.com/heins14/grisan-universe/pull/173) merged squash; merge commit `6558f08a115925b9544014fd31fba8c2543cbc72`.
- PR CI [#1346](https://github.com/heins14/grisan-universe/actions/runs/52445419792) SUCCESS; Main CI [#1347](https://github.com/heins14/grisan-universe/actions/runs/52445537887) SUCCESS.
- Seluruh tahap lulus: Content Pack tests, suite game/protocol/regression termasuk enam tes baru, validasi Content Pack, TypeScript check, dan Production build.
- Code Archive [run #52445537985](https://github.com/heins14/grisan-universe/actions/runs/52445537985) SUCCESS; artifact `18111799564`, ukuran 1.029.996 byte, SHA-256 `e72ef59acc119d3d166336f81bff11c2d12c9a05c69d48ed81fe5cdd456d5fba`, retensi sampai 29 Maret 2027. Arsip bersumber dari merge commit yang sama.
- Tidak ada deployment Production karena perubahan berada pada file HTML mandiri di root repo dan tidak mengubah aplikasi aktif/Hub.
- Verifikasi visual WebGL desktop/HP dan replay berulang pada browser nyata masih pending; tidak diklaim lulus dari CI.

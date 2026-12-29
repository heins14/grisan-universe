# Batch #174 — Kotak Ilmu Racing: bot event and 3D lifecycle

Tanggal: 29 Desember 2026  
Status: implementasi dan regression tests disiapkan; CI PR menunggu hasil.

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

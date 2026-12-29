# Batch #167 — Tantangan Ingatan 3D: Pemulihan WebGL

Tanggal: 2026-12-29

## Temuan
Audit lifecycle menemukan celah ketika konteks WebGL hilang saat permainan berjalan: timer dan timeout mismatch dapat tetap berjalan sementara papan tidak dapat dirender. Pemeriksaan lanjutan atas PR awal juga menemukan pemisah baris literal yang membuat inline module tidak valid sebagai JavaScript. Karena itu, perubahan ditahan untuk perbaikan dan pengujian sintaks yang lebih kuat sebelum merge.

## Perbaikan
- Menangani event `webglcontextlost` dan memanggil `preventDefault()` agar renderer dapat mencoba memulihkan konteks.
- Menjeda permainan, menghentikan timer, dan membatalkan timeout mismatch saat konteks hilang.
- Menampilkan pesan pemulihan yang jelas.
- Saat konteks pulih, menyembunyikan pesan error dan membangun ulang papan melalui alur reset yang ada. Pemain kembali ke layar Mulai; progres ronde yang sedang berjalan tidak diklaim tersimpan.
- Memperbaiki pemisah baris antara handler agar inline module tetap valid.

## Alur yang dipertahankan
Mulai → buka dua kartu → cocokkan → temukan enam pasangan → selesai → main lagi. Aturan, bank soal, integrasi hasil, backend, dan Supabase tidak diubah.

## Pengujian
- Regresi source-level untuk event kehilangan/pemulihan konteks, jeda timer, pembersihan timeout mismatch, dan reset setelah pemulihan.
- Tes baru mengekstrak inline module dan menjalankan pemeriksaan sintaks JavaScript Node.js agar kesalahan sintaks pada HTML tidak lolos dari regex source check.
- CI terbaru akan menjadi gerbang sebelum merge.
- Uji browser/perangkat fisik tidak diklaim.

## Arsip
Source, tes regresi, dan catatan batch ini berada dalam branch/PR yang sama. Arsip source final akan ditautkan setelah merge; artifact CI dan checksum hanya akan dicantumkan jika benar-benar tersedia dan diverifikasi.

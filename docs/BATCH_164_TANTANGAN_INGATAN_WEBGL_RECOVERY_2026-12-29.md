# Batch #164 — Tantangan Ingatan 3D: Pemulihan WebGL

Tanggal: 2026-12-29

## Temuan
Audit alur permainan menemukan celah lifecycle: ketika konteks WebGL hilang saat permainan berjalan (misalnya tab berpindah atau perangkat melepas konteks grafis), permainan tidak memiliki penanganan khusus. Timer dan jeda mismatch dapat tetap berjalan sementara papan tidak bisa dirender.

## Perbaikan
- Menangani event `webglcontextlost` dan memanggil `preventDefault()` agar renderer Three.js dapat mencoba pemulihan konteks.
- Menjeda permainan dan menghentikan timer saat konteks hilang.
- Membatalkan timeout mismatch yang tertunda agar callback lama tidak mengubah state setelah grafis terputus.
- Menampilkan pesan pemulihan yang jelas.
- Saat konteks pulih, menyembunyikan pesan error dan membangun ulang papan melalui alur reset yang sudah ada. Pemain kembali ke layar Mulai; progres ronde yang sedang berjalan tidak diklaim tersimpan.

## Alur yang dipertahankan
Mulai → buka dua kartu → cocokkan → temukan enam pasangan → selesai → main lagi. Tidak ada perubahan aturan, bank soal, integrasi hasil, backend, maupun Supabase. Bila konteks grafis pulih, ronde dimulai ulang dengan papan baru.

## Pengujian
- Menambahkan regresi source-level untuk event kehilangan/pemulihan konteks, jeda timer, pembersihan mismatch timeout, dan reset setelah pemulihan.
- Pemeriksaan browser/perangkat fisik tetap dibedakan dari CI; tidak diklaim dilakukan dalam batch ini.
- Hasil CI dan status merge akan ditambahkan setelah workflow selesai.

## Arsip
Dokumen ini menjadi catatan perubahan Batch #164 di direktori `docs/`. Source code, tes, dan catatan batch berada dalam branch/PR yang sama agar perubahan dapat ditinjau sebagai satu unit.

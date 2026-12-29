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

## Pengujian kode
- Regresi source-level untuk event kehilangan/pemulihan konteks, jeda timer, pembersihan timeout mismatch, dan reset setelah pemulihan.
- Tes baru mengekstrak inline module dan menjalankan `node --input-type=module --check`; pemeriksaan sintaks ini lulus pada CI.
- GitHub Actions run #1325 (ID 52418616194) selesai SUCCESS.
- Content Pack tests, game core/room protocol/regression tests, Validate Content Packs, TypeScript check, dan Production build seluruhnya lulus.
- Uji browser/perangkat fisik belum dilakukan dan tidak diklaim.

## Integrasi
- PR #163 berhasil di-squash-merge ke main.
- Merge commit: d2fca11dcc3c0e53b2372461029a5f50ae1b09d0.

## Arsip
- Catatan batch tersimpan di `docs/BATCH_167_TANTANGAN_INGATAN_WEBGL_RECOVERY_2026-12-29.md`.
- Source, tes regresi, dan dokumentasi tercatat bersama dalam riwayat Git main.
- Snapshot source GitHub: https://github.com/heins14/grisan-universe/archive/d2fca11dcc3c0e53b2372461029a5f50ae1b09d0.zip
- Tautan tersebut adalah snapshot source GitHub, bukan artifact CI; checksum belum dihitung.

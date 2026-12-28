# Batch #153 — Tantangan Ingatan 3D: Kamera Responsif dan Pembersihan Resource

Tanggal: 2026-12-28

## Latar belakang dan akar masalah

Batch #149 sudah mengurangi pencahayaan berlebih dan menyederhanakan deck menjadi enam pasangan. Audit lanjutan menemukan kamera masih memakai jarak tetap pada semua rasio layar. Di layar portrait, bidang pandang horizontal menyempit sehingga seluruh papan 4 kolom berpotensi tidak terlihat dengan nyaman. Selain itu, tombol mulai ulang menghapus tile dari scene tetapi tidak membebaskan geometry, material, dan texture GPU yang dibuat untuk tile lama. Pengulangan permainan berpotensi menambah pemakaian resource.

## Tujuan

- Memastikan papan 3D tetap utuh di layar sempit tanpa mengubah susunan kartu atau aturan permainan.
- Menghitung ulang framing kamera saat ukuran layar berubah.
- Membebaskan resource tile lama saat permainan dimulai ulang.
- Mempertahankan alur: mulai → buka dua kartu → cocok/tidak cocok → semua pasangan ditemukan → main lagi.

## Perubahan kode

- Tambahkan `fitCamera()` yang menyesuaikan jarak kamera berdasarkan aspect ratio, dengan batas zoom agar framing tetap wajar.
- Panggil penyesuaian kamera saat resize.
- Tambahkan `disposeTile()` untuk menghapus tile dari scene dan membebaskan geometry, material, serta texture.
- Gunakan cleanup tersebut pada reset/restart.
- Tambahkan tes regresi untuk kamera portrait, resize, dan pelepasan resource.

## Validasi

Tes baru memeriksa source path dan kondisi penting pada runtime. Full CI harus menjalankan seluruh tes game, Content Pack validation, TypeScript, dan production build sebelum PR digabungkan. Tes kode tidak membuktikan hasil visual sebenarnya; browser portrait/landscape dan perangkat fisik tetap perlu pemeriksaan terpisah.

## Batasan yang sengaja dipertahankan

- Tetap enam pasangan / dua belas kartu.
- Tidak menambah backend, Supabase, polling, atau penyimpanan hasil.
- Tidak mengubah rumus, mekanik pencocokan, penilaian, maupun navigasi Hub.
- Tidak membuat deployment Preview yang tidak diperlukan.

## Status rilis

Implementasi berada di branch `fix/memory-3d-responsive-camera-batch-153`. Menunggu CI lengkap dan review sebelum merge. Deployment Production belum dilakukan.

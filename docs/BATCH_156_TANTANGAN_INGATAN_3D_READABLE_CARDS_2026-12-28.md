# Batch #156 — Tantangan Ingatan 3D: Kartu Lebih Besar dan Soal Lebih Terbaca

Tanggal: 2026-12-28

## Masalah
Setelah pembenahan kamera pada Batch #153, papan 3D sudah lebih konsisten masuk layar, tetapi isi kartu tetap terlalu kecil. Akibatnya teks operasi hitung tidak cukup menonjol dan permainan terasa kurang nyaman dibanding tampilan lama yang lebih besar.

## Perbaikan
- Memperbesar badan kartu 3D dan permukaan labelnya.
- Menaikkan ukuran font persamaan menjadi 104px dan jawaban menjadi 150px pada tekstur kartu.
- Mengubah susunan dari empat menjadi tiga kolom agar setiap kartu mendapat ruang lebih besar.
- Menata ulang jarak baris/kolom serta ukuran papan untuk menjaga komposisi 12 kartu.
- Menyetel ulang framing kamera portrait/landscape agar papan besar tetap terlihat.
- Tetap menggunakan satu pengalaman 3D. Tidak menambahkan mode 2D atau tombol pergantian mode.

## Alur yang dipertahankan
Mulai → buka dua kartu → cocokkan soal dan jawaban → kartu tidak cocok tertutup kembali → semua pasangan ditemukan → main lagi. Tetap enam pasangan dan penyimpanan hasil lokal saja; tidak ada perubahan backend atau Supabase.

## Pengujian
Ditambahkan pemeriksaan regresi untuk dimensi kartu, permukaan label, ukuran font, susunan tiga kolom, dan framing kamera. Hasil CI lengkap akan dicatat setelah PR selesai. Pemeriksaan source/test tidak menggantikan uji visual browser di desktop dan perangkat HP; pengujian fisik belum diklaim.

## Status
Dikerjakan pada branch `fix/tantangan-ingatan-3d-readable-cards-batch-156`. Menunggu CI dan review sebelum merge. Deployment Production belum dilakukan.

# Batch #159 — Tarik Tambang 3D: Direction, Grip, and Material Pass

Tanggal: 2026-12-29

## Acuan desain dan perilaku
- Orientasi arena: Tim Merah berada di kiri, Tim Biru di kanan; kemenangan menggeser penanda dan rakitan tali menuju sisi pemenang.
- Anak-anak wajib tampak menggenggam tali dengan dua tangan, siku/ lengan terarah ke tali, badan sedikit condong ke belakang, dan kaki menapak.
- Arena miniatur sekolah memakai tekstur prosedural lokal (tanpa unduhan aset), material kasar pada rumput/pasir, detail warna konsisten, serta grading ACES yang sudah ada.

## Temuan dan perbaikan
- Root cause arah: core sebelumnya memberi nilai rope positif untuk Merah dan negatif untuk Biru, sedangkan kamera dan posisi arena menempatkan Merah di kiri dan Biru di kanan. Tanda arah dibalik agar Merah menarik ke kiri dan Biru ke kanan; skor UI dan label pemenang diselaraskan.
- Pose peserta diperbaiki agar kedua tangan menjangkau sumbu tali dan offset posisi peserta dikompensasi sehingga tangan bertemu tali di tengah.
- Rumput, pasir, dan lapangan mendapat tekstur prosedural CanvasTexture deterministik, tanpa file aset eksternal atau request jaringan tambahan.
- Gerak ringan kelompok peserta mengikuti perpindahan tali secara konsisten.

## Batas perubahan
- Tidak mengubah bank soal, buzzer, jawaban, kesempatan steal, jumlah langkah kemenangan, restart, keyboard A/L, atau integrasi Hub.
- Tidak menambah backend, polling, atau skema Supabase.

## Pengujian yang ditambahkan
- Arah rope dan winner diuji terpisah untuk Merah dan Biru sampai ambang kemenangan.
- Validasi pose tangan, kompensasi offset peserta, tekstur lokal, dan sinkronisasi posisi tim diuji dari source.
- Seluruh suite game dan pipeline CI harus lulus sebelum merge.
- Pemeriksaan visual browser nyata tetap dicatat terpisah dari CI.

## Status
- Branch: `feat/tarik-tambang-gameplay-visual-batch-159`.
- PR #158 merged ke `main` melalui squash commit `d71ccacabbd7718b7544551a2efbbca81422cc57`.
- GitHub Actions CI #1299 lulus seluruh tahapan: dependency install, Content Pack tests, game/core/room/regression tests, content validation, TypeScript, dan production build.
- Artifact workflow terpisah tidak tersedia pada run ini; sumber kode, tes, dan dokumen batch tersimpan di Git sebagai arsip yang dapat ditelusuri melalui commit.
- Belum ada klaim verifikasi visual browser nyata; rendering dan pose perlu dicek di perangkat.
- Deployment produksi belum dijalankan dari commit merge ini.

# Batch #157 — Tarik Tambang 3D: Diorama Halaman Sekolah

Tanggal: 2026-12-28

## Temuan dari screenshot
Arena terlihat hampir seluruhnya putih dan kosong. Dua objek tim terlalu sederhana sehingga tidak terbaca sebagai anak-anak SD yang sedang mengikuti lomba tarik tambang. Walaupun HUD dan tombol permainan tampil, visual utama belum menjelaskan suasana kompetisi sekolah.

## Arah desain
Menerapkan arena diorama 3D yang lebih kaya detail, dengan gaya miniatur mainan/clay:
- halaman sekolah dengan lapangan rumput dan lintasan pasir;
- bangunan sekolah sebagai latar;
- pepohonan, pagar, dan batas arena;
- tiga anak chibi per tim dengan seragam putih, celana/aksen merah atau biru, kepala, rambut, tangan, kaki, dan sepatu;
- tali tarik tambang lebih tebal dengan detail lilitan dan penanda tengah;
- pencahayaan lembut, bayangan, dan tone mapping agar permukaan tidak overexposed/putih polos.

## Mekanik yang dipertahankan
- Tim Merah dan Tim Biru tetap berebut buzzer dan menjawab soal.
- Skor, kesempatan mencuri jawaban, perpindahan tali, kondisi menang, tombol ulang, dan keyboard A/L tidak diubah.
- Tidak ada backend/polling baru.
- Tidak mengganti game atau mengubah katalog.

## Pengujian
Ditambahkan tes regresi source-level untuk elemen diorama, seragam anak, pencahayaan, bayangan, dan material lapangan. CI penuh dan production build masih menunggu. Belum mengklaim uji visual browser/perangkat fisik.

## Status
Branch: `fix/tarik-tambang-3d-school-diorama-batch-157`.
PR akan dibuat setelah arsip dan tes diperbarui. Belum merge dan belum deploy Production.

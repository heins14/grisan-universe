# Batch #158 — Tarik Tambang 3D: Rope Assembly and Diorama Alignment

Tanggal: 2026-12-28

## Temuan audit setelah Batch #157
Audit source menemukan satu masalah sinkronisasi visual: penanda tengah dan tali utama bergerak mengikuti skor, tetapi silinder penguat dan cincin lilitan masih tertinggal di posisi awal. Ini membuat tali terlihat seperti bagian-bagiannya terlepas saat tim menariknya. Bingkai jendela sekolah juga berada di belakang panel kaca dari sudut kamera.

## Perbaikan
- Satukan silinder penguat, inti tali, dan seluruh cincin lilitan dalam satu `THREE.Group` bernama `ropeAssembly`.
- Gerakkan `ropeAssembly` dan penanda tengah dengan nilai `ropeX` yang sama agar semua bagian tali selalu sejajar.
- Tambahkan satu pedestal silinder solid di bawah halaman miniatur dan rapikan ukuran bidang rumput agar komposisi diorama menyatu.
- Pindahkan bingkai jendela ke sisi kamera agar bingkai terlihat di depan kaca.
- Ubah pola warna lilitan menjadi selang-seling yang deterministik dan tidak bergantung pada modulo negatif pecahan.

## Mekanik yang dipertahankan
- Buzzer dua tim, kuis, kesempatan steal, skor tarikan, batas kemenangan, restart, serta tombol keyboard A/L tidak diubah.
- Tidak ada request backend, polling, atau perubahan skema Supabase.
- Game tetap berjalan sebagai halaman HTML 3D mandiri di katalog Grisan.

## Pengujian
- Menambahkan tes regresi untuk memastikan seluruh komponen tali berada dalam satu assembly dan menggunakan koordinat gerak yang sama dengan marker.
- Menambahkan tes untuk pedestal diorama tunggal dan posisi bingkai jendela.
- CI lengkap, TypeScript, validasi konten, dan production build akan dijalankan melalui GitHub Actions.
- Pengujian source-level tidak menggantikan visual E2E pada browser desktop/HP; pengujian perangkat fisik belum dilakukan.

## Status
Branch: `fix/tarik-tambang-rope-assembly-batch-158`.

# Batch #149 — Tantangan Ingatan: Kontras 3D dan Mode Mudah

## Masukan yang ditangani
Tampilan permainan pada layar terlalu putih/terang sehingga permukaan papan dan sisi belakang kartu kehilangan kontras. Jumlah pasangan juga dibuat lebih ramah untuk sesi awal.

## Perubahan
- Menurunkan intensitas hemisphere light dari 2.1 menjadi 0.9 dan directional light dari 2.4 menjadi 1.05.
- Mengaktifkan ACES filmic tone mapping dengan exposure 0.9 dan output sRGB agar pencahayaan lebih terkendali.
- Mengganti permukaan meja menjadi warna kayu hangat dan alas menjadi hijau taman yang lebih tegas.
- Memperjelas sisi belakang kartu dengan warna teal gelap, tulisan terang, serta aksen emas.
- Mengurangi isi permainan awal dari 8 menjadi 6 pasangan (12 kartu), sehingga papan lebih sederhana.
- Memakai contoh hitung dasar: 2×2, 2×3, 3×3, 2×4, 10÷2, dan 12÷3. Semua hasil berada pada rentang 1–10.
- Jumlah pasangan, posisi baris kartu, dan kondisi selesai dihitung dari isi deck agar tidak bergantung pada angka tetap 8.

## Alur permainan
Tetap sama: pemain membuka dua kartu, mencocokkan soal dengan hasil, kartu yang belum cocok tertutup kembali, pasangan benar tetap terbuka, dan permainan selesai setelah semua pasangan ditemukan. Tidak ada penambahan layanan backend, polling, atau penulisan Supabase; hasil permainan tetap lokal.

## Pengujian
- Memperbarui tes deck untuk memastikan tepat 6 pasangan / 12 kartu dan memvalidasi operasi serta hasilnya.
- Menambah pemeriksaan sumber untuk pencahayaan, tone mapping, warna sisi belakang kartu, layout dinamis, dan syarat selesai.
- Workflow CI menjalankan seluruh tes game, validasi Content Pack, typecheck, dan production build.

## Batas validasi
Tes kode memeriksa data dan konfigurasi render pada sumber. Tampilan akhir tetap perlu dicek pada browser/perangkat nyata karena screenshot visual dan sentuhan perangkat belum dijalankan dalam sesi ini.

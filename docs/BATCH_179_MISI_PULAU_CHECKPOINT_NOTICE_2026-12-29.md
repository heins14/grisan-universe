# Batch #179 — Misi Pulau: rapikan notifikasi checkpoint (29 Desember 2026)

## Temuan
Notifikasi kegagalan checkpoint sudah menampilkan tombol retry, tetapi teks status juga mengulang instruksi tombol. Pada layar HP yang sempit, instruksi tampak bertumpuk dan membuat notifikasi terlalu panjang.

## Perbaikan
- Teks status kini hanya menjelaskan bahwa checkpoint akun belum tersimpan dan progres lokal tetap dicadangkan.
- Instruksi tindakan tetap berada pada satu tombol `COBA SIMPAN LAGI`.
- Tidak mengubah mekanisme RPC, antrean simpan, retry manual, maupun cadangan localStorage.
- Menambah regresi source test untuk mencegah instruksi retry terduplikasi.

## Batas verifikasi
Tes otomatis akan dijalankan melalui CI PR. Penyebab kegagalan RPC pada screenshot belum dapat ditentukan tanpa pesan error asli dari backend; perbaikan ini hanya merapikan tampilan dan tidak menyatakan masalah jaringan/izin telah selesai. Uji HP fisik belum dilakukan.

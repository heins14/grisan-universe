# Batch #198 — Compact Lounge Game Directory

Tanggal: 2027-01-01

## Tujuan
Menghilangkan paging empat game per halaman agar semua game aktif dari katalog Universe dapat ditemukan langsung dari Lounge.

## Perubahan
- Lounge merender seluruh `universeGames` yang berstatus enabled dalam satu daftar.
- State dan kontrol paging empat kartu dihapus.
- Kartu diperkecil: ikon 54px, teks ringkas, deskripsi dibatasi dua baris (satu baris pada layar kecil), dan tombol MAIN/MAIN BERSAMA tetap tersedia.
- Grid responsif: tiga kolom desktop lebar, dua kolom tablet, satu kolom ponsel.
- Room picker dan server room allowlist tidak diubah; hanya game dengan `roomHref` tetap menampilkan MAIN BERSAMA.

## Pengujian
- Regression test Lounge diperbarui untuk memastikan daftar menampilkan semua game aktif dan tidak memakai paging.
- CI harus menjalankan test:games, Content Pack tests/validation, TypeScript, dan production build sebelum merge/deploy.
- QA perangkat nyata tetap dicatat terpisah dan bukan penghalang untuk code-level verification.

## Batas cakupan
Batch ini tidak mengubah katalog game, protokol multiplayer, penyimpanan poin, atau kebijakan Hall of Fame. Penambahan sumber game baru dilakukan melalui audit terpisah agar rute dan kontrak hasil tidak dikarang.

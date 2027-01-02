# Batch #221 — Fair native game score conversion

Tanggal: 2 Januari 2027

## Ringkasan audit

Audit ulang katalog dan sumber game membatalkan pembagian "game kuis" versus "game non-kuis" yang tertulis pada Batch #220. Seluruh 15 game di katalog memiliki pertanyaan, kuis, atau tantangan edukatif yang menghasilkan progres/skor. Tiga belas game menggunakan adapter hasil native; Grisan Circuit dan Misi Pulau menggunakan jalur hasil khusus masing-masing.

Karena itu tidak ada lagi kategori game yang hanya memperoleh partisipasi tanpa penghargaan atas aktivitas edukatifnya. Jawaban benar/pasangan tetap dihitung dan skor asli setiap game sekarang ikut dikonversi ke Poin Universe.

## Prinsip baru

1. Tidak mengubah skor asli, aturan, kontrol, atau mekanisme permainan.
2. Poin usaha dan jawaban benar tidak dikurangi.
3. Skor native game disimpan utuh pada `native_score`, dan dikonversi ke Poin Universe dengan rasio sederhana.
4. Getasan Circuit dan Misi Pulau tetap memakai jalur perhitungan khusus yang sudah menjadi bagian dari desain game tersebut; rumus native umum tidak menimpa keduanya.
5. Hasil yang sama tetap idempotent sehingga pengiriman ulang tidak menggandakan poin.

## Rumus umum untuk 13 game native

- Partisipasi: +10 Poin Universe.
- Jawaban benar/pasangan cocok: +10 per jawaban/pasangan.
- Objective selesai: +10.
- Rekor waktu pribadi baru untuk objective yang selesai: +10.
- Konversi skor asli game: setiap 100 poin skor game = +1 Poin Universe, maksimum bonus konversi 50 per sesi.

`Poin Universe = 10 + (jawaban benar × 10) + bonus objective + bonus rekor waktu + min(50, floor(skor game / 100))`

Konversi skor adalah bonus tambahan; bukan pengganti poin partisipasi atau jawaban benar. Skor asli tetap tersimpan dan tetap ditampilkan. Rasio 100:1 meredam perbedaan skala skor antar-game, sedangkan batas 50 mencegah satu skor native yang sangat besar mendominasi Hall of Fame. Batas tersebut hanya berlaku pada bonus konversi skor, bukan pada skor game aslinya atau poin jawaban benar.

## Penyelarasan objective

- Aethelgard Edu-RPG 2D dan 3D: penyelesaian misi utama sekarang dikenali sebagai objective selesai dan memperoleh bonus objective; jawaban benar tetap dihitung.
- Legenda Pecahan 3D: adapter membedakan hasil kemenangan dari hasil akhir biasa berdasarkan judul hasil game. Bonus objective hanya diberikan pada hasil kemenangan.
- Game native lainnya tetap memakai status hasil/overlay objective yang telah dipetakan pada adapter.
- Tidak ada perubahan pada kontrol, tombol aksi, atau mekanisme pertarungan Aethelgard/Legenda.

## Game dalam cakupan

**Native (13):** Dikejar Macan, Charlie Sirkus 3D, Aethelgard Edu-RPG 2D, Aethelgard Edu-RPG 3D, Legenda Pecahan 3D, Tarik Tambang 3D, Tarik Tambang 3D V2, Kotak Ilmu Racing V1, Kotak Ilmu Racing V2, Monopoli Edukasi 3D, Ular Pecahan Fraction.io, Serpentine 3D, dan Tantangan Ingatan 3D.

**Jalur khusus (2):** Grisan/Getasan Circuit dan Misi Pulau. Formula khusus keduanya dipertahankan.

## Implementasi

- Migration: `supabase/migrations/20270102130000_fair_game_score_conversion.sql`.
- RPC `complete_native_universe_game_session` menghitung bonus konversi, mengembalikan `scoreBonus`, dan memasukkannya ke alasan transaksi poin.
- Halaman game menampilkan bonus konversi terpisah dari skor asli.
- Adapter Aethelgard dan Legenda mengaktifkan kembali bonus objective sesuai hasil yang benar-benar selesai/menang.
- Test adapter diperbarui agar memeriksa objective dan formula konversi.

## Pengujian dan batasan

Pengujian otomatis harus mencakup adapter hasil, validasi metrik, idempotensi RPC, migrasi, tipe TypeScript, build produksi, dan regresi alur game/website. Pengujian kode tidak menggantikan uji perangkat fisik; tidak ada klaim uji HP atau multiplayer nyata pada batch ini.


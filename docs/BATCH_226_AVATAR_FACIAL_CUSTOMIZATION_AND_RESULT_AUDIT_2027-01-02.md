# Batch #226 — Avatar facial customization dan audit alur hasil game

Tanggal: 2 Januari 2027  
Basis kode: `53f1ff43b7c8cdcaed8c412a6e29d89119bfd5ef` (main)  
Acuan: Batch #203, #204, #221, #223, #224, dan #225.

## 1. Avatar — detail wajah dan siluet kepala

### Perubahan
- Menambahkan tab **Wajah** di Avatar Studio.
- Model mata: bulat, lebar, sayu, dan anime.
- Model alis: lembut, lurus, melengkung, dan tebal.
- Bentuk hidung: kecil, bulat, dan lebar.
- Model mulut: senyum, lebar, datar, dan terbuka.
- Ekspresi: senang, tenang, antusias, penasaran, serius, dan terkejut.
- Siluet kepala/wajah: oval, bulat, kotak, dan hati.
- Semua pilihan wajah membentuk geometri/fitur 3D pada shared avatar model. Thumbnail profil juga mengikuti fitur wajah dan siluet utama.
- Perbedaan maskulin/feminin tetap dibangun dari proporsi tubuh dan diperjelas melalui lebar wajah default; pilihan bentuk wajah tetap dapat diubah secara bebas.
- Tipe konfigurasi, editor, thumbnail, dan allowlist server disinkronkan. Konfigurasi profil lama tetap memakai default baru saat properti wajah belum tersedia.
- Tidak mengubah tabel/database, sistem login, kontrol, atau mekanik game. Model yang sama tetap dipakai oleh Profil dan Lounge.

### Regression
- Sinkronisasi opsi editor/model/server/thumbnail.
- Opsi wajah tersimpan melalui server allowlist.
- Model 3D memakai properti wajah yang dipilih.
- Thumbnail mencerminkan mata, alis, hidung, mulut, ekspresi, dan siluet.
- Pemeriksaan TypeScript dan production build lulus.

## 2. Audit 13 native result adapters

### Peta pencatatan jawaban sampai hasil akhir

| Game | Sinyal jawaban | Hasil akhir |
|---|---|---|
| Dikejar Macan | Indeks pilihan dikirim dari game asli dalam `selectedAnswers`; server mencocokkan dengan snapshot soal | Bridge mengirim hasil saat game selesai; skor asli dipisah |
| Charlie Sirkus 3D | Indeks pilihan dikirim dari game asli dalam `selectedAnswers`; server mencocokkan dengan snapshot soal | Bridge mengirim hasil saat game selesai; skor asli dipisah |
| Aethelgard Edu-RPG 2D | Event `grisan-native-answer` dari jawaban pemain | Adapter mendeteksi teks penyelesaian misi |
| Aethelgard Edu-RPG 3D | Observer membaca feedback `Benar!` / `Salah!` pada elemen quiz | Adapter mendeteksi teks penyelesaian misi |
| Legenda Pecahan 3D | Observer membaca feedback `BENAR!` / `KURANG TEPAT` | Adapter membaca modal hasil dan membedakan kemenangan |
| Tarik Tambang 3D V1 | Event jawaban benar/salah dari game | Adapter membaca layar finish dan skor pertandingan |
| Tarik Tambang 3D V2 | Event jawaban benar/salah dari game | Adapter membaca layar pemenang dan skor kedua tim |
| Kotak Ilmu Racing V1 | Event jawaban benar/salah dari game | Adapter membaca result screen dan skor asli |
| Kotak Ilmu Racing V2 | Event jawaban benar/salah dari game | Adapter membaca result screen dan skor asli |
| Monopoli Edukasi 3D | Event jawaban pemain; aksi AI tidak dihitung sebagai jawaban pemain | Adapter membaca modal akhir dan kekayaan pemenang |
| Ular Pecahan — Fraction.io | Event hasil tile pecahan benar/salah | Adapter membaca skor akhir dan indikator jawaban benar |
| Serpentine 3D | Event hasil jawaban kuis benar/salah | Adapter membaca layar akhir dan kondisi objective |
| Tantangan Ingatan | Event hasil pasangan benar/salah | Adapter membaca layar finish; total pasangan ditetapkan 6 |

### Kontrak dan temuan
- Dikejar Macan dan Charlie Sirkus mengirim indeks pilihan jawaban. Server memakai snapshot soal untuk menghitung benar/salah; adapter overlay tidak mendahului submit dari game asli karena game memanggil submit sebelum menampilkan layar hasil.
- Sebelas game lain menggunakan metrik native agregat (`correctCount` dan `totalQuestions`). Sembilan mengirim event `grisan-native-answer`; Aethelgard 3D dan Legenda Pecahan memakai observer feedback yang sesuai dengan teks aktual game.
- Untuk jalur metrik native, database menyimpan agregat jumlah benar/total, skor asli, waktu, dan status objective. Kolom `answers` pada jalur ini tetap berupa array kosong; pilihan mentah per soal tidak disimpan. Ini adalah batas kontrak yang sekarang dipakai, bukan riwayat jawaban individual.
- Total event/feedback dibatasi 20 per sesi; Tantangan Ingatan memakai total tetap 6 pasangan.
- **Bug ditemukan dan diperbaiki:** setelah total mencapai 20, event tambahan sebelumnya masih dapat menambah `correctCount`. Kini event dan feedback ke-21 dan seterusnya diabaikan. Tes memastikan hasil tetap 20 soal dan hanya menghitung jawaban benar dalam 20 event pertama.
- Submit satu kali per sesi, retry/replay meminta sesi baru melalui bridge, dan skor asli dipisahkan dari Poin Universe.
- RPC native mengunci sesi, mengembalikan hasil duplikat tanpa reward baru, serta menulis ledger dengan `reference_key` unik.

## 3. Jalur khusus Grisan Circuit

- Jawaban diperiksa server-side oleh `racing-game`; server memperbarui `correct_count` dan BOOST, lalu menyelesaikan attempt pada ronde kelima.
- `complete_racing_attempt` mengunci attempt, hanya menerima ronde akhir yang valid, dan menulis satu event ledger per attempt.
- Formula race: 10 XP partisipasi + 10 XP per jawaban benar + 1 XP per 10 BOOST. Qualification tidak memberi XP.
- Attempt gagal yang bukan qualification tetap dapat memberi XP usaha melalui RPC idempotent.
- Room placement baru diberikan setelah room berstatus finished dan semua attempt race berstatus completed/failed. Urutan: jawaban benar, BOOST, waktu, lalu waktu penyelesaian; bonus podium juara 1/2/3 adalah +15/+10/+5.
- Pemeriksaan kode mencakup Solo start/recovery, room start dan retry, larangan mencampur attempt Solo aktif dengan room, completion idempotent, event ledger, leave/cleanup, serta rumus podium.

## 4. Jalur khusus Misi Pulau

- Solo dan Room mempertahankan lifecycle masing-masing, tetapi keduanya menyimpan hasil melalui `record_misi_pulau_result` setelah run berstatus won.
- Payload mencatat run ID, waktu, jumlah benar, total soal, jumlah jawaban salah, dan mode solo/room. RPC mensyaratkan 20/20, batas waktu, dan jumlah salah yang valid.
- RPC memakai advisory lock per pemain, event key unik per pemain/run, dan hanya menghapus checkpoint milik run yang selesai.
- Retry hasil bersifat idempotent; retry run lama tidak menghapus checkpoint run baru. Checkpoint run selesai tidak dapat dibuat ulang.
- Formula legacy Misi Pulau tetap dipertahankan: 200 + bonus waktu yang dibatasi - 5 per jawaban salah, dengan batas hasil 0–5000. Tidak diganti dengan formula native.
- Room finish memakai acknowledgement dan retry reconnect; room baru ditutup setelah seluruh anggota yang masih aktif tercatat selesai.
- Pemeriksaan kode mencakup lifecycle solo, penyimpanan room, daftar pemain selesai, acknowledgement/retry, checkpoint, duplikasi, dan ledger.

## 5. Hall of Fame / Poin Universe

- Mode overall menjumlahkan `player_point_events` pada season aktif, sehingga event native, Circuit, dan Misi Pulau masuk ke total poin yang sama.
- Mode racing dan mission tetap menjadi tampilan rekor terbaik khusus; keduanya tidak menggantikan mode overall.
- Identitas season, event key, dan idempotensi tetap dipertahankan.
- Tidak ada perubahan pada formula Batch #221, leaderboard, atau kebijakan kolom sekolah.

## 6. Pengujian dan rilis

- GitHub Actions CI run `53277790110` sukses.
- Regression suite: **574/574 lulus**, 0 gagal.
- Content Pack tests lulus; validasi Content Pack lulus.
- TypeScript check lulus.
- Production build lulus.
- Code Archive run `53277789996` sukses. Artifact ID `18456963071`, ukuran 1.454.726 byte, SHA-256 `5de284409c037b6c5c46b70002efa16dde363b62c37a45b54cacb9ad05e71cef`.
- Vercel production deployment `dpl_g4t3Ls44zxEH28cLvfiPa9yvtrP9` untuk commit `53f1ff43b7c8cdcaed8c412a6e29d89119bfd5ef` berstatus READY; alias `mini-universe.vercel.app` terpasang.
- Script SQL integrasi disposable tersedia untuk Circuit dan Misi Pulau, tetapi workflow CI saat ini tidak menjalankan PostgreSQL lokal/Supabase DB integration script. Karena itu hasil transaksi SQL di database disposable tidak diklaim telah dieksekusi pada batch ini; kontrak dan migrasinya diperiksa melalui source/test yang ada.
- Uji visual langsung di HP/desktop dan multiplayer lintas perangkat tetap belum diklaim. Hal tersebut tidak menghalangi kelulusan tes kode dan deployment.

## 7. Batas perubahan dan tindak lanjut

- Tidak mengubah sumber HTML asli, gameplay, kontrol, bank soal, atau aturan reward khusus.
- Detail pilihan jawaban mentah untuk 11 game native metrics belum disimpan; yang tersimpan adalah agregat benar/total. Jika kelak dibutuhkan riwayat per-soal, itu harus menjadi kontrak data terpisah dan tidak boleh mengarang indeks pilihan dari event boolean yang ada.
- Audit lanjutan fokus pada perubahan baru atau bagian yang belum dieksekusi, bukan mengulang pemeriksaan yang sudah lulus tanpa alasan.

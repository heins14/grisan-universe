# Batch #220 — Lounge artwork, mobile controls, and native-game rewards

Tanggal: 2 Januari 2027

## Tujuan

Menyelaraskan seluruh thumbnail kartu Jelajah Game di Lounge, menutup beberapa celah kontrol mobile yang ditemukan dalam audit lintas-game, dan membuat hasil permainan native dapat dihargai berdasarkan jawaban benar, objective, serta rekor waktu pribadi.

## Thumbnail Lounge

Semua 15 game katalog kini mempunyai aset preview scene tersendiri di `public/game-thumbnails/<slug>.svg`. Kartu Lounge menggunakan `next/image` dengan aset yang dipetakan langsung dari `universeGames.thumbnail`.

- Legenda Pecahan 3D: arena hutan, hero, monster, dan prompt pecahan.
- Tarik Tambang 3D V2: dua tim merah/biru, tali tarik, dan prompt matematika.
- Game lain memiliki scene art yang membedakan tema dan objective game masing-masing.

Aset tersebut adalah ilustrasi scene khusus yang disusun dari mekanisme dan elemen permainan, bukan klaim screenshot literal dari frame gameplay. Ini menghindari penggunaan gambar yang tidak sesuai atau seolah-olah hasil capture nyata.

## Kontrol dan multi-touch

### Perbaikan pada batch ini

- Aethelgard Edu-RPG 2D: D-pad dan tombol interaksi asli dipertahankan; tidak dipaksa menjadi joystick karena source kontrol lama belum memiliki lifecycle Pointer Events yang cukup untuk mengganti kontrol tanpa risiko regresi.
- Ular Pecahan — Fraction.io: joystick dan boost sekarang memakai Pointer Events dengan pointer ID masing-masing; boost dapat ditahan bersamaan dengan steering. Layout mengecil untuk viewport sangat sempit.
- Grisan Circuit: swipe kemudi dipindahkan ke Pointer Events dengan satu pointer steering aktif; tombol BOOST berada di luar area capture sehingga bisa digunakan dengan jari lain. Swipe tetap dipertahankan karena balapan memakai perpindahan jalur diskret, bukan steering analog.
- Misi Pulau: joystick dan kamera multi-pointer yang sudah ada dipertahankan; HUD, joystick, challenge panel, dan camera pad kini menghormati safe-area. Pada layar sangat sempit, joystick dan panel challenge diperkecil agar tidak saling tumpang tindih.
- Aethelgard Edu-RPG 3D: source asli dipertahankan tanpa perubahan kontrol; quiz feedback dibaca dari adapter eksternal untuk menghitung jawaban benar.
- Monopoli Edukasi 3D: drag kamera mengikat pointer ID dan memakai pointer capture, sehingga sentuhan kedua tidak mengubah drag yang sedang berjalan.
- Dikejar Macan, Charlie Sirkus 3D, Kotak Ilmu Racing V1/V2, Legenda Pecahan 3D: pola joystick/pointer lifecycle yang sudah ada dipertahankan; safe-area ditambahkan pada beberapa cluster.
- Tarik Tambang V1/V2, Tantangan Ingatan, dan Monopoli tidak dipaksa menggunakan joystick gerak karena input utamanya adalah tombol tim, tap kartu, atau kontrol papan.

### Status audit kode

| Game | Kontrol utama | Catatan |
|---|---|---|
| Dikejar Macan | Joystick 4 arah | Pointer capture; tombol aksi tidak terpisah karena jump/duck merupakan arah joystick |
| Charlie Sirkus 3D | Joystick pindah jalur + lompat | Pointer capture; input dua jari |
| Grisan Circuit | Swipe pindah jalur + tombol BOOST | Pointer capture untuk steering; BOOST tetap bisa dipakai terpisah; safe-area untuk landscape pendek |
| Misi Pulau | Joystick + kamera multi-pointer | Pointer capture/cancel; safe-area dan layout sempit diperbaiki |
| Aethelgard Edu-RPG 2D | D-pad + aksi | Kontrol asli dipertahankan; lifecycle multi-touch lanjutan belum diklaim |
| Aethelgard Edu-RPG 3D | Joystick + aksi | Source asli dipertahankan; hasil quiz diamati oleh adapter eksternal |
| Legenda Pecahan 3D | Joystick + skill/aksi | Multi-pointer dari batch sebelumnya; HUD visibility dari batch #216 |
| Kotak Ilmu Racing V1/V2 | Joystick kemudi + gas | Dua input terpisah dan pointer capture |
| Tarik Tambang 3D/V2 | Tombol tim + jawaban | Tidak membutuhkan joystick gerak |
| Monopoli Edukasi 3D | Tap papan + drag kamera | Drag kamera diisolasi per pointer |
| Ular Pecahan Fraction.io | Joystick + boost/power-up | Joystick dan boost sekarang mendukung pointer terpisah |
| Serpentine 3D | D-pad arah | Empat arah lebih cocok untuk gerak grid; tidak dipaksakan menjadi analog |
| Tantangan Ingatan 3D | Tap kartu | Tidak membutuhkan joystick |

### Batas pengujian viewport

Regression tests memeriksa safe-area, aturan responsive, struktur kontrol, pointer capture, pointer cancel, dan lost capture. Ini belum sama dengan pengukuran bounding box aktual di browser pada kombinasi ukuran layar/rasio aspek. Tidak ada klaim bahwa pengujian fisik HP atau semua browser sudah dilakukan.

## Konversi XP native game

### Rumus umum

- 10 XP: partisipasi, termasuk hasil gagal/berhenti yang tercatat.
- 10 XP: setiap jawaban benar atau pasangan kartu yang berhasil.
- +10 XP: objective utama selesai.
- +10 XP: objective selesai dengan waktu lebih cepat daripada rekor pribadi sebelumnya pada game dan season aktif.
- Skor asli game tetap disimpan terpisah dan tidak dianggap sebagai jumlah jawaban benar.

Rumus:

`XP = 10 + (jawaban\_benar \times 10) + bonus\_objective + bonus\_rekor\_waktu`

Bonus objective dan rekor waktu hanya muncul jika objective berhasil diselesaikan. Jika game berakhir tanpa objective selesai, pemain tetap mendapat partisipasi dan poin dari jawaban benar yang sudah dilakukan. Untuk game yang status akhirnya belum bisa dipetakan secara murni ke objective belajar, bonus objective/rekor waktu dinonaktifkan; partisipasi dan jawaban benar tetap dihitung.

### Metrik per mekanisme

Native result adapter sekarang menerima event atau feedback hasil dari mekanisme asli 13 game:
- Dikejar Macan, Charlie Sirkus, Aethelgard 2D/3D, Legenda Pecahan 3D.
- Tarik Tambang 3D/V2, Kotak Ilmu Racing V1/V2.
- Monopoli Edukasi 3D, Ular Pecahan Fraction.io, Serpentine 3D, Tantangan Ingatan.

Tantangan Ingatan menghitung pasangan benar dari total enam pasangan. Game kuis menghitung jawaban benar dan jumlah pertanyaan yang benar-benar dijawab. Skor asli tetap disimpan di `native_score`.

Grisan Circuit tetap menggunakan perhitungan BOOST dan podium yang sudah ada. Misi Pulau tetap memakai formula penyelesaian khusus yang sudah berjalan.

Server membatasi jumlah metrik, durasi, skor, dan daftar slug; RPC native idempotent melalui reference key. Metrik jawaban berasal dari event game di browser dan bukan bukti kriptografis per jawaban. Ini menjaga integrasi tetap ringan; validasi bank soal server-side penuh dapat menjadi tahap terpisah jika dibutuhkan. Dikejar Macan dan Charlie Sirkus ditambahkan ke registry native dengan `points_per_correct=0` agar tidak ada jawaban dummy yang menghasilkan XP; nilai benar dihitung dari event kuis yang benar-benar terjadi.

### Rekor waktu

Waktu dihitung sejak interaksi pertama setelah game dimuat hingga overlay hasil/objective. Bonus rekor hanya jika waktu objective selesai lebih cepat daripada waktu objective terbaik pemain sebelumnya pada game yang sama dan season yang sama. Run pertama yang berhasil menjadi rekor awal.

## Referensi desain scoring

Rumus di atas sengaja dibuat kecil dan konsisten lintas-game; metriknya yang berbeda sesuai objective. Referensi yang mendukung desain transparan, feedback, dan reward yang terhubung dengan performance:

1. [Effects of reward strategies in gamified learning on academic performance: A systematic review (Educational Research Review, 2026)](https://www.sciencedirect.com/science/article/pii/S1747938X26000059) — tinjauan sistematis menggarisbawahi manfaat reward berisiko rendah dan reward yang mengakui kemajuan belajar.
2. [Games as Formative Assessment Environments (CRESST/UCLA)](https://cresst.org/wp-content/uploads/R796.pdf) — menjelaskan scoring rules sebagai rubric yang membuat objective dan kriteria performa lebih jelas; penelitian melibatkan siswa kelas 4–6.
3. [How should we incentivize learning? An optimal feedback mechanism for educational games and online courses](https://escholarship.org/content/qt85d7s4kz/qt85d7s4kz_noSplash_3c30b292a51f695b6e62eefdf2f3fe6b.pdf) — membahas penghargaan atas usaha dan pilihan belajar, termasuk persistensi ketika gagal.
4. [The Design of Incentive Systems in Digital Game-Based Learning](https://www.mdpi.com/2227-7102/13/7/668) — membahas poin, level, badge, leaderboard, dan feedback sebagai komponen desain insentif.
5. [Learning to be better at the game: Performance vs. completion contingent reward for game-based learning](https://www.sciencedirect.com/science/article/pii/S0360131519301034) — melaporkan perbedaan antara reward berbasis performa dan reward berbasis penyelesaian saja.

## Pengujian

- Test baru `scripts/batch-220-thumbnails-controls-rewards.test.mjs` memeriksa seluruh 15 thumbnail, dua artwork prioritas, pointer lifecycle, safe-area, telemetry, dan rumus reward.
- CI menjalankan suite game penuh, Content Pack tests/validation, TypeScript, production build, Supabase Functions type-check, dan clean migration reset.
- Tidak ada klaim pengujian fisik multi-perangkat.

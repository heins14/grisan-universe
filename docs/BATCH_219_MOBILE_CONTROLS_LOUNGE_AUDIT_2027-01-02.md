# Batch #219 — Audit kontrol mobile dan joystick lintas-game

Tanggal: 2 Januari 2027

## Tujuan

Audit awal kontrol game HTML dan React di Grisan Universe, memperbaiki game yang paling jelas mendapat manfaat dari joystick, dan menambahkan regression checks. Game asli tetap dipertahankan; perubahan hanya pada kontrol input dan tidak mengubah aturan/objective permainan.

## Perubahan

- Kotak Ilmu Racing 3D V1 dan V2: dua tombol kemudi diganti joystick kemudi kontinu. Gas tetap tombol aksi terpisah agar dapat ditekan bersamaan.
- Kotak Ilmu Racing V1/V2: pointer capture, pointer cancel, lost capture, dan active pointer tracking ditambahkan. Swipe canvas tidak lagi mengambil alih gesture joystick/gas/pause, dan touchend dari kontrol lain tidak mematikan kemudi yang masih aktif.
- Charlie Sirkus 3D: tombol pindah jalur kiri/kanan diganti joystick horizontal. Tombol lompat tetap terpisah agar dapat digunakan bersamaan dengan joystick. Joystick memiliki pointer capture dan reset pada pointerup/cancel/lost capture.
- Game Dikejar Macan, Aethelgard Edu-RPG 3D, Legenda Pecahan 3D, Misi Pulau, Serpentine 3D, dan Ular Pecahan sudah memiliki bentuk kontrol gerak sentuh/joystick; implementasinya tidak diseragamkan paksa karena mekanisme gerak tiap game berbeda.
- Game berbasis giliran/tap seperti Monopoli Edukasi 3D, Tantangan Ingatan, dan Tarik Tambang tidak perlu joystick gerak. Menambahkannya justru menambah kontrol yang tidak punya fungsi dalam objective utama.

## Temuan audit awal

| Game | Kontrol yang terdeteksi | Multi-touch / status |
|---|---|---|
| Dikejar Macan | Joystick 4 arah + keyboard/swipe | Pointer capture dan cancel tersedia dari Batch #218; regression test ada |
| Charlie Sirkus 3D | Joystick kemudi + tombol lompat | Pointer capture ditambahkan di Batch #219 |
| Grisan Circuit | Kontrol balap khusus | Perlu audit terpisah terhadap semua kontrol HUD pada ukuran viewport sempit |
| Misi Pulau | Joystick berbasis Pointer Events + tap movement | Pointer handling tersedia; tidak diubah |
| Aethelgard Edu-RPG (2D) | D-pad + tombol interaksi | Masih memakai touchstart/mousedown legacy; belum dibuktikan aman untuk semua kombinasi multi-touch |
| Aethelgard Edu-RPG 3D | Joystick + tombol aksi | Pointer Events ada; perlu validasi per kontrol aksi di semua ukuran layar |
| Legenda Pecahan 3D | Joystick + tombol skill/aksi | Multi-pointer sudah diperbaiki pada Batch #215; HUD visibility pada Batch #216 |
| Kotak Ilmu Racing V1 | Joystick kemudi + gas | Pointer capture dan pointer lifecycle diperbaiki di Batch #219 |
| Kotak Ilmu Racing V2 | Joystick kemudi + gas | Pointer capture dan pointer lifecycle diperbaiki di Batch #219 |
| Tarik Tambang 3D | Tombol jawab/tim | Tidak memerlukan joystick gerak |
| Tarik Tambang 3D V2 | Pilihan mode, bank soal, tombol aksi | Tidak memerlukan joystick gerak |
| Monopoli Edukasi 3D | Tombol dadu, papan, kontrol kamera | Tidak memerlukan joystick gerak; multi-touch untuk drag kamera/bidak masih perlu diuji terpisah |
| Ular Pecahan — Fraction.io | Joystick/touch handlers + tombol power-up | Masih dominan touch/mouse handlers; pointer capture dan multi-touch perlu audit lanjutan |
| Serpentine 3D | Tombol arah virtual dengan Pointer Events | Input arah tersedia; belum memakai satu stick analog pusat |
| Tantangan Ingatan | Tap/pointer untuk kartu | Tidak memerlukan joystick gerak |

## Temuan visual Lounge

Kartu Jelajah Game saat ini menggunakan emoji game, latar CSS per tema, orbit, dan ground dekoratif. Itu adalah ilustrasi tematik, bukan cuplikan layar asli dari gameplay. Data katalog belum menyimpan asset screenshot/poster per game. Karena itu Batch #219 tidak mengganti emoji dengan gambar yang diklaim sebagai screenshot. Pekerjaan lanjutan diperlukan untuk menyiapkan thumbnail gameplay yang benar-benar diambil dari scene masing-masing game, termasuk opsi thumbnail avatar untuk game yang fokus pada karakter.

## Skema poin: prinsip dan tindak lanjut

Riset desain pembelajaran menekankan bahwa poin perlu sederhana, transparan, terkait langsung dengan hasil belajar, dan tidak boleh membuat kekalahan menjadi hukuman yang berlebihan. Bonus waktu harus menjadi bonus efisiensi setelah objective dan akurasi tercapai, bukan pengganti jawaban benar. Referensi:
- University of Waterloo, *Gamification and Game-Based Learning*: https://uwaterloo.ca/centre-for-teaching-excellence/catalogs/tip-sheets/gamification-and-game-based-learning
- Learning Guild, *Designing Effective Scoring Mechanics for Learning Games*: https://www.learningguild.com/articles/metafocus-designing-effective-scoring-mechanics-for-learning-games
- University of San Diego, *Gamification in Education*: https://pce.sandiego.edu/gamification-in-education/

Batch #218 telah menetapkan baseline partisipasi 10 XP, 10 XP per jawaban benar untuk quiz-session yang tervalidasi, dan bonus podium Grisan Circuit. Game native non-kuis saat ini tidak boleh menerima XP jawaban benar palsu. Audit data result per game masih diperlukan sebelum bonus objective dan waktu diaktifkan; tiap game perlu mengirim metrik yang sesuai (contoh: objective/checkpoint, level/misi selesai, pasangan kartu benar, panjang ular/score, atau durasi finish). Jangan memberi bonus waktu berdasarkan durasi yang tidak dicatat atau target waktu yang belum didefinisikan. Tindak lanjut berikutnya adalah membuat adapter reward per game yang mengubah metrik asli menjadi XP dengan rumus transparan dan idempotent.

## Batas pengujian

Regression tests memeriksa struktur markup, event handlers, pointer lifecycle, dan konflik input yang pernah terjadi. Test tersebut bukan pengganti pengukuran bounding box di browser/ponsel nyata. Belum ada klaim uji fisik multi-perangkat atau screenshot gameplay nyata pada batch ini.

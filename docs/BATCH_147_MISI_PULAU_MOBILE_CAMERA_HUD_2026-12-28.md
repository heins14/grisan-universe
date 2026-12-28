# Batch #147 — Perapian Mobile Misi Pulau, Panel Soal, Kamera dan Navigasi Sentuh

## Masalah dari screenshot perangkat
- HUD progres berada pada area atas yang terlalu luas sehingga menutupi pemandangan.
- Kartu soal berada di dasar layar dan bertumpuk secara horizontal dengan D-pad, sehingga teks/aksi tidak seluruhnya nyaman terlihat.
- Kontrol D-pad berada pada tepi bawah tanpa pemisahan area interaksi dari kartu soal.
- Kamera memiliki orbit horizontal 45 derajat tetapi jarak pandang tetap 8 unit; pemain tidak dapat memperjauh/memperdekat tampilan.

## Perubahan
1. Mobile HUD progres dipadatkan (lebar maksimum 184px; 168px pada layar sangat sempit) dan keterangan skor sekunder tidak lagi menghabiskan satu baris.
2. Panel soal pada mobile memakai lebar layar dengan ruang bawah tersendiri di atas D-pad, batas tinggi adaptif, dan scroll internal untuk soal panjang/pilihan ganda.
3. D-pad tetap berada pada jalur bawah dengan target sentuh minimum 42–44px dan safe-area inset.
4. HUD bawah disembunyikan pada layar kecil agar tidak menambah lapisan yang menutup dunia.
5. Area permainan mengikuti dynamic viewport height (100dvh) dan menghormati safe-area.
6. Kamera mendapat kontrol perjauh/perdekat dengan jarak 5–14 unit, perubahan halus, serta tombol reset yang mengembalikan jarak default 8 unit. Orbit 45 derajat kiri/kanan tetap tersedia.

## Batas
- Tidak mengubah aturan permainan, titik tantangan, aktivitas, skor, save, room, Realtime, Supabase, atau database.
- Tidak menambah dependency, polling, request jaringan, texture, atau objek scene tambahan.
- Kontrol keyboard dan D-pad press-and-hold tetap memakai sistem gerak lokal.

## Pengujian kode
Regression tests ditambahkan untuk rentang zoom, reset kamera, panel soal yang memiliki ruang terpisah dari D-pad, safe-area, dan batas tinggi adaptif. CI juga menjalankan seluruh tes game/regresi, validasi content pack, TypeScript, dan Production build.

## Pemeriksaan yang masih perlu dilakukan
- Browser E2E pada lebar 360px/390px dengan keyboard numerik aktif dan soal pilihan ganda panjang.
- Perangkat Android fisik untuk menekan dan menahan keempat arah sambil mengatur kamera.
- Tes pinch zoom tidak ditambahkan; zoom memakai tombol eksplisit agar tidak bertabrakan dengan navigasi browser.

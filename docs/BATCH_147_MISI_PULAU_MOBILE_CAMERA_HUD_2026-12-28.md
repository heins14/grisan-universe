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

## Status rilis
- PR [#147](https://github.com/heins14/grisan-universe/pull/147) merged ke main; merge commit bdc54394ad4ecbade48df86704b0d375d5b3c68e.
- PR CI [#52202670547](https://github.com/heins14/grisan-universe/actions/runs/52202670547) SUCCESS dan Main CI [#52202795780](https://github.com/heins14/grisan-universe/actions/runs/52202795780) SUCCESS.
- Game/regression tests 360/360; Content Pack tests 4/4; Content Pack validation, TypeScript check, dan Production build lulus.
- Vercel Production deployment dpl_DffBPTeLQvasBiqQreLYGDTTqeeG READY untuk commit yang sama; alias https://mini-universe.vercel.app aktif. Tidak ada Preview deployment untuk SHA ini.
- Smoke request https://mini-universe.vercel.app/games/misi-pulau mengembalikan HTTP 200. Ini hanya memastikan route merespons; bukan bukti rendering visual atau interaksi Android.
- Code Archive run [#52202795826](https://github.com/heins14/grisan-universe/actions/runs/52202795826) SUCCESS; artifact 18013346193, 919,595 bytes, SHA-256 4ee313824304e3289f13df1e1dcd8c70ffecc0d99a431831cef817d0c429ad5a, expires 2027-03-28.
- Tidak ada perubahan schema, migration, RLS, Edge Function, RPC, atau data Production.
- Browser E2E 360px/390px, perangkat Android fisik, dan validasi D-pad/zoom saat keyboard aktif belum dilakukan. CI dan HTTP 200 tidak menggantikannya.

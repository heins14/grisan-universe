# Batch #148 — Pengaturan Kamera Fleksibel Misi Pulau

## Tujuan
Menjawab masukan bahwa jarak kamera sebelumnya masih kurang jauh dan respons orbit/zoom belum terasa sigap. Tombol kamera sederhana ditingkatkan menjadi popup pengaturan langsung.

## Kontrol baru
- Jarak kamera: 6–28 unit (default 17; sebelumnya default 8 dan maksimum 14).
- Sudut elevasi kamera: 15–65 derajat (default 32).
- Sensitivitas/respons: 0,5×–3,5× (default 1,8×), memengaruhi kecepatan orbit dan kecepatan kamera mengikuti target.
- Field of view: 40–75 derajat (default 52), untuk mengatur seberapa luas area yang terlihat.
- Semua slider diterapkan langsung tanpa reload atau pembuatan ulang scene.
- Reset default mengembalikan semua nilai dan orientasi kamera.
- Tombol putar kiri/kanan kini berputar 15 derajat per tekan agar penyesuaian lebih presisi.

## Performa dan kompatibilitas
- Pengaturan disimpan di React state dan ref; loop render Three.js membaca ref tanpa memicu render React per frame.
- Tidak ada localStorage, jaringan, polling, dependency, atau penulisan Supabase baru.
- Matriks proyeksi kamera hanya diperbarui saat FOV berubah, bukan setiap frame.
- Popup dapat discroll di layar kecil dan slider memiliki area sentuh yang memadai.
- Kontrol keyboard, D-pad, pergerakan avatar, soal, skor, penyimpanan, room, dan Realtime tidak diubah.

## Pengujian
Regression tests memeriksa nilai rentang slider, live ref, perubahan jarak/elevasi, respons orbit, FOV, reset, serta layout popup mobile. CI akan menjalankan seluruh tes game/regresi, Content Pack, TypeScript, dan Production build.

## Batas validasi
Nilai default dipilih agar kamera lebih jauh dan cakupan area lebih luas. Kenyamanan sudut pandang dan sensitivitas akhir tetap perlu dicoba pada beberapa ukuran layar dan perangkat Android; pengujian kode tidak dapat menggantikan uji rasa langsung.

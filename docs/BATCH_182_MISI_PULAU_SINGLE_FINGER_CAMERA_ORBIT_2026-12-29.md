# Batch #182 — Misi Pulau: orbit kamera dengan satu jari (29 Desember 2026)

## Tujuan
Menyederhanakan kontrol kamera HP agar pemain dapat memutar sudut pandang langsung pada area permainan, tanpa wajib memakai tombol putar kamera.

## Perubahan
- Geser satu jari pada area 3D untuk mengorbit kamera secara horizontal.
- Cubit dua jari tetap mengatur jarak kamera; pergeseran titik tengah horizontal dua jari tetap memutar orbit.
- Pergerakan satu jari lebih dari 3 piksel membatalkan tap-to-move agar gesture kamera tidak meninggalkan target jalan yang tidak disengaja.
- Joystick gerak, keyboard, tap-to-move, tombol kamera aksesibel, pengaturan kamera, dan kontrol jeda tetap dipertahankan.
- Canvas menggunakan `touch-action: none` dan listener pointer dibersihkan saat teardown.
- Helper orbit mencegah nilai non-finite dan membungkus sudut agar tetap stabil; deklarasi TypeScript `.d.mts` ikut diperbarui agar pemeriksaan tipe mengenali helper baru.

## Batas perubahan
Tidak mengubah pertanyaan, sistem aktivitas, poin, penyimpanan, Supabase, multiplayer, atau aturan penyelesaian misi. Tidak mengintegrasikan mekanik pertarungan dari game HTML lain.

## Pengujian
- Unit regression helper: rotasi satu jari, pembungkusan sudut, input non-finite, dan sensitivitas tidak valid.
- Source regression: pointer satu jari, pinch zoom, touch-action, dan pembatalan tap.
- CI, TypeScript, validasi konten, Production build, serta arsip final menunggu hasil PR.
- QA browser/WebGL dan HP fisik tetap wajib dilakukan terpisah; belum diklaim selesai.

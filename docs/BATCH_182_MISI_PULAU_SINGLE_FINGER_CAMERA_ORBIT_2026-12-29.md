# Batch #182 — Misi Pulau: orbit kamera dengan satu jari (29 Desember 2026)

## Tujuan
Menyederhanakan kontrol kamera HP agar pemain dapat memutar sudut pandang langsung pada area permainan, tanpa wajib memakai tombol putar kamera.

## Perubahan
- Geser satu jari pada area 3D untuk mengorbit kamera secara horizontal.
- Cubit dua jari tetap mengatur jarak kamera; pergeseran titik tengah horizontal dua jari tetap memutar orbit.
- Pergerakan satu jari lebih dari 3 piksel membatalkan tap-to-move agar gesture kamera tidak meninggalkan target jalan yang tidak disengaja.
- Joystick gerak, keyboard, tap-to-move, tombol kamera aksesibel, pengaturan kamera, dan kontrol jeda tetap dipertahankan.
- HUD aktivitas, progres (contoh: Berburu Pecahan Bintang 1/3), pemberitahuan paket, dan feedback jawaban ditumpuk vertikal dengan jarak konsisten; tidak lagi berbagi posisi absolut sehingga teks tidak saling menutupi.
- Canvas menggunakan `touch-action: none` dan listener pointer dibersihkan saat teardown.
- Helper orbit mencegah nilai non-finite dan membungkus sudut agar tetap stabil; deklarasi TypeScript `.d.mts` ikut diperbarui agar pemeriksaan tipe mengenali helper baru.

## Batas perubahan
Tidak mengubah pertanyaan, sistem aktivitas, poin, penyimpanan, Supabase, multiplayer, atau aturan penyelesaian misi. Tidak mengintegrasikan mekanik pertarungan dari game HTML lain.

## Pengujian
- Unit regression helper: rotasi satu jari, pembungkusan sudut, input non-finite, dan sensitivitas tidak valid.
- Source regression: pointer satu jari, pinch zoom, touch-action, dan pembatalan tap.
- HUD regression: paket soal, judul/progres aktivitas, dan feedback jawaban memakai stack vertikal agar tidak tumpang tindih.
- PR #182 digabungkan ke `main` pada commit `0072768d38c9cd1d24b3c6f52c0c05a734b5033e`.
- Main CI #1386 / run `52474226204`: SUCCESS; Content Pack 4/4, game core/room protocol/regression 422/422, validator, TypeScript, dan Production build lulus.
- Code Archive #1955 / run `52474226174`: SUCCESS; artifact `18124382674`, ukuran 1.043.365 byte, SHA-256 `239e45406699024b6a733c1ab059b7d0b70514eb7c9d4dc5ff53a2b65591953b`, kedaluwarsa 29 Maret 2027.
- Deployment Production dari commit yang sama dibuat dengan ID `dpl_27Y9SUmhp2yzsqmywz89HtELGxT8`; status terakhir saat dokumentasi ini diperbarui: BUILDING (belum dinyatakan READY).
- QA browser/WebGL dan HP fisik tetap wajib dilakukan terpisah; belum diklaim selesai.

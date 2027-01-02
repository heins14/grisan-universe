# Batch #213 — Legenda Pecahan 3D Mobile HUD & Map
Tanggal: 2 Januari 2027

## Tujuan
Menata HUD, minimap, status hero, skor/timer, pause, speaker, joystick, dan tombol aksi agar proporsional pada layar HP. Ukuran desktop/tablet dan perilaku permainan yang tidak diminta tetap dipertahankan.

## Perubahan
- CSS responsif khusus layar sampai 640px; breakpoint ekstra untuk layar sangat sempit (maksimum 380px) dan landscape/layar pendek (maksimum tinggi 500px).
- Panel status hero dibuat lebih ringkas: lebar adaptif, padding, teks, HP bar, dan bar statistik diperkecil.
- Skor tim dan timer diposisikan di bawah baris atas agar tidak bertabrakan dengan status hero atau minimap.
- Tombol pause, speaker, dan minimap diperkecil; minimap memakai ukuran adaptif sekitar 50–64px pada HP.
- Toast notifikasi disesuaikan supaya tidak menutup area penting dan teks tetap terbaca.
- Joystick disesuaikan menjadi sekitar 76–92px; knob 29–36px.
- Cluster aksi disesuaikan menjadi sekitar 122–144px; attack 48–52px, ultimate 37–40px, skill 32–35px, recall 28–30px.
- Safe-area inset dipakai untuk jarak kontrol dari tepi layar pada perangkat ber-notch/home indicator.

## Batas preservasi
- Hanya CSS responsif mobile yang ditambahkan.
- Tidak mengubah markup game, handler input multi-touch, rumus gerak, combat, cooldown, AI, spawn monster, map world, kamera, quiz, multiplayer, audio, atau result adapter.
- Desktop/tablet tidak terkena media query mobile.
- Source Aethelgard tetap tidak disentuh.

## Verifikasi otomatis
Tes preservation diperbarui untuk mengizinkan hanya blok CSS mobile responsif tambahan pada file Legenda. Tes juga memeriksa breakpoint, ukuran minimap, joystick, tombol attack, dan aturan layar pendek; script gameplay tetap dibandingkan dengan pengecualian blok yang telah disetujui pada batch sebelumnya.

Status saat penulisan: menunggu CI lengkap, merge, deployment Production, dan arsip final.

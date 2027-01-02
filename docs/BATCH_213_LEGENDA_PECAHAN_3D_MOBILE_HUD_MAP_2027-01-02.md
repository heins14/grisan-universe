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
- Joystick disesuaikan menjadi sekitar 76–92px; knob 29–36px. Posisi joystick dan cluster aksi digeser masuk dari sisi kiri/kanan (sekitar 10vw) agar jarak antarkontrol lebih rapat pada HP.
- Cluster aksi disesuaikan menjadi sekitar 122–144px; attack 48–52px, ultimate 37–40px, skill 32–35px, recall 28–30px.
- Tombol pengumuman Universe disembunyikan khusus saat game Legenda Pecahan 3D aktif agar tidak menutupi tombol aksi kanan bawah; widget tetap tersedia pada halaman lain.
- Tombol mode fokus/layar penuh ditambahkan di HUD. Tombol memakai Fullscreen API, berubah menjadi tombol keluar layar penuh, dan menampilkan pemberitahuan jika browser menolak mode layar penuh.
- Safe-area inset dipakai untuk jarak kontrol dari tepi layar pada perangkat ber-notch/home indicator.

## Batas preservasi
- Perubahan game dibatasi pada CSS responsif, satu tombol fullscreen di HUD, dan handler Fullscreen API; halaman wrapper hanya menyembunyikan widget pengumuman saat slug Legenda Pecahan 3D aktif.
- Tidak mengubah rumus gerak, combat, cooldown, AI, spawn monster, map world, kamera, quiz, multiplayer, audio, atau result adapter.
- Desktop/tablet tidak terkena media query mobile.
- Source Aethelgard tetap tidak disentuh.

## Verifikasi otomatis
Tes preservation diperbarui untuk mengizinkan blok CSS mobile, markup tombol fullscreen, dan handler fullscreen yang disetujui; source lainnya tetap dibandingkan byte/struktur secara ketat. Tes memeriksa breakpoint, ukuran minimap, posisi joystick/cluster aksi, tombol attack, API fullscreen, aturan layar pendek, serta kondisi sembunyikan widget pengumuman khusus slug Legenda Pecahan 3D. CI lengkap masih harus dijalankan setelah perubahan terakhir.

Status saat penulisan: menunggu CI lengkap untuk commit akhir, merge, deployment Production, dan arsip final.

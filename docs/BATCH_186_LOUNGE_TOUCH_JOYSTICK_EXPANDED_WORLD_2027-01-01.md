# Batch #186 — Lounge Touch Joystick & Expanded World

Tanggal: 1 Januari 2027

## Tujuan
Membuat gerakan avatar Lounge lebih nyaman pada layar sentuh, memperluas ruang gerak, dan menghilangkan elemen gerbang depan yang menutupi avatar.

## Perubahan
- Menambahkan joystick virtual dengan pointer capture, pembatasan radius, dan reset saat pointer dilepas/dibatalkan.
- Input WASD/panah tetap dipertahankan; joystick hanya menambahkan sumber input gerak lokal dan tidak mengirim koordinat gerak melalui Supabase.
- Memperluas platform pulau aktif dari radius sekitar 9.2 menjadi 12.0 dan memperluas batas gerak avatar dari ±7.2 menjadi ±10.5.
- Memperluas ground dekoratif dan jalur melingkar serta menyesuaikan kamera agar ruang yang lebih lebar tetap terlihat.
- Menghapus welcome arch di foreground scene aktif karena berada di antara kamera dan avatar sehingga menutupi karakter.
- Menambahkan regression assertions untuk joystick, batas gerak, dan penghapusan arch.

## Pengujian
- Automated regression: dijalankan melalui GitHub Actions CI pada PR dan main setelah merge.
- TypeScript dan production build: dijalankan melalui pipeline CI.
- Uji perangkat nyata (sentuhan multi-perangkat, WebGL mobile, dan visual jarak pandang): belum dilakukan; perlu dicatat terpisah dan tidak diklaim lulus.

## Batasan
- Joystick menggerakkan avatar lokal pada Lounge; sinkronisasi posisi avatar antar pemain tidak ditambahkan.
- Scene lounge clubhouse discovery terpisah dari active room scene dan tidak diubah dalam batch ini.

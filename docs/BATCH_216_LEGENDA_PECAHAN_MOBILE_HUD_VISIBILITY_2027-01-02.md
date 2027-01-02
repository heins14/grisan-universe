# Batch #216 — Legenda Pecahan 3D Mobile HUD Visibility

## Latar belakang
Setelah Batch #215 memperbaiki input multitouch, ditemukan regresi tampilan pada perangkat mobile: minimap terpotong dan kontrol HUD, termasuk Focus dan Pause, tidak selalu terlihat.

## Perubahan
- Lapisan `#hud` mobile dinaikkan di atas canvas permainan dengan stacking context yang eksplisit.
- Baris Focus/Pause diposisikan fixed secara independen di kanan atas; tombol dipertahankan visible dan menerima pointer input.
- Panel minimap diposisikan fixed secara independen di bawah tombol dan ukuran canvas radar dibuat responsif agar tidak terpotong.
- Penyesuaian khusus untuk landscape pendek.
- Tidak mengubah joystick, multitouch handler, gameplay, AI, monster, kuis, skor, audio, multiplayer, result adapter, maupun sumber game lain.

## Regression coverage
- Memastikan HUD mobile berada di lapisan atas.
- Memastikan Focus/Pause visible, memiliki ukuran sentuh, dan menerima pointer events.
- Memastikan panel minimap fixed dan canvas radar tampil penuh.
- Memastikan breakpoint landscape pendek tersedia.
- Menjalankan Content Pack tests, game core/room protocol/regression tests, validasi Content Pack, TypeScript check, dan production build.

## Rilis
- PR #230: https://github.com/heins14/grisan-universe/pull/230
- Merge commit: `ec2a6d5e3d5b9b1d56a52fc50adc72842158016f`
- CI PR run: `53257970673` — sukses.
- CI main run: `53258054921` — hasil akhir menunggu saat dokumen ini dibuat.
- Vercel Production deployment: `dpl_CmNV9q87KMf5fKEoJXut2ojJn5RP`; alias `https://mini-universe.vercel.app`; status READY.
- Arsip kode awal: workflow `53258054895`, artifact `18449611286`, ukuran 1,412,558 byte, SHA-256 `baf3385670cc2eaf8ef957cae178337d3d2691780875ae1dbb199165a3f878d9`.

## Batas pengujian
Tidak ada klaim pengujian fisik di perangkat HP. Pemeriksaan layout dilakukan melalui regression assertions, sedangkan alur game dan build diperiksa oleh CI.

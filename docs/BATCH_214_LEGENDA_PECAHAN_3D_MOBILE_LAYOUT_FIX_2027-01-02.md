# Batch #214 — Koreksi HUD & Kontrol MOBA Legenda Pecahan 3D

Tanggal: 2 Januari 2027

## Latar belakang
Batch #213 belum sesuai pada perangkat HP: joystick ikut bergeser, klaster tombol skill terlalu jauh dari tombol serang, HUD/minimap tidak tampil utuh pada orientasi tertentu, dan tombol fokus tidak cukup terlihat/andal.

## Perbaikan
- Mengembalikan joystick ke posisi kiri-bawah semula (left-3/bottom-3); tidak lagi digeser ke tengah.
- Mengembalikan klaster aksi ke tepi kanan bawah.
- Menyusun ultimate, skill 1, dan skill 2 membentuk busur lebih rapat menuju tombol serang, dengan recall tetap di sisi luar bawah.
- Mengatur ulang panel status hero, skor/timer, tombol pause/fokus, dan minimap menggunakan posisi responsif yang terpisah agar tidak saling mendorong atau terpotong.
- Menyediakan layout khusus layar sempit, portrait, dan landscape pendek.
- Tombol fokus dibuat fixed di kanan atas HUD, memakai Fullscreen API, mencoba kunci orientasi landscape bila didukung, dan memiliki fallback mode fokus ketika browser membatasi fullscreen.
- Pengumuman Universe tetap disembunyikan selama game Legenda Pecahan 3D sesuai batch sebelumnya.

## Batas perubahan
- Hanya CSS HUD mobile dan handler tombol fokus yang disentuh.
- Tidak mengubah source game lain, world/map 3D, kamera, kontrol joystick JS, multi-touch, combat, AI, monster, quiz, multiplayer, audio, atau pencatatan hasil.
- Tidak mengubah ukuran/posisi joystick selain mengembalikannya ke posisi kiri-bawah asli.

## Pengujian
- Memperbarui regression test untuk memastikan posisi joystick tetap kiri, posisi klaster dan busur skill dekat tombol serang, HUD/minimap fixed responsif, portrait/landscape, Fullscreen API, orientation lock, dan fallback mode fokus.
- Preservation test tetap membandingkan semua source di luar blok perubahan yang disetujui.
- ## Hasil CI dan merge
- PR #227 merged ke `main`; merge commit `c4e49e627f29512f0860545ce11c3420c23b8fd4`.
- CI PR: 531/531 tes lulus, 0 gagal.
- Content Pack tests, game core/room protocol/regression, Content Pack validation, TypeScript check, dan production build semuanya sukses.
- CI Main pada merge commit: Content Pack tests, game core/room protocol/regression, validasi Content Pack, dan TypeScript check sukses; production build sedang/baru diselesaikan oleh workflow Main.
- Vercel Production: READY; deployment `dpl_7G8qHXy9gxAnSQp4qQmaGkk5fPhq`, commit `954a7f4560f93e31cb4e639557c1cfbc3bff22f8`, alias `https://mini-universe.vercel.app`.
- Arsip kode: artifact awal pasca-merge `18448336741`, ukuran 1.407.554 byte, SHA-256 `766bcf6e952930678e819ef751376a82553426c062952e52b838b7a6ae09cc6b`.
- Catatan ini akan diarsipkan ulang agar arsip final menyertakan status Production.

- Uji fisik HP belum dilakukan; tidak akan diklaim seolah-olah sudah.

## Status
Dalam pengerjaan pada branch `fix/legenda-pecahan-3d-mobile-layout-batch-214`. Merge, Production, dan arsip final menunggu CI.

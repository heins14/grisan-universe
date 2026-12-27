# Batch #130 — Serpentine visual contrast and Universe exploration backlog

Tanggal: 27 Desember 2026  
Branch: `fix/serpentine-visual-contrast-batch-130`  
Base: `eb9f2b56bc7f242acb689fcae0112f4e28c39d2c`  
Status: merged ke main dan dirilis ke Vercel Production.

## Bukti dan akar masalah visual

Screenshot pengguna pada `/games/serpentine-3d.html` memperlihatkan arena taman nyaris putih, pohon terlihat seperti dua bola mint bertumpuk, dan batas permainan kurang tegas. Pemeriksaan source menemukan scene memang menggunakan Canvas + Three.js/WebGL; bukan sekadar layer HTML. Namun:
- Hemisphere light bernilai 1.65 dan directional light 2.15, kombinasi terlalu kuat untuk palet material terang dan membuat detail/warna kehilangan kontras.
- Tajuk pohon taman tersusun dari dua SphereGeometry halus yang menghasilkan siluet seperti bola bertumpuk.
- Palet taman dan salju belum cukup dibedakan pada permukaan arena.

## Perubahan Batch #130

- Mengaktifkan ACES Filmic tone mapping dengan exposure 1.05 dan menurunkan intensitas lampu utama agar warna material tidak wash-out.
- Menggelapkan dan menjenuhkan palet taman: ground hijau, arena hijau lebih terang namun berbeda jelas; salju memakai ground biru-es dan arena es biru.
- Mengganti tajuk taman dari dua bola halus menjadi gugus dedaunan low-poly berlapis dengan variasi hijau.
- Mempertahankan model ular, apel, arena 21×21, kontrol keyboard/joystick, kuis, skor, collision, pause/restart, dan local-only. Tidak ada perubahan Supabase, database, Auth, reward, atau katalog.

## Regression tests

Ditambahkan tes untuk:
- Palet taman dan salju yang berbeda.
- Tajuk pohon low-poly, bukan dua bola halus bertumpuk.
- Tone mapping dan batas intensitas lampu.
- Tes gameplay/kuis/score/controls lama tetap dijalankan oleh `npm run test:games`.

## Backlog UX Universe — usulan pengguna

Disimpan untuk batch terpisah setelah fondasi visual dan alur room stabil:
1. Katalog game berbentuk dropdown ringkas agar tidak menutupi dunia Lounge.
2. Peta eksplorasi 3D berisi pulau-pulau yang mewakili tiap game. Bentuk pulau, warna, ikon, dan animasi sederhana harus merepresentasikan tema/game terkait; bukan kartu datar atau pulau generik.
3. Room / ajakan bermain bersama ditampilkan jelas di area atas sebagai aktivitas sosial utama Universe, dengan alur: pilih game → buat/gabung room → mulai permainan. Solo tetap tersedia di halaman game, tidak dipaksa menjadi alur room.
4. Katalog 3D hanya dibuat setelah tes navigasi, responsive, akses keyboard/touch, dan room create/join/start lulus; harus ada fallback yang ringan dan tidak menghalangi game.

## Hasil verifikasi kode

- PR #129 merged ke main pada commit `3a30f8fcd5b39f35e06f0377ac6c47877e369e29`.
- PR CI #52080567011 SUCCESS: Content Pack 4/4; game/core/room/regression **337/337**; validation, TypeScript, Production build lulus.
- Main CI #52080694175 SUCCESS dengan hasil yang sama: 337/337 game/regression dan 4/4 Content Pack.
- Tidak ada perubahan migration, database, Supabase, Edge Function, Auth, room protocol, atau reward.

## Rilis Production

- Vercel Production deployment `dpl_2fB9obp4MzkZRXXFJZJzWPSNBtCe` READY untuk commit `3a30f8fcd5b39f35e06f0377ac6c47877e369e29`.
- Alias Production `https://mini-universe.vercel.app` terpasang; tidak ada Preview deployment.
- Smoke fetch `/games/serpentine-3d.html` dan `/lounge`: HTTP 200. HTML live memuat perubahan tone mapping, palet tema, dan tajuk low-poly.
- Runtime error/fatal logs pada deployment dalam jendela pemeriksaan 15 menit: tidak ditemukan.

## Code Archive

- Code Archive run #52080694239 SUCCESS; artifact `17964039425`, 862.694 byte, SHA-256 `476be2ce7e4b0b1df1b43ae47069659fe0c819944da2e380430e38aff9a29478`.

## Batas verifikasi

CI source tests, TypeScript, build, Production deploy, dan HTTP smoke fetch sudah lulus. Namun smoke fetch tidak merender WebGL. Screenshot desktop/HP, uji browser nyata, dan perbandingan visual tema taman/salju tetap pending; belum boleh diklaim sebagai lulus.

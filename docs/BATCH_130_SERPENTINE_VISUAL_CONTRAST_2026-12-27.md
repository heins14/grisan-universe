# Batch #130 — Serpentine visual contrast and Universe exploration backlog

Tanggal: 27 Desember 2026  
Branch: `fix/serpentine-visual-contrast-batch-130`  
Base: `eb9f2b56bc7f242acb689fcae0112f4e28c39d2c`  
Status: implementasi diajukan untuk CI; belum dirilis ke Production.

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

## Batas verifikasi

Perubahan ini belum membuktikan hasil visual pada browser pengguna. CI source test, TypeScript, dan Production build harus lulus dahulu. Screenshot desktop/HP, uji browser nyata, serta perbandingan tema taman/salju tetap pending sampai visual benar-benar diperiksa.

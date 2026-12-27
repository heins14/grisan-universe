# Batch #128 — Fallback gameplay Circuit tanpa WebGL

Tanggal: 27 Desember 2026  
PR: [#127](https://github.com/heins14/grisan-universe/pull/127)  
Merge commit: `0d8d1adbcd51b6e723688555e69f07fbe2102df2`  
Status: merged dan dirilis ke Vercel Production.

## Temuan

Saat Three.js gagal membuat WebGL renderer, halaman hanya menampilkan pesan bahwa tampilan 3D tidak tersedia. Gerbang soal dan callback finish bergantung pada loop animasi Three.js, sehingga attempt tidak dapat dituntaskan di browser/perangkat tersebut.

## Perbaikan

- Menambahkan lintasan 2D sederhana sebagai fallback.
- Kart pemain menunjukkan lajur yang sedang dipilih; hingga lima pemain room dapat ditampilkan sebagai kart sederhana.
- Pemain membuka pos soal secara manual melalui tombol fallback. Callback memakai ronde soal aktif dari server, sehingga recovery tidak memulai dari ronde yang salah.
- Tombol finish hanya tampil setelah finish gate gameplay utama aktif; tombol meneruskan ke callback finish yang sudah ada.
- Tombol pos soal menghormati state pause/stopped.
- Tidak menambah API, tabel, migration, Realtime channel, polling, dependency, atau beban tulis Supabase.
- Jalur Three.js normal dan aturan soal/reward/room tidak diubah.

## Pengujian kode

- PR CI run #52078068311: Content Pack 4/4, game/regression 332/332, validation, TypeScript, dan Production build lulus.
- Main CI run #52078178907: Content Pack 4/4, game/regression 332/332, validation, TypeScript, dan Production build lulus.
- Regression test fallback ditambahkan ke `npm run test:games` dalam `scripts/racing-webgl-fallback.test.mjs`.

## Rilis Production

- Vercel Production deployment: `dpl_FmVy7N6raJU2p5eX6zzzFytcXtJN`, READY untuk commit `0d8d1adbcd51b6e723688555e69f07fbe2102df2`.
- Alias: `https://mini-universe.vercel.app`.
- Smoke fetch `/racing`, `/lounge`, `/games`: HTTP 200.
- Runtime error scan 15 menit pada route tersebut: tidak ditemukan runtime errors.
- Tidak ada Preview deployment.
- Tidak ada Supabase migration, Edge Function, atau perubahan database.

## Code Archive

- Code Archive #52078178910 SUCCESS untuk merge commit `0d8d1ad`; artifact `17963127832`, 856.156 byte, SHA-256 `70759e96a87f11efea389647cf50f5559ed4245a7a4912c681b2d37382c68c53`.

## Batas verifikasi

- Belum ada uji visual nyata dengan WebGL dinonaktifkan atau perangkat yang tidak mendukung WebGL.
- Belum ada browser E2E dua akun/perangkat untuk room.
- CI menguji kontrak source, TypeScript, dan build; bukan bukti bahwa interaksi visual fallback telah diverifikasi langsung di perangkat.

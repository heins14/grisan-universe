# Batch #208 — Ular Pecahan Fraction.io: progres bersama di Lounge
Tanggal: 2 Januari 2027

## Tujuan
Menambahkan Ular Pecahan — Fraction.io ke pilihan room Lounge dengan pola shared-progress Batch #205–#207. Setiap anggota tetap menjalankan arena lokal Fraction.io; papan room menampilkan skor dan jumlah soal pecahan benar milik peserta lain.

## Batas perubahan
- File game asli `public/games/ular-pecahan-fraction-io.html` tidak diubah.
- Arena canvas, AI ular, joystick, keyboard, boost, 2X Grow, Ghost, bank soal pecahan, HUD, dan alur mulai/game over/main lagi tetap menjadi milik game asli.
- Integrasi dilakukan dari wrapper Grisan Universe melalui `room-game-sync-bridge.js` dan adapter eksternal `runner-room-progress-adapter.js`.
- Adapter membaca skor HUD dan perubahan nomor soal. Setiap perpindahan soal dihitung sebagai satu jawaban benar; saat game over, angka final benar dari HUD dipakai untuk menyelaraskan progres.
- Tidak ada posisi ular, arah, tabrakan, AI, ubin jawaban, atau arena yang disinkronkan lintas perangkat.

## Implementasi
- Menambahkan `roomHref` Fraction.io pada katalog Universe dan entri pada `lib/games/room-catalog.json`.
- Menambahkan slug Fraction.io ke pilihan mulai room di Lounge, wrapper game, Edge Function `racing-lobby`, dan constraint/RPC pembuatan room.
- Room tetap menggunakan kapasitas yang sudah ada, 2–15 pemain.
- Validasi wrapper menerima progres 0–500; label papan room menampilkan skor dan “Pecahan benar”.
- Migration baru hanya memperluas allowlist slug dan mempertahankan guard `active_solo_attempt`, guard keanggotaan room, validasi kode room, dan batas kelas.
- Registry hasil game `universe_games` tidak diubah karena Fraction.io sudah terdaftar sebagai game aktif.
- Tidak menambah polling database atau penyimpanan per-soal. Hasil akhir tetap mengikuti native result adapter dan alur pencatatan yang sudah ada.

## Pengujian yang ditambahkan
- Room catalog dan katalog Hub/Lounge harus sinkron.
- Adapter VM memverifikasi status siap/bermain/selesai, skor, progres jawaban benar, dan wrap soal dari 16 kembali ke 1.
- Integration assertions memverifikasi katalog, Lounge, wrapper, Edge Function, dan migration.
- Regression assertion memastikan HTML asli Fraction.io tidak memuat adapter room atau bridge.
- CI wajib menjalankan seluruh game tests, Content Pack tests/validation, TypeScript, production build, Supabase Functions CI, serta Database Migration CI pada database lokal kosong.

## Status deployment
Menunggu CI PR. Migration dan Edge Function belum diterapkan ke Supabase produksi; Vercel production belum di-deploy.

## Batas multiplayer
Fraction.io dalam room adalah **shared live progress**, bukan satu arena multiplayer. Pemain saling melihat skor dan jawaban benar, tetapi ular, AI, arena, tile, dan collision tetap berjalan terpisah di perangkat masing-masing.

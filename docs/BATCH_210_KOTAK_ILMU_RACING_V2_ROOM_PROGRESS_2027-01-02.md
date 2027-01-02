# Batch #210 — Kotak Ilmu Racing 3D V2: shared progress di Lounge
Tanggal: 2 Januari 2027

## Tujuan
Menambahkan Kotak Ilmu Racing 3D — Versi 2 ke alur room Lounge yang sudah digunakan game HTML lain. Pola dibuat ringan: host memulai ronde bersama, setiap pemain mengendalikan balapannya sendiri, dan papan room menampilkan progres masing-masing.

## Batas perubahan
- File asli `public/games/kotak-ilmu-racing-3d-v2.html` tidak diubah.
- Track, karakter, kamera, kontrol sentuh/keyboard, nitro, kuis, lap, bot, audio, pause, hasil, dan tombol main ulang tetap mengikuti game asli.
- Integrasi hanya menambahkan adapter eksternal yang membaca HUD yang sudah tersedia.
- Data bersama: skor, koin, checkpoint kuis (0–5), dan status siap/bermain/jeda/selesai.
- Posisi kart, lintasan, bot, tabrakan, dan jawaban kuis tidak disinkronkan lintas perangkat. Ini shared-progress, bukan satu balapan fisik yang sama.

## Implementasi
- Tambah `roomHref` pada katalog Universe dan pilihan game room Lounge.
- Tambah slug pada allowlist Edge Function `racing-lobby` dan wrapper game menggunakan bridge room yang sudah ada.
- Adapter `runner-room-progress-adapter.js` membaca `hud-score`, `hud-coins`, `hud-quiz-pos`, serta overlay `select-screen`, `pause-screen`, dan `result-screen`.
- Label progres pada papan room menggunakan “Pos Kuis”.
- Result adapter Universe yang sudah tersedia tetap dipakai; tidak menambah alur simpan hasil baru atau polling database.
- Migration memperluas constraint room dan RPC `create_racing_room`; guard `active_solo_attempt`, lock host, guard keanggotaan room, validasi kelas/kode room, dan hak `service_role` tetap dipertahankan.

## Pengujian
- Adapter VM: status ready/playing/paused/finished, skor, koin, checkpoint kuis.
- Integration regression: katalog, Lounge, lobby, migration, wrapper, serta keberadaan HUD asli.
- Source-preservation test: game HTML asli tidak memuat bridge atau adapter.
- CI wajib: seluruh game/regression tests, Content Pack tests/validation, TypeScript, production build, Supabase Functions CI, dan Database Migration CI pada database kosong.

## Batas multiplayer
Semua pemain masuk ke ronde yang dimulai bersama, tetapi masing-masing memainkan balapan lokal sendiri. Papan room membandingkan progres, bukan posisi kart atau hasil simulasi lintasan yang sama.

## Status deployment
Menunggu CI PR. Migration dan Edge Function belum diterapkan ke Supabase produksi; Vercel production belum di-deploy.

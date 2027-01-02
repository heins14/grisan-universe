# Batch #211 — Kotak Ilmu Racing 3D V1: shared progress di Lounge
Tanggal: 2 Januari 2027

## Tujuan
Membuka pilihan room Lounge untuk Kotak Ilmu Racing 3D Versi 1 dengan pola integrasi yang sama seperti V2. Ronde dimulai bersama, setiap pemain mengendalikan balapan lokalnya, dan papan room memperlihatkan progres tiap pemain.

## Batas perubahan
- File asli `public/games/kotak-ilmu-racing-3d.html` tidak diubah.
- Track, karakter, kamera, kontrol sentuh/keyboard, nitro, kuis, lap, bot, audio, pause, hasil, dan tombol main ulang tetap mengikuti game asli.
- Adapter eksternal membaca HUD yang sudah ada: `hud-score`, `hud-coins`, `hud-quiz-pos`, `select-screen`, `pause-screen`, dan `result-screen`.
- Data room yang dibagikan: skor, koin, checkpoint kuis (0–5), dan status siap/bermain/jeda/selesai.
- Posisi kart, lintasan, bot, tabrakan, dan jawaban kuis tidak disinkronkan lintas perangkat.

## Implementasi
- Tambah `roomHref` pada katalog Universe dan pilihan game room Lounge.
- Tambah slug pada katalog room, allowlist `racing-lobby`, wrapper game, dan validasi event room.
- Gunakan adapter progres yang sudah ada; tidak menambah tabel, polling database, atau mekanisme simpan hasil baru.
- Migration memperluas constraint room dan RPC `create_racing_room` sambil mempertahankan guard `active_solo_attempt`, `already_in_room`, advisory lock, validasi room code/kelas, dan grant `service_role`.
- Versi 1 dan versi 2 tetap menjadi entri terpisah dan masing-masing mempertahankan file game aslinya.

## Pengujian
- Adapter VM: status ready/playing/paused/finished, skor, koin, checkpoint kuis.
- Integration regression: katalog Universe, room catalog, Lounge, lobby, migration, wrapper, dan HUD asli.
- Source-preservation test: HTML game V1 tidak memuat bridge atau adapter.
- CI wajib: seluruh game/regression tests, Content Pack tests/validation, TypeScript, production build, Supabase Functions CI, dan Database Migration CI pada database kosong.

## Batas multiplayer
Pemain bergabung dan memulai ronde bersama, tetapi masing-masing menjalankan balapan lokal. Papan room membandingkan progres, bukan menyatukan posisi kart atau simulasi lintasan.

## Status
Menunggu CI PR. Migration dan Edge Function belum diterapkan ke Supabase produksi; Vercel production belum di-deploy.

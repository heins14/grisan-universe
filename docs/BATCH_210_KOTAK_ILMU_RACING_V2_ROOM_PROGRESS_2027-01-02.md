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

## Hasil pengujian
- Mini Universe CI PR dan main: **527/527 game, room protocol, dan regression tests lulus**.
- Content Pack tests dan validation: lulus.
- TypeScript check dan production build: lulus.
- Supabase Functions CI PR dan main: lulus, termasuk type-check `racing-lobby`.
- Database Migration CI PR dan main: seluruh migration diterapkan pada database lokal kosong dan Universe lifecycle transactions lulus.
- PR #223 merged ke `main` melalui squash merge.

## Status deployment
- Commit produksi: `226325a593f99b8e7974596f729a1910575364a8`.
- Supabase migration tercatat sebagai `enable_kotak_ilmu_racing_v2_rooms`, versi remote `20270102020026`.
- Verifikasi SQL produksi: constraint room dan RPC memuat slug `kotak-ilmu-racing-v2`; guard `active_solo_attempt` tetap aktif; registry game tetap aktif.
- Edge Function `racing-lobby`: **ACTIVE v25**, JWT verification tetap aktif.
- Vercel production: **READY**, deployment `dpl_E19pWg2QsDKN27bzaAHvck9nKpKY`, URL `https://grisan-universe-oqpz70uti-heins14-6684.vercel.app`, alias `mini-universe.vercel.app` terpasang.
- Uji build dan CI otomatis lulus. Uji interaksi browser/perangkat dan sesi room lintas perangkat belum dilakukan.

## Arsip kode
- Code Archive run: `53232880807`.
- Artifact ID: `18438976814`; ukuran 1.399.288 byte.
- SHA-256: `4f7681140f515a4dc7b91e08747cc6d59adedf4d9f5287d7e658049d938e4309`.
- Berlaku sampai 2 April 2027.
- [Workflow arsip Batch #210](https://github.com/heins14/grisan-universe/actions/runs/53232880807).

# Batch #209 — Tantangan Ingatan 3D: progres bersama di Lounge
Tanggal: 2 Januari 2027

## Tujuan
Membawa Tantangan Ingatan 3D ke room Lounge dengan pola shared-progress yang sama dengan batch sebelumnya. Setiap pemain tetap bermain pada papan kartu lokalnya sendiri; room hanya memperlihatkan pasangan yang ditemukan, jumlah langkah, waktu, dan status.

## Batas perubahan
- File asli `public/games/tantangan-ingatan.html` dan core `public/games/tantangan-ingatan-core.mjs` tidak diubah.
- Papan 3D, enam pasangan, isi kartu, aturan pencocokan, animasi, timer, restart, dan tombol main lagi tetap mengikuti game asli.
- Integrasi menggunakan bridge dan adapter eksternal `runner-room-progress-adapter.js`.
- Adapter membaca HUD: pasangan `0/6`, langkah, waktu `mm:ss`, serta overlay mulai/selesai.
- Nilai yang dibagikan: pasangan (0–6), langkah, waktu berjalan dalam detik, dan status siap/bermain/selesai.
- Tidak ada kartu, urutan deck, posisi papan, pilihan kartu, atau state cocok/tidak cocok yang disinkronkan lintas perangkat.

## Implementasi
- Katalog Universe diberi `roomHref` dan `launchMode: both`.
- Room catalog Lounge, UI pemilihan game, alur start room, wrapper game, dan allowlist Edge Function `racing-lobby` ditambah slug `tantangan-ingatan`.
- Wrapper menampilkan “Pasangan x/6”, “Langkah”, dan waktu; panel diletakkan di bawah HUD atas agar tidak menutupi statistik game.
- Native result adapter untuk Tantangan Ingatan sudah tersedia. Sesi tetap menggunakan pencatatan hasil yang ada; registry `universe_games` produksi sudah aktif dan tidak memerlukan row baru.
- Migration baru memperluas constraint slug room dan RPC `create_racing_room`, sambil mempertahankan validasi kode room/kelas, lock host, guard keanggotaan room, guard `active_solo_attempt`, serta hak akses `service_role`.
- Tidak ada polling database baru atau penyimpanan per-kartu.

## Pengujian
- Adapter VM memverifikasi status siap/bermain/selesai, pasangan, langkah, dan parsing waktu.
- Integration tests memeriksa katalog, Lounge, wrapper, Edge Function, migration, dan alur shared room.
- Regression test memastikan HTML game asli tidak memuat bridge atau adapter.
- CI penuh wajib meliputi game/regression tests, Content Pack tests/validation, TypeScript, production build, Supabase Functions CI, serta Database Migration CI pada database lokal kosong.

## Batas multiplayer
Tantangan Ingatan di room adalah **shared progress**, bukan satu papan memory multiplayer. Pemain saling melihat jumlah pasangan, langkah, waktu, dan status, tetapi kartu dan aksi memilih kartu tetap terpisah di setiap perangkat.

## Hasil pengujian
- Mini Universe CI PR dan main: **524/524 game/regression tests lulus**, Content Pack tests dan validation lulus, TypeScript check lulus, production build lulus.
- Supabase Functions CI PR dan main: lulus; type-check `racing-lobby` lulus.
- Database Migration CI PR dan main: seluruh migration berhasil diterapkan pada database lokal kosong; lifecycle integration tests lulus.
- PR #222 dan seluruh tiga CI utama pada main commit `70be63d8aef05f4c367d673e9a33d6a7dea3def0` berhasil.

## Status deployment
- PR #222 digabung ke `main` melalui squash merge: commit `70be63d8aef05f4c367d673e9a33d6a7dea3def0`.
- Supabase migration tercatat sebagai `enable_tantangan_ingatan_rooms`, versi remote `20270102014939`.
- Verifikasi SQL produksi: constraint room memuat slug Tantangan Ingatan, guard `active_solo_attempt` tetap ada, dan registry `universe_games` Tantangan Ingatan tetap aktif.
- Edge Function `racing-lobby`: **ACTIVE v24**, JWT verification tetap aktif.
- Vercel production: **READY**, deployment `dpl_A5ykrrDhQ4Hap5GaYE64FyJke4Fq`, URL `https://grisan-universe-c1pm4hvvc-heins14-6684.vercel.app`, alias `mini-universe.vercel.app` terpasang.
- Build produksi mengompilasi route Lounge dan Hub Tantangan Ingatan. Uji browser/perangkat langsung belum dilakukan.

## Arsip kode
- GitHub Actions Code Archive run: `53231787310`.
- Artifact ID: `18437474601`; ukuran 1.397.606 byte.
- SHA-256: `06b90de648227a501dc69d34d0f10985151c2b75147bf2fb4769d0a7f58afc37`.
- Berlaku sampai 2 April 2027.
- [Workflow arsip Batch #209](https://github.com/heins14/grisan-universe/actions/runs/53231787310).

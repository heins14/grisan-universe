# Batch #139 — Rekonsiliasi status lifecycle Grisan Circuit

Tanggal: 27 Desember 2026
Branch: `docs/circuit-batch-123-production-reconciliation-139`
Jenis: audit read-only dan dokumentasi; tanpa perubahan runtime/database.

## Tujuan

Memastikan apakah tiga temuan P1 Batch #122 masih terbuka atau sudah diperbaiki oleh pekerjaan berikutnya, lalu menyelaraskan status dokumentasi dengan implementasi dan Production.

## Hasil audit

Ketiga temuan P1 sudah ditangani pada Batch #123 / PR #119:

1. **Recovery Solo setelah reload atau respons start hilang:** aksi `start` memeriksa attempt aktif sebelum memeriksa status aktif katalog, mengembalikan attempt practice yang sama, dan membangun proyeksi publik melalui `buildAttemptRecovery`. RPC `start_racing_practice_attempt` menggunakan advisory lock per pemain dan mengembalikan attempt aktif yang sudah ada, bukan membuat duplikat.
2. **Reconnect room setelah game dinonaktifkan:** Edge Function `start_room` hanya memeriksa `requireActiveCircuit` saat room masih `waiting`. Untuk room `starting/racing`, ia memulihkan sesi dari membership dan attempt tersimpan.
3. **Konflik Solo vs join/start room:** `join_racing_room` menolak pemain dengan active Solo practice; create room juga memeriksa active Solo host. `start_racing_room` tetap menjadi validasi akhir roster.

## Verifikasi terhadap Production

- Supabase Production mencatat migration `20261226233627_20261227010000_serialize_circuit_solo_and_room_lifecycle`.
- Definisi SQL Production diverifikasi read-only untuk `start_racing_practice_attempt`, `join_racing_room`, dan `start_racing_room`.
- Edge Function `racing-game` Production v27 cocok byte-for-byte dengan `supabase/functions/racing-game/index.ts` pada `main`.
- Edge Function `racing-lobby` Production v19 cocok byte-for-byte dengan `supabase/functions/racing-lobby/index.ts` pada `main`.
- Tabel dan function inspection tidak mengubah data atau schema.

## Tes dan arsip Batch #123

- Regression suites tersedia: `scripts/racing-attempt-recovery.test.mjs` dan `scripts/racing-room-lifecycle.test.mjs`.
- CI PR Batch #123: 312/312 game/regression tests, Content Pack tests 4/4, validasi Content Pack, TypeScript check, dan Production build lulus.
- Supabase Functions CI lulus.
- Database Migration CI lulus: clean migration reset dan transaksi integrasi lifecycle Solo/room.
- Code Archive [#52025677564](https://github.com/heins14/grisan-universe/actions/runs/52025677564) SUCCESS; artifact `17942680230`, 841.106 byte, SHA-256 `ea0d3da1e69da4c13f5179b047ad8192882896447620e8c69e86ba5f3ba5bbea`, retensi sampai 26 Maret 2027.

## Batas dan pekerjaan berikutnya

- Tidak ada perubahan runtime/database/Production pada Batch #139.
- Tidak ada bukti browser E2E dua akun/perangkat, uji reconnect Realtime nyata, visual WebGL lintas perangkat, atau load test 15 pemain. Ini tetap pekerjaan QA, bukan alasan mengulang perbaikan lifecycle yang sudah ada.
- Sisa audit P2 Batch #122: sinkronisasi waktu finish vs gerbang visual, fallback ketika WebGL gagal, dan pengukuran frekuensi broadcast. Audit cakupan Misi Pulau, HTML games, Lounge, admin/profil, katalog, dan leaderboard juga tetap berlanjut.
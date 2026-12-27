# Batch #142 — Active Room Clubhouse Integration (28 Desember 2026)

## Tujuan
Menyamakan ruang aktif (room setelah pemain masuk) dengan art direction Sunny Garden Clubhouse dari halaman discovery, tanpa mengubah alur room, gerak avatar, atau tindakan memulai game.

## Perubahan kode
- `app/components/three-world-scene.tsx`:
  - Menyamakan palet langit, kabut, rumput, ivory, navy, turquoise, honey, coral, dan kayu dengan scene discovery.
  - Menambah facade clubhouse dan jendela; trophy wall/podium; Room Board; kiosk chat; welcome arch; sofa samping; ring plaza.
  - Mempertahankan dua portal fisik; portal masuk kini turquoise.
  - Mengubah renderer menjadi antialias off dan pixel ratio cap 1.1 mobile / 1.25 desktop.
  - Menambahkan pause render saat tab tersembunyi, cleanup listener, dan guard ukuran viewport awal.
  - Geometry/material tetap dilepas saat unmount melalui traversal scene.
- `app/lounge/room.tsx`: petunjuk portal diselaraskan ke warna turquoise.
- `scripts/lounge-visual-blueprint.test.mjs`: menambah regression contract untuk landmark ruang aktif, render budget, visibility lifecycle, gerak avatar, portal entry, dan sinkronisasi avatar pemain.

## Alur yang wajib tetap utuh
- Auth dan profile lookup.
- Snapshot room, roster/presence, chat ephemeral, Hall of Fame.
- Gerak avatar WASD/panah dan kontrol pointer/touch.
- Host start untuk Circuit, Misi Pulau, dan Hub Games.
- Enter portal (E/klik dekat portal turquoise), leave, dan reconnect.
- Tidak ada perubahan ke room lifecycle, scoring, result semantics, atau database.

## QA
- Mini Universe CI #52182103352 SUCCESS pada commit code `a373d16c3e630682d0893ad3830a34edba8ff16f`: 349/349 game/regression tests, Content Pack tests 4/4, Content Pack validation, TypeScript check, dan Production build lulus.
- Headless/unit/source-contract test tidak menggantikan screenshot browser desktop/mobile atau tes GPU fisik.
- E2E dua akun dan load test 15 pemain belum diklaim.
- Hub Games masih menggunakan sesi individual setelah launch signal; batch ini tidak menambah shared gameplay state.

## Deployment dan arsip sebelumnya
- Batch #141 sudah Production READY pada commit `1893202ef3fc52724a43e0af0b77c8a36f7b529d`, alias `mini-universe.vercel.app`.
- Edge Function `racing-lobby` sudah v20 ACTIVE; `verify_jwt=false` dipertahankan; query list memfilter allowlist dan membatasi 15 room.
- Code Archive Batch #141: run `52181489364`, artifact `18003583782`, size 901,563 bytes, SHA-256 `2a61d8356a406f28ce7c246b69517e3e37c44952608914668cf38098c6d2af14`, expires 2027-03-27T22:30:33Z.
- Batch #142 merged ke main pada commit `5e9a92082e13fb26b1a5e2a798b3f3c2a2d06310`; main CI #52182246221 SUCCESS (349/349 tests, Content Pack 4/4, validation, TypeScript, Production build).
- Vercel Production READY: deployment `dpl_9AwgFfh5YxnD8xWCfm7c4K2kKrwK`, commit `5e9a92082e13fb26b1a5e2a798b3f3c2a2d06310`, alias `mini-universe.vercel.app`.
- Code Archive Batch #142: run `52182246195`, artifact `18004568164`, size 904,894 bytes, SHA-256 `7d46eafc6d2b839134c55433a31aeedf1b3b2c3fe7ec616f128f240f7cbac4a7`, expires `2027-03-27T22:36:56Z`.

## Batasan
- UI chat, roster, dan leaderboard tetap React overlay; geometri fisik adalah anchor lingkungan, bukan teks dinamis yang dibakar ke texture.
- Scene discovery dan active room memakai implementasi terpisah tetapi palet/landmark yang diselaraskan. Refactor ke scene builder bersama tidak dilakukan agar risiko regresi avatar dan portal tetap rendah.

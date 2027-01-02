# Batch #205 — Room game synchronization bridge

Tanggal: 2 Januari 2027

## Tujuan
Menyiapkan jalur sinkronisasi room lintas perangkat yang dapat dipakai adapter game, tanpa mengubah HTML asli, visual, kontrol, level, atau mekanik permainan. Batch ini melengkapi room start signal yang sudah ada dengan relay event per-room dan per-match.

## Implementasi
- `public/games/room-game-sync-bridge.js` mengekspos API `window.GrisanUniverseRoom` di dalam iframe:
  - `getContext()`
  - `on(eventType, callback)`
  - `send(eventType, data)`
- `app/games/play/[slug]/page.tsx` menghubungkan iframe ke private Realtime topic `racing-room:<roomId>`, meneruskan event yang berasal dari iframe yang tepat, dan membatasi event ke room/match/game yang sedang aktif.
- `supabase/functions/racing-lobby/index.ts` menambahkan action `broadcast_game_event`. Server memverifikasi identitas login, keanggotaan room, game allowlist, active match, jenis event, batas payload, dan rate limit sebelum mengirim Broadcast menggunakan `httpSend()`.
- `supabase/functions/_shared/room-game-protocol.mjs` menjadi validator protokol bersama.
- `public/games/universe-result-bridge.js` otomatis mengirim sinyal `player_finished` ketika ronde mengirim hasil.
- Bridge room mengirim `player_ready` setelah menerima konteks room yang valid.

## Jenis event
- `player_action`: aksi gameplay yang telah dinormalisasi oleh adapter game.
- `state_snapshot`: snapshot yang hanya boleh dikirim host.
- `player_ready`: pemain siap menerima sinkronisasi.
- `player_finished`: pemain menyelesaikan ronde.

Setiap event membawa roomId, matchId, gameSlug, senderId, eventId, sequence, dan payload. Payload dibatasi 4 KB. Server menolak room/match lama, pengirim yang bukan anggota room, game di luar allowlist, snapshot non-host, dan pengiriman terlalu cepat.

## Batas implementasi yang harus tetap jelas
- Bridge dan relay telah tersedia, tetapi belum ada adapter gameplay khusus untuk memetakan posisi/gerakan/aksi internal setiap game ke event `player_action` dan `state_snapshot`.
- Karena itu, batch ini **belum mengubah Dikejar Macan atau Charlie Sirkus menjadi gameplay multiplayer penuh**. Keduanya baru berbagi sinyal siap dan selesai melalui room; ronde permainan masih berjalan lokal pada perangkat masing-masing.
- Grisan Circuit dan Misi Pulau tetap memakai jalur sinkronisasi khusus yang sudah ada.
- Game lain tetap solo/lokal sampai adapter gameplay masing-masing benar-benar tersedia dan diuji. Katalog room tidak diperluas hanya untuk menampilkan pilihan palsu.
- Hasil tiap pemain tetap dicatat melalui jalur hasil biasa. Broadcast tidak menjadi sumber skor atau poin.

## Pengujian
- Unit test protokol: UUID, room/match identity, event allowlist, host-only snapshot, sequence, payload type, payload size.
- VM tests iframe bridge: origin/source validation, context binding, send sequence, event filtering.
- Integration contract tests: wrapper checks iframe source and room/match; Edge Function checks membership, active match, game allowlist, payload validator, rate limit, and server broadcast.
- Result bridge test: completion also emits a room finish event.
- Full regression, TypeScript, content-pack validation, production build, Supabase function CI, and database migration CI are required before merge.

## Hasil verifikasi produksi
- PR #218 merged ke main.
- Merge commit: f846da5a7f842f747e78c6d474908dbfcfb9441c.
- Mini Universe CI: sukses; 507/507 tests lulus, 0 gagal; Content Pack tests, Content Pack validation, TypeScript, dan production build lulus.
- Supabase Functions CI: sukses; type-check racing lobby dan fungsi lain lulus.
- Supabase Edge Function racing-lobby: ACTIVE, version 21, JWT verification aktif.
- Vercel production deployment: dpl_2QYW1xCimP7WV2fcHUX5HF5jSBxK, READY, commit sesuai merge commit, alias mini-universe.vercel.app terpasang.
- Code archive artifact: 18435585209, ukuran 1.386.624 byte, SHA-256 0854f7a295359a8e065c04306f277afcd616d8ec4f4e6f6f19ab2e32a96b7b6c, tersedia sampai 2 April 2027.
- Archive workflow: https://github.com/heins14/grisan-universe/actions/runs/53223646384.

Jangan mengklaim multiplayer lintas perangkat penuh untuk game yang belum memakai adapter gameplay. Batch ini menyediakan jalur relay dan sinyal kesiapan/selesai; adapter state/aksi per game tetap menjadi pekerjaan berikutnya.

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

## Produksi dan arsip
Belum dianggap selesai sampai PR CI lulus, Edge Function versi baru aktif, production deployment READY, dan code archive artifact terverifikasi. Jangan mengklaim multiplayer lintas perangkat untuk game yang belum memakai adapter gameplay.

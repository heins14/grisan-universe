# Batch #140 — Audit Sinkronisasi Multiplayer & Room Lounge

Tanggal: 27 Desember 2026
Jenis: audit source dan Production read-only; dokumentasi saja.

## Ruang lingkup

- Room creation/join/leave/host handoff, readiness, status transition, dan expiry.
- Private Realtime Broadcast/Presence, invalidasi snapshot, dan reconnect.
- Grisan Circuit peer movement dan hasil.
- Misi Pulau Room movement/finish synchronization.
- Hub Games room start, iframe bridge, session/result persistence.
- Lounge room list, online indicator, dan chat.

## Yang sudah terpasang dan diverifikasi

1. `racing_rooms` dan `racing_room_players` dikelola server-side; RLS membatasi metadata/membership dan private room channel untuk anggota room.
2. Database Production memiliki trigger `racing_room_players_broadcast_changes` dan `racing_rooms_broadcast_changes`; fungsi `broadcast_racing_room_changes` mengirim invalidasi `room_changed` ke topik room, bukan menaruh snapshot besar di payload.
3. Edge Function `racing-lobby` v19 membangun snapshot authoritative room dari room, member, profile, race attempt, dan hasil Misi Pulau. `racing-game` v27 melayani lifecycle Circuit.
4. Membership punya unique index satu room aktif per pemain. `join_racing_room` dan `leave_racing_room` mengunci room untuk serialisasi lifecycle; host yang keluar dipindah ke anggota tertua.
5. Policy private room read/presence membatasi akses ke anggota. Policy Circuit membatasi `kart_position` ke anggota room Circuit dengan status starting/racing.
6. Circuit mengirim `kart_position` setiap 250 ms, menyegarkan posisi peer dari broadcast, dan menghapus peer yang tidak diperbarui selama 3 detik. Jawaban, attempt, dan hasil tetap diproses server.
7. Chat room bersifat sementara (ephemeral), dibatasi 120 karakter, tanpa tautan, dan tidak disimpan sebagai riwayat database. Ini konsisten dengan pendekatan ringan.

## Temuan yang perlu ditangani

### P1 — Hub Games belum merupakan multiplayer tersinkron

- `start_hub_game_room` mengubah room ke `starting` dan mengirim `game_start` berisi room/match id. Ini hanya menyelaraskan waktu peluncuran.
- `app/games/play/[slug]/page.tsx` mengabaikan `roomId` dan `matchId` selain menentukan tautan kembali ke Lounge. Ia memanggil `universe-games` dengan `{ action: "start", slug }`, membuat sesi individual.
- Iframe `dikejar-macan.html` dan `sirkus-3d.html` tidak memuat adapter Realtime room. Wrapper juga tidak meneruskan identitas room/match ke iframe.
- Akibatnya pemain dapat mulai game pada waktu hampir bersamaan, tetapi posisi, progres, status selesai, dan hasil mereka tidak terhubung sebagai satu pertandingan room. `active_match_id` tidak menjadi konteks sesi game pada wrapper ini.
- Jangan menamai ini multiplayer real-time sebelum ada kontrak sinkronisasi bersama. Solusi yang aman adalah adapter room-aware minimal (roomId + matchId + playerId), lalu sepakati state apa yang benar-benar perlu dibagi. Jangan kirim seluruh state/frame setiap tick.

### P1 — Misi Pulau: sinyal selesai dan snapshot reconnect belum tahan putus-sambung

- Mode room saat ini memang berupa parallel individual runs: teks UI menyatakan tiap pemain menjelajah pada sesi masing-masing dan waktu/hasil dibandingkan di room. `MisiPulauGameView` menerima `remotePlayers`, tetapi dalam mode multiplayer mengirim array kosong ke world; tidak ada pengiriman/penanganan `player_move` pada `client.tsx`.
- Policy `player_move` tersedia di database, tetapi tidak digunakan oleh client saat ini. Jadi avatar pemain lain tidak bergerak di dunia bersama; ini bukan bug render yang bisa diperbaiki dengan mengubah Three.js.
- `player_finished` dikirim satu kali dan `finishSent.current` ditandai sebelum hasil send dipastikan. Jika koneksi putus saat sinyal itu dikirim, callback SUBSCRIBED berikutnya tidak mengirim ulang.
- Pada SUBSCRIBED setelah reconnect, client hanya track presence dan mungkin mengirim ulang `player_finished` jika flag belum terpasang; ia tidak meminta snapshot `racing-lobby get`. Host dapat tertinggal dari hasil yang sebenarnya sudah tercatat sampai ada event room lain/refresh.
- `getRoom` dapat membangun ulang `finishedPlayerIds` dari `misi_pulau_records`, sehingga solusi sederhana adalah snapshot ulang pada setiap SUBSCRIBED dan pengiriman ulang sinyal selesai secara idempotent per koneksi. Record server tetap sumber kebenaran.

### P2 — Daftar room Lounge tidak live

- Daftar room dimuat pada inisialisasi, setelah pemain keluar, atau saat tombol Segarkan ditekan. Tidak ditemukan listener global untuk room baru/room yang berubah ketika pemain berada di halaman daftar.
- `listRooms()` mengambil maksimal 12 waiting rooms (`limit(12)`), sedangkan kebutuhan Lounge yang pernah ditetapkan adalah menampilkan sampai 15 room.
- Solusi ringan: topik invalidasi lobby global untuk insert/status/keanggotaan yang relevan, lalu coalesce satu pemanggilan `list` seperti pola refresh room yang sudah ada. Jangan menambah polling rapat.

### P2 — Status SIAP dan ONLINE harus dijelaskan dengan tepat

- `is_ready` disimpan dan trigger room_changed mengabarkan perubahan, tetapi migration `make_room_ready_optional` sengaja menghapus readiness sebagai start gate. Tombol SIAP saat ini adalah status/indikator, bukan persyaratan agar host dapat memulai.
- Presence menampilkan koneksi Realtime per player key. Itu bukan jaminan pemain sedang aktif bermain; label ONLINE perlu dipahami sebagai koneksi, bukan aktivitas.

## Production read-only

- Edge Function `racing-lobby` ACTIVE v19 dan `racing-game` ACTIVE v27.
- Trigger room/member broadcast terpasang.
- Policy `room members can receive room broadcasts`, `room members can track room presence`, Circuit kart positions, dan Misi Pulau events ditemukan pada `realtime.messages`.
- Database saat audit menunjukkan 0 room dan 0 membership. Tidak ada data room aktif yang dapat dipakai untuk uji real concurrency.
- Tidak ada query tulis, migration, perubahan data, deploy, atau update Edge Function yang dilakukan pada Batch #140.

## Cakupan pengujian dan batas

- Audit mencocokkan implementasi source, migration yang sudah terpasang, Edge Function Production, policy, trigger, serta jalur UI/client.
- Regression suite yang ada: `scripts/racing-room-lifecycle.test.mjs` mencakup lifecycle, status, presence/broadcast, Circuit peer positions, kapasitas, host transition, dan reconnect snapshot Lounge. Ini static source-contract test, bukan simulasi jaringan multi-client.
- Belum dilakukan browser E2E dua akun/perangkat, network drop/rejoin, pengujian broadcast ack/retry, atau load test 15 pemain. Jangan mengklaim multiplayer telah lolos uji nyata.

## Urutan perbaikan berikutnya

1. Misi Pulau: refresh authoritative room snapshot setiap SUBSCRIBED; resend finish signal setelah reconnect dan pastikan server record idempotent menjadi sumber kebenaran.
2. Lounge: invalidasi global daftar room tanpa polling rapat dan tampilkan sampai 15 waiting rooms.
3. Hub Games: rancang kontrak room-aware session dan shared state minimum, lalu implementasikan per game tanpa mengubah gameplay single-player yang sudah ada.
4. Buat deterministic tests untuk reconnect, duplicate finish, race start-vs-leave, host handoff, room list invalidation, dan match/session identity; lanjutkan browser E2E multi-account serta stress 15-player sebelum deploy.
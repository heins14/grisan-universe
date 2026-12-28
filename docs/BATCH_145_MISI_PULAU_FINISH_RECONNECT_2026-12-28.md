# Batch #145 — Pemulihan Sinkronisasi Selesai Misi Pulau (28 Desember 2026)

## Tujuan
Mencegah room Misi Pulau tertahan ketika sinyal bahwa seorang pemain selesai tidak terkirim, dan memastikan host memperoleh status selesai yang tersimpan ketika tersambung kembali.

## Temuan audit
- Klien menandai `finishSent.current=true` sebelum `channel.send()` selesai. Jika pengiriman gagal, status lokal tetap menganggap sinyal telah terkirim sehingga retry pada reconnect terhalang.
- Channel memakai `ack:false`, sehingga hasil `send()` tidak menunggu acknowledgement Realtime.
- Setelah reconnect, klien melakukan `track()` tetapi tidak mengambil ulang snapshot room. Padahal `racing-lobby get` sudah menyediakan `finishedPlayerIds` dari tabel hasil durable `misi_pulau_records`.
- Penutupan room host tidak menangani exception jaringan yang dilempar dari `functions.invoke`; lock `finishRoomStarted` dapat tertinggal aktif dan tombol retry tidak muncul.

## Perubahan
1. Channel Misi Pulau menggunakan `broadcast.ack=true` untuk sinyal selesai.
2. Helper `sendFinishSignal` menjaga satu pengiriman aktif, baru menandai terkirim setelah status `ok`, dan menampilkan pesan retry jika pengiriman gagal.
3. Saat SUBSCRIBED, klien memperbarui presence, meminta ulang snapshot room otoritatif, dan mencoba mengirim ulang status selesai pemain lokal jika run telah selesai.
4. Setelah hasil tersimpan, klien mengirim ulang sinyal selesai agar host yang masih online memperoleh event setelah hasil durable tersedia.
5. Event `room_changed` memakai helper refresh snapshot yang sama.
6. Penutupan room host dibungkus `try/catch`; lock dilepas dan pesan retry ditampilkan ketika server mengembalikan error atau request melempar exception.
7. UI menampilkan tombol `COBA SINKRONKAN` jika pengiriman sinyal selesai gagal.

## Batas perubahan
- Tidak mengubah database, schema, migration, RLS policy, Edge Function, RPC, hasil/score formula, alur permainan, atau mekanisme save hasil.
- Tidak menambah polling, koneksi Realtime baru, tabel baru, atau request per langkah gameplay.
- Snapshot room tetap sumber kebenaran untuk hasil yang sudah tersimpan; broadcast hanya mempercepat pembaruan antar pemain.

## Pengujian kode
Regression tests pada `scripts/misi-pulau-lifecycle.test.mjs` memeriksa acknowledgement, retry saat reconnect, refresh snapshot, pengiriman ulang setelah hasil tersimpan, serta pelepasan lock host saat request gagal.

## Pengujian yang belum boleh diklaim
- Dua akun browser nyata yang menjalankan Misi Pulau bersamaan.
- Pemutusan dan pemulihan jaringan pada perangkat fisik.
- Pengukuran latensi Broadcast di jaringan seluler.
CI dan source-contract tests tidak menggantikan skenario tersebut.

## Status rilis
- PR [#145](https://github.com/heins14/grisan-universe/pull/145) merged ke `main`; merge commit `2added82e09d466ef8526ff16a3f8e9ff29f9016`.
- PR CI [#52200985880](https://github.com/heins14/grisan-universe/actions/runs/52200985880) SUCCESS dan Main CI [#52201114434](https://github.com/heins14/grisan-universe/actions/runs/52201114434) SUCCESS.
- Game/regression tests: 356/356; Content Pack tests: 4/4; Content Pack validation, TypeScript check, dan Production build lulus.
- Vercel Production deployment `dpl_3Kye1TgfvAfgagDJn75W3iFtthRt` READY untuk commit yang sama; alias `https://mini-universe.vercel.app` aktif. Tidak ada Preview deployment untuk SHA ini.
- Smoke request `https://mini-universe.vercel.app/lounge` mengembalikan HTTP 200 dan HTML server-rendered memuat scene clubhouse, katalog game, daftar room, dan panel Hall of Fame. Ini bukan browser E2E atau tes multi-akun.
- Code Archive run [#52201114393](https://github.com/heins14/grisan-universe/actions/runs/52201114393) SUCCESS; artifact `18011808794`, 914,962 bytes, SHA-256 `293109d309ed49a82bc3335a32ffa85f5de4589b50a5d0feb40690a55b4b3243`, expires `2027-03-28T01:17:18Z`.
- Tidak ada migration, perubahan schema/RLS, Edge Function, RPC, atau data Production.
- Tes dua akun browser, pemutusan/pemulihan jaringan nyata, dan perangkat fisik masih belum dilakukan; hasil CI dan HTTP 200 tidak menggantikannya.

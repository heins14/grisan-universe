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
PR, hasil CI, deployment, dan arsip akan ditambahkan setelah diverifikasi.

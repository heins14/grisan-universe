# Batch #146 — Penyegaran Daftar Room Saat Kembali ke Lounge (28 Desember 2026)

## Tujuan
Mengurangi daftar room yang stale ketika pengguna kembali ke tab Lounge setelah berpindah halaman/aplikasi, tanpa menambah polling atau kanal Realtime global.

## Temuan audit
- Endpoint `racing-lobby list` sudah membatasi daftar menjadi 15 room; batas ini sesuai kapasitas yang disepakati dan tidak perlu diubah.
- Refresh daftar room terjadi pada inisialisasi, tindakan leave, atau tombol manual. Ketika tab lama kembali aktif, belum ada refresh otomatis.
- Tidak ada publication global untuk tabel room dan policy Realtime yang ada dibatasi ke channel room/announcement. Membuat global invalidation akan menambah policy dan jalur backend yang tidak diperlukan untuk perbaikan freshness ringan ini.

## Perubahan
1. Ketika pengguna berada di halaman daftar room, sudah selesai loading, dan masih login, client mendengarkan `focus`, `pageshow`, dan `visibilitychange`.
2. Refresh hanya dilakukan saat `document.visibilityState === "visible"`.
3. Event yang berdekatan digabung dengan cooldown 1,5 detik agar kembali ke tab tidak menimbulkan request berulang.
4. Listener dilepas saat effect dibersihkan atau ketika pengguna masuk ke room / keluar dari sesi.
5. Endpoint tetap mengambil maksimum 15 room; tidak mengubah urutan, filter, data roster, atau kontrak API.

## Batas perubahan
- Tidak menambah polling berkala, interval, global Realtime subscription, Edge Function, migration, schema, RLS, tabel, atau library.
- Tidak mengubah perilaku ketika pemain sedang berada di room.
- Penyegaran ini meningkatkan freshness saat kembali ke tab; bukan klaim sinkronisasi live antar-browser ketika tab tetap aktif.

## Pengujian kode
Regression tests pada `scripts/racing-room-lifecycle.test.mjs` memeriksa event focus/pageshow/visibilitychange, pengecekan visibility, cooldown, tidak adanya interval dalam effect, dan limit endpoint 15 room.

## Pengujian yang belum boleh diklaim
- Browser E2E multi-akun yang membuat room pada satu browser lalu berpindah kembali pada browser lain.
- Perilaku tab tidur panjang dan pemulihan jaringan pada perangkat fisik.
- Pengukuran beban request pada skala 15 room aktif.
CI dan source-contract tests tidak menggantikan pengujian tersebut.

## Status rilis
PR, hasil CI, deployment, dan arsip akan dicatat setelah diverifikasi.

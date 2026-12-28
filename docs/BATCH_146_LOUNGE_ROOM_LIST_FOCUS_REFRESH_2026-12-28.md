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
- PR [#146](https://github.com/heins14/grisan-universe/pull/146) merged ke `main`; merge commit `f4b007b461581aead5d85185c26603a0626496fe`.
- PR CI [#52201531746](https://github.com/heins14/grisan-universe/actions/runs/52201531746) SUCCESS dan Main CI [#52201662864](https://github.com/heins14/grisan-universe/actions/runs/52201662864) SUCCESS.
- Game/regression tests 358/358; Content Pack tests 4/4; Content Pack validation, TypeScript check, dan Production build lulus.
- Vercel Production deployment `dpl_GC7XmturCwJN9QFLEcQm7jJZ6N85` READY untuk commit yang sama; alias `https://mini-universe.vercel.app` aktif. Tidak ada Preview deployment untuk SHA ini.
- Smoke request `https://mini-universe.vercel.app/lounge` mengembalikan HTTP 200 dan server-rendered HTML menampilkan Lounge/clubhouse, katalog game, daftar room, dan Hall of Fame. Ini bukan browser E2E untuk event focus/visibility.
- Code Archive run [#52201662775](https://github.com/heins14/grisan-universe/actions/runs/52201662775) SUCCESS; artifact `18011403875`, 916,835 bytes, SHA-256 `b89a7ddf28d34661ebe7f36575704b74050bcb043f472819d9259d0a2fff29d9`, expires `2027-03-28T01:21:43Z`.
- Tidak ada perubahan schema, migration, RLS, Edge Function, API contract, polling, atau global Realtime.
- Browser tab sleep/wake E2E dan uji perangkat fisik belum dilakukan; CI + HTTP 200 tidak menggantikannya.

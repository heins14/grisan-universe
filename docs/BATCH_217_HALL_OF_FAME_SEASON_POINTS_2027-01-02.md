# Batch #217 — Hall of Fame season-points clarity

Tanggal: 2 Januari 2027

## Tujuan
Memastikan tampilan Hall of Fame menyatakan lingkup poin dengan benar, selaras dengan ledger dan season aktif, tanpa mengubah aturan hadiah atau data hasil game.

## Temuan audit
- Sumber Total Poin Universe adalah `player_point_events`, difilter ke `season_id` season aktif.
- Migrasi season telah mengisi `season_id` untuk riwayat poin lama yang sebelumnya belum memiliki season. Event balapan ditautkan ke season attempt asal; event lain dimasukkan ke season aktif pada saat migrasi.
- Penyelesaian game kasual memakai sesi server dan RPC idempoten; poin dihitung dari jawaban yang diverifikasi terhadap snapshot soal.
- Grisan Circuit memberi poin dari jumlah jawaban benar dan BOOST. Skor balapan terbaik ditampilkan pada tab terpisah.
- Native standalone games saat ini menerima 10 Poin Universe untuk penyelesaian sesi satu-event; skor asli game disimpan di `native_score` dan tidak dijumlahkan sebagai Poin Universe.
- Profil pemain menjumlahkan riwayat poin lintas season (rekap sepanjang akun), sedangkan Hall of Fame menampilkan season aktif. Kedua angka ini memang berbeda lingkup.

## Perubahan Batch #217
- Halaman Hall of Fame mandiri kini menampilkan nama season aktif dari respons leaderboard.
- Label `TOTAL POIN AKUN` dikoreksi menjadi `TOTAL POIN MUSIM`.
- Keterangan menjelaskan bahwa Total Poin Universe berasal dari ledger hadiah resmi pada season aktif, sedangkan skor asli game disimpan terpisah.
- Tidak mengubah jumlah reward, game source, database schema, room flow, atau multiplayer.

## Multiplayer — status saat batch ini
- Fondasi room, event relay, dan adapter shared-progress sudah ada.
- Grisan Circuit dan Misi Pulau memakai alur sinkronisasi khusus.
- Dikejar Macan, Charlie Sirkus, Serpentine 3D, Fraction.io, Tantangan Ingatan, dan Kotak Ilmu Racing V1/V2 berbagi progres HUD; ini bukan sinkronisasi posisi/world penuh.
- Aethelgard 2D/3D, Legenda Pecahan 3D, Monopoli Edukasi 3D, dan Tarik Tambang belum dinyatakan sebagai gameplay multiplayer penuh. Langkah berikutnya adalah mengaudit API state asli masing-masing dan menambahkan adapter per game hanya bila state/action yang diperlukan benar-benar tersedia. Jangan mengubah source game asli atau menampilkan pilihan room palsu.

## Regression coverage
- Menegaskan halaman mandiri menampilkan season aktif dan label poin musim.
- Menegaskan Edge Function hanya menjumlahkan event pada season aktif.
- Menjaga scope Hall of Fame tetap Universe/global dan kelas, tanpa kolom sekolah.
- Menjalankan Mini Universe CI: seluruh game/regression suite, Content Pack tests/validation, TypeScript, dan production build. Supabase Functions CI serta database migration CI tidak diperlukan karena tidak ada perubahan Edge Function atau migration.

## Batas pengujian
Pemeriksaan ini adalah audit source dan automated regression. Tidak mengklaim uji browser multi-akun/perangkat fisik. Tidak ada perubahan production database atau Supabase Edge Function pada batch ini.


## Hasil verifikasi dan rilis
- PR [#231](https://github.com/heins14/grisan-universe/pull/231) merged ke `main`; merge commit `c6ce5b6d4aa2a3fcb8f4dddfc3d65b66c9319934`.
- PR CI run [53260076855](https://github.com/heins14/grisan-universe/actions/runs/53260076855): **535/535 tests lulus**, Content Pack tests/validation, TypeScript, dan production build sukses.
- Main CI run [53260138968](https://github.com/heins14/grisan-universe/actions/runs/53260138968): sukses; seluruh pemeriksaan yang sama lulus.
- Vercel Production deployment `dpl_6ACPQ9C7xNq1ytMX9FeTrmshSQSv`: **READY**, commit sesuai merge commit, alias `mini-universe.vercel.app` terpasang.
- Tidak ada perubahan database, migration, atau Supabase Edge Function pada batch ini.
- Pengujian browser lintas akun/perangkat dan perangkat fisik tidak diklaim; validasi batch ini berupa regression tests, type-check, dan production build.
- Code Archive snapshot untuk commit kode Batch #217 dibuat setelah merge; dokumentasi final ini akan memicu snapshot lanjutan agar arsip mengikuti commit dokumentasi terbaru.

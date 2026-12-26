# Batch #120 — Grisan Circuit Solo + Shared Universe Catalogue

Tanggal: 27 Desember 2026  
Status: PR [#116](https://github.com/heins14/grisan-universe/pull/116) merged ke `main` pada commit `54c628d0736da38f425c9b4c279806b551e2fde5`. PR CI #52020954591 dan Main CI #52021264945 SUCCESS (304/304 game/regression tests, 4/4 Content Pack tests, validation, TypeScript, Production build). PR Migration CI #52020954628 dan Main Migration CI #52021264948 SUCCESS (semua migration lolos clean reset). Migration Production sudah diterapkan; probe rollback untuk kedua trigger lulus tanpa meninggalkan data uji. Vercel Production deployment READY. Code Archive [run #52021352789](https://github.com/heins14/grisan-universe/actions/runs/52021352789) SUCCESS; artifact `17939678783`, ukuran 825.135 byte, SHA-256 `c356268cea55f797438a4b4a15ddaaeb4c2ea60575613e797b96f9229c21d20f`, retensi sampai 26 Maret 2027.

## Temuan terkonfirmasi

### 1. Grisan Circuit Solo menghasilkan HTTP 500
- Log Production menunjukkan request `action: start` untuk mode Solo gagal dengan HTTP 500.
- Query database memastikan `grisan-circuit` aktif, bank soal fallback tersedia (20 soal), dan Season 1 aktif.
- Pemeriksaan trigger `racing_attempts_assign_season` menemukan fungsi `assign_active_universe_season()` menggabungkan `tg_table_name='player_point_events'` dengan akses `new.reference_key` dalam satu ekspresi boolean. PostgreSQL tetap dapat mengevaluasi akses field pada record `racing_attempts`, yang tidak memiliki `reference_key`.
- Probe INSERT di dalam subtransaksi yang dipaksa rollback mereproduksi error PostgreSQL `42703: record "new" has no field "reference_key"`. Tidak ada attempt probe yang tersimpan.

### 2. Hub Game berbeda dari Jelajah Universe
- Hub sebelumnya mengambil daftar dari Edge Function/registry database.
- Jelajah Universe mengambil daftar dari `app/games/catalog.ts`.
- Hub dan Lounge akibatnya punya dua daftar yang dapat berbeda; beberapa jalur Solo/room juga tidak tampil di kedua tempat secara konsisten.

## Perbaikan
- Migration baru mengganti trigger function dengan nested `IF`: hanya membaca `new.reference_key` saat trigger berjalan pada `player_point_events`; trigger untuk `racing_attempts` tetap mengisi Season aktif tanpa menyentuh field yang tidak ada.
- Hub Game dan Jelajah Universe kini memakai `app/games/catalog.ts` yang sama.
- Katalog mencakup Dikejar Macan, Charlie Sirkus 3D, Grisan Circuit, Misi Pulau, Tarik Tambang 3D, Serpentine 3D, dan Tantangan Ingatan.
- Jalur Solo dan shortcut room ditampilkan dari satu entri. Shortcut room hanya ada untuk game yang diaktifkan pada `room-catalog.json`.
- Dikejar Macan dan Charlie Sirkus menggunakan wrapper sesi pada jalur Solo agar hasilnya tidak melewati pencatatan akhir.
- Tombol mulai Circuit menolak klik ganda, selalu melepas status loading, dan menampilkan error koneksi yang tertangkap.

## Pengujian

- PR CI [#52020954591](https://github.com/heins14/grisan-universe/actions/runs/52020954591) SUCCESS: 304/304 game/regression tests, 4/4 Content Pack tests, Content Pack validation, TypeScript check, dan Production build.
- Database Migration CI [#52020954628](https://github.com/heins14/grisan-universe/actions/runs/52020954628) SUCCESS: seluruh migration diterapkan pada database lokal kosong dan stack disposable berhasil dihentikan.
- Regression test trigger memastikan `reference_key` hanya diakses di cabang `player_point_events`, serta kedua trigger tetap terpasang.
- Regression test katalog memastikan Hub dan Jelajah mengimpor sumber yang sama, semua tujuh game terdaftar, dan shortcut room cocok dengan room picker.
- Regression test Circuit memastikan klik ganda dicegah dan status loading selalu dilepas.
- Database Migration CI akan menguji reset bersih seluruh migration.
- Full CI mencakup game/regression tests, Content Pack tests/validation, TypeScript, dan Production build.
- Setelah migration diterapkan ke Production, ulangi probe INSERT ter-rollback untuk `racing_attempts` dan `player_point_events` untuk memastikan trigger berfungsi tanpa menyimpan data uji.

## Batas perubahan
- Tidak membuat tabel baru, tidak mengubah RLS, tidak menambah Edge Function, tidak menambah dependency.
- Migration hanya memperbaiki trigger yang sudah ada.
- Tidak menghapus game atau mengubah aturan gameplay/soal/skor.
- Tidak membuat Preview deployment. Production hanya setelah CI, migration validation, dan verifikasi source lulus.
- Uji browser visual/WebGL dan E2E dua akun/perangkat tetap dicatat terpisah.

## Temuan audit lanjutan (belum termasuk Batch #120)
- Log Production juga menunjukkan 41 respons HTTP 500 pada `/functions/v1/leaderboard` untuk permintaan global/overall dalam rentang 26 Desember 2026 00:17–14:35 UTC. Skema, hak SELECT service_role, dan jumlah baris tabel terkait telah diperiksa; penyebab spesifik masih perlu ditelusuri. Jangan menganggap leaderboard sudah diperbaiki oleh batch ini.
- Supabase linter memberi peringatan Auth leaked-password protection belum aktif; tiga SECURITY DEFINER Misi Pulau dapat dipanggil authenticated namun saat ini memakai `auth.uid()`, validasi profil/owner, dan `search_path` kosong; serta ada kebijakan SELECT tambahan pada `racing_rooms` dengan `USING false` yang menjadi peringatan performa. Belum ada perubahan konfigurasi/RLS karena perlu audit terpisah.
- Peringatan PostgREST tentang format lama `jwt-role-claim-key` juga dicatat sebagai pekerjaan konfigurasi terpisah.

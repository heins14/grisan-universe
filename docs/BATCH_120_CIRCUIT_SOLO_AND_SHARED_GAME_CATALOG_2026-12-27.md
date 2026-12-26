# Batch #120 — Grisan Circuit Solo + Shared Universe Catalogue

Tanggal: 27 Desember 2026  
Status: implementasi pada branch `fix/circuit-solo-and-unified-game-catalog-120`; menunggu CI.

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

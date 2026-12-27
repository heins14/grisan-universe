# Batch #124 — Konsistensi lifecycle Misi Pulau

Tanggal: 27 Desember 2026  
PR: [#124](https://github.com/heins14/grisan-universe/pull/124)  
Merge commit: `ff76f54ac1aa0e4d2946a0f705858a18c2b7b4d7`  
Status: merged; migration, Edge Functions, dan Vercel Production telah dirilis.

## Masalah yang diperbaiki

- Run Misi Pulau yang sudah dimulai harus tetap bisa menyimpan hasil walaupun admin menonaktifkan game sebelum pemain selesai.
- Checkpoint run yang sudah selesai tidak boleh tertinggal atau dibuat ulang oleh save yang datang terlambat.
- Retry penyimpanan hasil lama tidak boleh menghapus checkpoint run baru.
- Status selesai room tidak boleh hanya bergantung pada Realtime Presence; roster yang berubah dapat membuat hitungan selesai keliru.

## Perubahan

- Hasil run dan checkpoint diserialisasi dengan advisory lock per pemain.
- Penyimpanan hasil idempotent; hanya checkpoint milik run yang selesai yang dihapus.
- Checkpoint terlambat untuk run yang sudah tercatat selesai ditolak.
- New run diblokir saat game nonaktif; run Solo yang punya checkpoint dan anggota room yang sedang berjalan tetap dapat melanjutkan.
- Roster selesai room dibaca dari catatan hasil persisten dan disaring terhadap anggota room saat ini. Presence hanya dipakai untuk indikator online.
- Room hanya ditutup ketika semua anggota roster saat ini telah menyelesaikan misi.

## Pengujian

- CI pada current main: Content Pack **4/4**, game/room/regression tests **328/328**, validasi Content Pack, TypeScript, dan Production build lulus.
- Supabase Functions CI lulus.
- Database Migration CI melakukan reset dari migrasi bersih dan menjalankan SQL integration lifecycle: lulus.
- SQL integration mencakup hasil setelah deaktivasi, retry idempotent, pembersihan checkpoint, penolakan late write, pelestarian checkpoint run baru, dan satu point event saja.

## Rilis Production

- Supabase migration tercatat sebagai version `20261227020830`, name `misi_pulau_run_lifecycle_consistency`.
- Edge Function `racing-lobby` aktif versi **19** (JWT verification tetap `false`, autentikasi tetap diperiksa di handler).
- Edge Function `universe-games` aktif versi **8** (JWT verification tetap `true`).
- Vercel Production deployment `dpl_4g5D43YJtvtycHhEP8QWSccuc2nE` READY pada `https://mini-universe.vercel.app`.
- Smoke fetch `/games/misi-pulau`, `/lounge`, dan `/racing`: HTTP 200.
- Runtime error scan Vercel 15 menit pascadeploy: tidak ditemukan runtime errors.
- Log Supabase pada jendela deploy tidak menunjukkan request ke dua function yang baru dirilis; karena itu deployment status terverifikasi, tetapi request flow Misi Pulau nyata belum teruji.
- Tidak ada penghapusan data produksi. Sebelum migration, tabel progress memiliki 0 checkpoint, records memiliki 1 result, dan 0 checkpoint stale.

## Batas verifikasi

- Browser dua akun/perangkat, room lintas perangkat, dan visual/WebGL E2E masih pending.
- Advisor Supabase masih menampilkan peringatan SECURITY DEFINER untuk RPC yang memang harus dapat dipanggil authenticated; fungsi memeriksa `auth.uid()` dan ACL memastikan anon tidak dapat mengeksekusinya.
- Batch ini tidak mengubah tujuan atau aturan permainan; hanya konsistensi lifecycle penyimpanan dan room.

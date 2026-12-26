# Batch #118 — Serpentine Full-Board Finish State

Tanggal: 26 Desember 2026  
Status: PR #114 merged ke `main` pada commit `8acde47`; Main CI #51961972632 SUCCESS; Code Archive #51961972653 SUCCESS; Vercel Production deployment READY. Uji visual browser/WebGL masih pending.

## Temuan audit
Ketika jawaban benar memicu pertumbuhan dan kemudian `placeApple()` tidak menemukan petak kosong, fungsi tersebut memanggil `finish(true)` untuk menampilkan kemenangan dan mengatur `ended=true`, `running=false`. Namun, baris terakhir `answer()` selalu mengatur `running=true`, sehingga flag permainan menjadi tidak konsisten setelah layar kemenangan muncul.

## Perbaikan
- Ubah akhir alur `answer()` agar `running=!ended`.
- Jika papan masih memiliki petak kosong, permainan lanjut seperti sebelumnya.
- Jika papan penuh dan `finish(true)` sudah dipanggil, permainan tetap berhenti.
- Tidak mengubah skor, pertumbuhan, kuis, collision, spawn apel, kontrol, tema, kamera, atau local-only.

## Pengujian

- PR CI #51961872459 SUCCESS: 296/296 game/regression tests, 4/4 Content Pack tests, Content Pack validation, TypeScript check, dan Production build lulus.
- Main CI #51961972632 SUCCESS dengan gerbang yang sama.
- Uji visual browser/WebGL tetap menjadi pemeriksaan terpisah dan tidak diklaim lulus oleh tes kode.
- Tambah regression test untuk memastikan jalur papan penuh memanggil `finish(true)` dan alur jawaban tidak menimpa state akhir.
- Tes core sebelumnya sudah menguji bahwa `getAvailableAppleCells()` mengembalikan daftar kosong ketika papan penuh.
- Seluruh suite game/regression, Content Pack, TypeScript, dan Production build telah dijalankan melalui CI PR dan Main CI; semuanya lulus.
- Uji visual browser/WebGL tetap menjadi pemeriksaan terpisah dan tidak diklaim lulus oleh tes kode.

## Rilis dan arsip
- PR [#114](https://github.com/heins14/grisan-universe/pull/114) merged ke main; commit `8acde47a199f4cd7893c74c859ebac36bdbae986`.
- Vercel deployment `dpl_BHgr75gqTEJW1PTnqVYujQPDfxHs` READY, target Production; alias `https://mini-universe.vercel.app` terpasang. Tidak membuat Preview deployment.
- Code Archive run #51961972653 SUCCESS; artifact `17916888134`, ukuran 819.934 byte, SHA-256 `2a02b78b297e14a8cbbddf63fcd4b960c17b9ce3409255bb0dab1129824492d5`, retensi sampai 26 Maret 2027.

## Batas perubahan
- Hanya halaman Serpentine, regression test, README, PROJECT_MASTER, dan laporan batch ini.
- Tidak ada perubahan Supabase, database, Auth/RLS, dependency, katalog, allowlist, maupun game lain.
- Tidak ada deployment Preview atau Production sebelum merge dan gerbang CI lulus.

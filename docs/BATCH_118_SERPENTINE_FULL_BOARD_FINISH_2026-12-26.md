# Batch #118 — Serpentine Full-Board Finish State

Tanggal: 26 Desember 2026  
Status: implementasi pada branch `fix/serpentine-full-board-finish-118`; menunggu CI.

## Temuan audit
Ketika jawaban benar memicu pertumbuhan dan kemudian `placeApple()` tidak menemukan petak kosong, fungsi tersebut memanggil `finish(true)` untuk menampilkan kemenangan dan mengatur `ended=true`, `running=false`. Namun, baris terakhir `answer()` selalu mengatur `running=true`, sehingga flag permainan menjadi tidak konsisten setelah layar kemenangan muncul.

## Perbaikan
- Ubah akhir alur `answer()` agar `running=!ended`.
- Jika papan masih memiliki petak kosong, permainan lanjut seperti sebelumnya.
- Jika papan penuh dan `finish(true)` sudah dipanggil, permainan tetap berhenti.
- Tidak mengubah skor, pertumbuhan, kuis, collision, spawn apel, kontrol, tema, kamera, atau local-only.

## Pengujian
- Tambah regression test untuk memastikan jalur papan penuh memanggil `finish(true)` dan alur jawaban tidak menimpa state akhir.
- Tes core sebelumnya sudah menguji bahwa `getAvailableAppleCells()` mengembalikan daftar kosong ketika papan penuh.
- Seluruh suite game/regression, Content Pack, TypeScript, dan Production build akan dijalankan melalui CI PR.
- Uji visual browser/WebGL tetap menjadi pemeriksaan terpisah dan tidak diklaim lulus oleh tes kode.

## Batas perubahan
- Hanya halaman Serpentine, regression test, README, PROJECT_MASTER, dan laporan batch ini.
- Tidak ada perubahan Supabase, database, Auth/RLS, dependency, katalog, allowlist, maupun game lain.
- Tidak ada deployment Preview atau Production sebelum merge dan gerbang CI lulus.

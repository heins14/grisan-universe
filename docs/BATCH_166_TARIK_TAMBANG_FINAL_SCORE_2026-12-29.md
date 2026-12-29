# Batch #166 — Tarik Tambang 3D: Konsistensi Skor Akhir

Tanggal: 2026-12-29

## Temuan
Audit alur hasil menemukan label skor pada layar selesai tertukar. Papan skor berjalan memakai nilai negatif untuk Merah dan positif untuk Biru, tetapi layar selesai menampilkan kedua nilai dengan orientasi terbalik. Akibatnya, pemenang benar di state permainan namun ringkasan skor akhir dapat menyebut angka milik tim lawan.

## Perbaikan
- Samakan rumus skor akhir dengan papan skor HUD: Merah = max(0, -state.rope), Biru = max(0, state.rope).
- Aturan rebutan buzzer, jawaban benar/salah, pergeseran tali, ambang kemenangan, dan urutan ronde tidak diubah.
- Tidak ada perubahan backend, database, atau layanan eksternal.

## Pengujian kode
- Tes regresi memastikan rumus skor akhir sama dengan rumus HUD untuk Merah dan Biru.
- Rangkaian tes game core, room protocol, dan regresi lulus.
- Validasi Content Packs lulus.
- TypeScript check lulus.
- Production build lulus.
- GitHub Actions run #1321 (ID 52418138839) selesai SUCCESS; seluruh 9 langkah job selesai.
- Uji browser/perangkat nyata belum dilakukan dan tidak diklaim.

## Integrasi
- PR #165 berhasil di-squash-merge ke main.
- Merge commit: 83b7632e9dc328d7d6bfd68eb988e275addde664.

## Arsip
- Catatan batch ini tersimpan di docs/BATCH_166_TARIK_TAMBANG_FINAL_SCORE_2026-12-29.md.
- Source, tes regresi, dan dokumentasi tercatat bersama dalam riwayat Git main.
- Snapshot source GitHub: https://github.com/heins14/grisan-universe/archive/83b7632e9dc328d7d6bfd68eb988e275addde664.zip
- Tautan di atas adalah snapshot source GitHub, bukan artifact CI; checksum arsip belum dihitung.

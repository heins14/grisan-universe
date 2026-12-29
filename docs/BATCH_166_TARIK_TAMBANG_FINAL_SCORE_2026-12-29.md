# Batch #166 — Tarik Tambang 3D: Konsistensi Skor Akhir

Tanggal: 2026-12-29

## Temuan
Audit alur hasil menemukan label skor pada layar selesai tertukar. Papan skor berjalan memakai nilai negatif untuk Merah dan positif untuk Biru, tetapi layar selesai menampilkan kedua nilai dengan orientasi terbalik. Akibatnya, pemenang benar di state permainan namun ringkasan skor akhir dapat menyebut angka milik tim lawan.

## Perbaikan
- Samakan rumus skor akhir dengan papan skor HUD: Merah = max(0, -state.rope), Biru = max(0, state.rope).
- Aturan rebutan buzzer, jawaban benar/salah, pergeseran tali, ambang kemenangan, dan urutan ronde tidak diubah.
- Tidak ada perubahan backend, database, atau layanan eksternal.

## Pengujian
- Tambahkan regresi source yang membandingkan orientasi skor layar selesai dengan HUD.
- Tes state yang sudah ada tetap mencakup kemenangan Merah dan Biru serta ambang kemenangan.
- CI akan dijadikan gerbang sebelum merge; uji browser/perangkat nyata tidak diklaim.

## Arsip
Dokumentasi batch disimpan bersama source dan test pada PR #165. Snapshot source GitHub tersedia berdasarkan commit dokumentasi final setelah merge; tidak mengklaim ZIP artifact atau checksum yang belum diverifikasi.

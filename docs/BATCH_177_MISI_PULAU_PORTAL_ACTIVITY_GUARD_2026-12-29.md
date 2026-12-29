# Batch #177 — Misi Pulau: Guard portal terhadap aktivitas belum lengkap

Tanggal: 29 Desember 2026

## Temuan

World 3D sebelumnya mengaktifkan callback portal ketika seluruh ID soal selesai. Core `finishMissionRun` memang sudah menolak hasil jika salah satu dari tiga aktivitas wajib belum selesai, tetapi flag `finished` di world dapat terkunci sebelum callback tersebut menolak run. Pada state yang tidak konsisten, pemain berisiko tidak dapat memicu ulang portal.

## Perbaikan

- Trigger portal sekarang mensyaratkan seluruh soal selesai, tepat tiga stage aktivitas selesai, dan tidak ada aktivitas aktif.
- Pemeriksaan ini melengkapi validasi core; aturan skor, urutan soal, aktivitas, kontrol, checkpoint, multiplayer, Hub, dan penyimpanan tidak berubah.
- Menambah regresi source test untuk syarat portal yang baru.

## Verifikasi

- Status CI: menunggu hasil workflow PR.
- Pengujian WebGL/HP nyata: belum dilakukan dan tidak disamakan dengan CI.

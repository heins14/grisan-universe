# Batch #222 — Legenda Pecahan answer telemetry alignment

Tanggal: 2 Januari 2027

## Temuan

Audit sumber HTML seluruh 13 game native menemukan bahwa Legenda Pecahan 3D menampilkan feedback jawaban benar dengan teks `BENAR!`, bukan `TEPAT SEKALI`. Adapter sebelumnya memakai pola yang tidak cocok, sehingga hitungan jawaban benar berisiko tetap nol walaupun jawaban benar terjadi. Feedback jawaban salah memakai `KURANG TEPAT` dan sudah cocok.

## Perbaikan

- Pola jawaban benar adapter diselaraskan ke `/BENAR!/i`.
- Pola jawaban salah tetap `/KURANG TEPAT/i`.
- Ditambahkan regression test yang menggunakan teks feedback persis seperti yang dirender game: benar, salah, benar.
- Test memastikan hasil akhir mencatat 2 jawaban benar dari 3 pertanyaan dan tetap mengenali objective kemenangan.
- Tidak mengubah HTML sumber, aturan, kontrol, atau gameplay Legenda Pecahan.

## Cakupan audit event

Dari 13 game native, 11 game mengirim event `grisan-native-answer` dari sumber game; Aethelgard 3D dan Legenda Pecahan memakai pembacaan feedback DOM oleh adapter. Aethelgard 2D juga mengirim event langsung. Perbaikan ini menutup ketidakcocokan pola feedback khusus Legenda Pecahan.

## Pengujian

CI mencakup test adapter, regression suite game/website, TypeScript, build produksi, dan pemeriksaan migrasi database. Tidak ada klaim uji perangkat fisik pada batch ini.

# Batch #163 — Serpentine 3D: pemulihan antrean arah tidak valid

Tanggal: 29 Desember 2026
Branch: `fix/serpentine-invalid-direction-queue-batch-163`

## Tujuan
Menutup edge case pada helper input arah Serpentine agar state antrean yang rusak/tidak valid tidak pernah diteruskan menjadi arah gerak ular. Perubahan kecil ini mempertahankan mekanik, tampilan taman/salju, skor, kuis, dan kontrol yang sudah ada.

## Temuan
`getNextQueuedDirection` sebelumnya memvalidasi arah baru, tetapi langsung mempercayai nilai `queued` dan `current`. Jika state antrean terkontaminasi objek non-kardinal, fungsi dapat mengembalikan arah tersebut. Langkah berikutnya lalu dianggap invalid oleh `resolveSnakeStep` dan permainan berakhir, padahal input pemain sebenarnya sah.

## Perbaikan
- Validasi current dan queued sebagai arah kardinal (satu sumbu bernilai ±1, sumbu lain 0).
- Gunakan current yang valid sebagai fallback bila queued tidak valid.
- Jika current dan queued sama-sama tidak valid, arah baru yang valid tetap diterima.
- Input next yang tidak valid tidak mengubah state ke arah non-kardinal.
- Tidak mengubah aturan anti-putar-balik, satu belokan per tick, collision, kuis, skor, maupun rendering.

## Pengujian regresi
`scripts/serpentine-3d.test.mjs` menambah skenario:
- queued rusak + next valid → menerima next valid;
- queued rusak + next invalid → kembali ke current valid;
- current dan queued rusak + next valid → menerima next valid;
- seluruh state arah tidak valid → hasil null yang aman.
Tes lama untuk buffer satu belokan, anti-reversal, collision, pertumbuhan, apel, kamera, tema, dan batas render tetap dijalankan.

## Verifikasi
- GitHub Actions CI run #1314 (`52416441736`) selesai dengan **success**.
- Lulus: Content Pack tests; Game core, room protocol, and regression tests (termasuk Serpentine); Validate Content Packs; TypeScript check; Production build.
- Merge squash ke `main`: `439828fa349e374779d7f269b69db6398baa0353`.
- Uji browser/perangkat nyata belum diklaim; CI membuktikan pengujian otomatis dan build, bukan perilaku visual di perangkat fisik.
- Arsip sumber dapat direkonstruksi dari commit merge di GitHub; tidak ada workflow artifact ZIP yang dihasilkan oleh CI run ini.

## Batas lingkup
Hanya Serpentine 3D. Tidak menyentuh Aethelgard, room, Supabase, Auth, TKA, atau deployment Production.

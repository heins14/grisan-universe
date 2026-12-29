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
- Jalankan `node --test scripts/serpentine-3d.test.mjs`.
- Jalankan suite penuh `npm run test:games`, `npm run typecheck`, `npm run validate:content-packs`, dan `npm run build` melalui CI.
- Uji browser/perangkat nyata belum diklaim; helper core diuji deterministik dengan Node test.
- Arsip kode final dan checksum dicatat setelah CI selesai, bukan sebelum.

## Batas lingkup
Hanya Serpentine 3D. Tidak menyentuh Aethelgard, room, Supabase, Auth, TKA, atau deployment Production.

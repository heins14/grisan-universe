# Batch #165 — Misi Pulau: Tap-to-Move dan Kontrol Sentuh Transparan

Tanggal: 2026-12-29

## Temuan
Kontrol Misi Pulau sudah memiliki D-pad tahan-tekan, tetapi pemain HP tetap harus mengulang tekan arah untuk berpindah. Tombol arah juga cukup pekat sehingga menutupi area dunia 3D.

## Perubahan
- Menambahkan tap-to-move: ketuk titik tanah pada layar, avatar berjalan menuju titik tersebut.
- Tujuan dibatasi pada radius pulau yang dapat dijelajahi. Gerak tetap memakai batas pulau dan pemeriksaan tabrakan pohon yang sama dengan kontrol arah.
- Kontrol WASD/panah/D-pad tetap tersedia; input arah manual membatalkan tujuan tap sehingga prioritas input jelas.
- Tujuan tap dibersihkan ketika pemain menyentuh kontrol manual atau komponen dunia dilepas.
- Tombol D-pad dibuat semi-transparan dengan blur ringan; tombol menjadi penuh saat ditekan agar umpan balik tetap jelas.
- Tidak menambahkan polling, penulisan database, atau layanan baru.

## Alur yang dipertahankan
Masuk Misi Pulau → jelajah bebas → dekati kristal/aktivitas → jawab soal → selesaikan 20 tantangan → menuju portal → hasil dicatat. Tap-to-move hanya cara navigasi tambahan; aturan misi, checkpoint, skor, solo, dan room tidak diubah.

## Pengujian
- Unit test helper gerak tujuan: arah, batas langkah per frame, tidak overshoot, arrival, dan waktu invalid.
- Source regression: raycast ke bidang tanah, pembatasan tujuan, prioritas kontrol manual, cleanup event listener.
- CSS regression: tombol sentuh transparan dan tetap jelas saat ditekan.
- GitHub Actions run #1320 (52417844570) pada commit PR terakhir selesai dengan SUCCESS. Job Type check and production build lulus; Content Pack tests, game core/room protocol/regression tests, Validate Content Packs, TypeScript check, dan Production build semuanya berhasil.
- Uji browser dan perangkat HP nyata belum dilakukan dan tidak diklaim.

## Hasil Integrasi
- PR #164 berhasil di-squash merge ke main.
- Merge commit: fd287235b691a6ee96a5d1979e799a4809c5ede4.
- Koreksi assertion tes yang sebelumnya gagal: 06e8c2fad3c4bdcfa00188c7fe6dd6b10e8eb6e1.

## Arsip
Catatan batch ini disimpan bersama perubahan source dan test. GitHub Actions run tidak menghasilkan artifact ZIP. Snapshot source resmi dapat dibuat dari commit dokumentasi final di GitHub; tautan ZIP tersebut adalah arsip source GitHub, bukan artifact CI dan tidak memiliki checksum SHA-256 yang diverifikasi di sini. Tidak ada perubahan skema Supabase atau backend.

## Status deployment
Pencarian Vercel berdasarkan merge commit fd287235b691a6ee96a5d1979e799a4809c5ede4 tidak menemukan deployment. Batch ini belum dinyatakan ter-deploy ke Production.

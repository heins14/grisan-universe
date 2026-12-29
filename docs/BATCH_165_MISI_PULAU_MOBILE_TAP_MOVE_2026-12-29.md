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
- CI akan menjadi gate sebelum merge. Uji browser dan perangkat HP nyata tidak diklaim.

## Arsip
Catatan batch ini disimpan bersama perubahan source dan test pada PR Batch #165. Tidak ada perubahan skema Supabase atau backend.

## Catatan pemeriksaan CI (pembaruan)
- Run pertama menjalankan 393 tes: 392 lulus dan 1 gagal.
- Kegagalan bukan pada perhitungan gerak; assertion lama masih mengharapkan bentuk kode kontrol kamera sebelum tap-to-move. Assertion diperbarui agar memeriksa pemanggilan helper pada alur baru.
- Commit koreksi tes: `06e8c2fad3c4bdcfa00188c7fe6dd6b10e8eb6e1`.
- Push koreksi belum menghasilkan run CI baru yang terdeteksi. Karena itu typecheck/build setelah koreksi belum terverifikasi dan PR belum layak di-merge.

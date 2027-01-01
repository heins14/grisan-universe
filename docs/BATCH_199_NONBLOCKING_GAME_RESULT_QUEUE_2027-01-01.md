# Batch #199 — Antrean Penyimpanan Hasil Tanpa Menghambat Ronde

Tanggal: 2027-01-01

## Tujuan
Memisahkan kelancaran permainan dari jaringan dan proses pencatatan poin. Ronde baru tidak boleh menunggu hasil ronde sebelumnya selesai disimpan.

## Perubahan
- Mengganti satu proses penyimpanan yang saling mengunci menjadi antrean hasil berurutan per sesi.
- Hasil ronde dikirim di latar belakang; proses membuat sesi ronde berikutnya tidak menunggu proses simpan.
- Setiap sesi hanya dimasukkan satu kali ke antrean di browser. Server tetap menjadi otoritas validasi jawaban, penghitungan poin, dan idempotensi.
- Antrean disimpan ke localStorage agar hasil yang belum tersimpan dapat dipulihkan setelah halaman dimuat ulang.
- Antrean dicoba kembali saat browser kembali online dan tersedia tombol **Coba Simpan Lagi**.
- Jika penyimpanan gagal, hasil tetap di antrean dan permainan tidak diminta mengulang ronde.
- ID sesi aktif memakai ref agar pesan hasil dari iframe tidak tertolak pada jeda render saat sesi baru berganti.
- Pemberitahuan hasil tertunda tidak dihapus ketika ronde berikutnya berhasil dimulai.

## Batasan dan perilaku yang disengaja
- Penyimpanan tetap membutuhkan autentikasi dan sesi server yang masih berlaku. Sesi server saat ini memiliki masa berlaku terbatas; antrean yang baru dicoba setelah sesi kedaluwarsa tidak dapat menghasilkan poin.
- Jika localStorage tidak tersedia, antrean tetap bekerja selama halaman masih terbuka, tetapi pemulihan setelah refresh tidak dijamin.
- Game offline tetap dapat dimainkan hanya selama mekanik game yang ada mengizinkan. Batch ini tidak mengubah bank soal, aturan, skor lokal, level, misi, animasi, atau kontrol.
- Batch ini memperbaiki jalur replay untuk game HTML yang sudah memakai result bridge; tidak mengklaim semua game telah terhubung ke Poin Universe atau multiplayer.
- Pembuatan sesi ronde baru tetap memerlukan layanan sesi. Perubahan ini menghilangkan ketergantungan replay pada proses *save* ronde sebelumnya, bukan menghilangkan kebutuhan sesi game.

## Pengujian kode
- Memperbarui tes replay untuk memastikan tidak ada lagi `await previousSave` atau syarat hasil lama tersimpan sebelum ronde baru.
- Menambahkan pemeriksaan antrean, deduplikasi per sesi, pemulihan localStorage, validasi data antrean, dan retry saat event `online`.
- Mempertahankan tes bridge untuk pergantian session ID dan validasi origin/source.
- CI akan menjalankan suite game/regresi, validasi Content Pack, TypeScript, dan production build sebelum merge.

## Arsip dan status
- Branch: `fix/nonblocking-game-result-queue-batch-199`.
- Perubahan kode dan tes berada di branch ini sampai pemeriksaan CI selesai.
- PR #211 merged ke `main` melalui squash commit `2b87da7554e321cc78c3d603f62ea7092c5cdde9`.
- PR CI #53158154896 lulus: 496 tes game/room/regresi, Content Pack tests, validasi Content Pack, TypeScript, dan production build.
- Main CI #53158254450 lulus seluruh tahapan yang sama.
- Code Archive #53158254631 berhasil dibuat: artifact ID `18409685861`, ukuran 1,307,654 bytes, SHA-256 `9add6aa726e63c16b42204c145486a47d2ab73c3c7c1e08a51a66dc962d6e065`, kedaluwarsa 2027-04-01.
- Vercel Production deployment `dpl_4BgBEww3Caz8Dbk72LhAonc935ZY` berstatus READY untuk commit yang sama. Alias `mini-universe.vercel.app` sudah terpasang.
- Uji perangkat nyata bukan prasyarat untuk menyelesaikan pemeriksaan kode; keterbatasan uji perangkat akan dicatat terpisah.

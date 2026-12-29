# Batch #161 — Aethelgard Edu-RPG: koneksi bank soal TKA

Tanggal: 2026-12-29

## Tujuan
Menghubungkan Aethelgard ke mekanisme paket soal yang sudah dipakai Grisan Universe, tanpa menulis ulang game, mengubah RPG menjadi kuis ber-round, atau menambah polling/database write selama gameplay.

## Perubahan
- Kartu Aethelgard tetap memakai katalog bersama, tetapi sekarang diluncurkan melalui `/games/play/[slug]` agar pemanggilan Edge Function memakai sesi login siswa yang sudah ada.
- `universe-games` mendapat action `aethelgard-question-pack`. Action ini hanya tersedia setelah autentikasi Supabase dan pemeriksaan profil player/admin yang sudah menjadi gerbang seluruh endpoint.
- Action membaca assignment dengan `game_id = aethelgard-edu-rpg`, mengambil paket TKA aktif, lalu mengirim maksimal 30 soal pilihan ganda yang sudah dinormalisasi.
- Adapter `aethelgard-tka.mjs` menjaga pasangan opsi/kunci, menolak UUID/opsi/kunci yang tidak valid, mengelompokkan materi dari subtest paket, dan memilih kumpulan soal secara deterministik per pemain.
- Wrapper mengirim bank soal ke iframe melalui pesan same-origin. Runtime memeriksa origin dan sumber window, memvalidasi bentuk soal, lalu mengganti hanya kategori yang memiliki soal valid.
- Bank bawaan tetap menjadi fallback untuk kategori yang tidak tersedia, paket kosong, atau kegagalan pemanggilan endpoint.
- Tombol kembali ke Hub memakai target top-level agar tidak membuka Hub di dalam iframe.
- Panel pengelolaan paket otomatis menampilkan Aethelgard dari katalog dan kini menjelaskan bahwa integrasi paket saat ini hanya mendukung pilihan ganda.

## Batasan yang dipertahankan
- Aethelgard tetap solo, standalone, dan `local-only` untuk hasil/leaderboard. Game ini masih RPG eksplorasi tanpa kondisi akhir ronde yang disepakati; tidak dibuat-buat sebagai skor sesi Universe.
- NPC, pemain bot, dan chat dalam game tetap simulasi lokal, bukan multiplayer online.
- Jenis soal selain pilihan ganda tetap memakai bank bawaan.
- Jika belum ada assignment aktif, Aethelgard langsung memakai bank bawaan.
- Sinkronisasi sumber TKA tetap membutuhkan konfigurasi secret server-to-server yang sudah didokumentasikan pada integrasi TKA; fitur ini tidak membaca secret dari browser dan tidak mengaktifkan secret secara otomatis.
- Soal dan kunci jawaban paket pilihan ganda dikirim ke klien game terautentikasi agar mekanisme combat lokal tetap responsif. Ini mengikuti pola game Misi Pulau yang sudah ada; bukan mekanisme ujian berpengawasan atau anti-kecurangan.

## Pengujian kode yang ditambahkan
- Normalisasi soal, UUID, tipe soal, opsi, kunci jawaban, dan penolakan data cacat.
- Pemetaan label materi dan fallback subtest dari metadata paket.
- Batas jumlah soal dan pemilihan deterministik.
- Kesesuaian opsi dengan jawaban benar.
- Katalog, wrapper, autentikasi endpoint, assignment paket, pesan same-origin, fallback bank bawaan, serta parse sintaks JavaScript inline.
- Kedua file tes Aethelgard ditambahkan ke perintah `npm run test:games`.

## Status verifikasi
- PR #160 merged ke `main` melalui squash commit `c202d5e7b48100facb0e71b844d9e58cb3900d93`.
- Mini Universe CI #1307 lulus: Content Pack tests, 389 game/regression tests, content validation, TypeScript check, dan production build.
- Supabase Functions CI #270 lulus: seluruh type-check Edge Functions termasuk `universe-games` dan adapter Aethelgard.
- CI pertama menemukan satu kegagalan klasifikasi `Tematik` yang salah terbaca sebagai Matematika; aturan diperbaiki dan seluruh tes lulus pada run berikutnya.
- Belum ada klaim uji browser/perangkat nyata. Browser E2E login siswa dan pemeriksaan perangkat tetap menjadi verifikasi lanjutan.
- Supabase Edge Function `universe-games` berhasil diperbarui ke versi 9, status `ACTIVE`, `verify_jwt=true`; checksum bundle `8ab767c6c517399be1610c53edddca79c0706fb7c03daeefa8dd3be42160e9e9`.
- Code Archive run #1866 berhasil; artifact ID `18098583585`, ukuran 971,704 byte, SHA-256 ZIP `97b79d4e6dfcd156823f6b83d7c0eb9cb2a8ad057e2efb6fe9d8d043d3967489`, berlaku sampai 2027-03-29.
- Vercel production deployment `dpl_56H6RkuLbjSqdWb3EvA8KeYnmQeW` untuk main commit `ebb00b8a3ef277df0f459d00639426edd6c44d19` berstatus `READY`; alias `mini-universe.vercel.app` terpasang.
- Pemeriksaan read-only database: tersedia 46 paket TKA aktif dan 1.252 soal pilihan ganda aktif. Belum ada assignment khusus Aethelgard, sehingga perilaku saat ini tetap memakai bank bawaan sampai paket dipilih pada panel admin. Tidak ada paket yang dipilih otomatis.

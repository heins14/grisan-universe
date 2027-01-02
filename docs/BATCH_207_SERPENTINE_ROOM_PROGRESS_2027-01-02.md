# Batch #207 — Serpentine 3D: progres bersama di Lounge
Tanggal: 2 Januari 2027

## Tujuan
Memperluas pola room-progress Batch #205/#206 ke Serpentine 3D agar pemain dalam satu room dapat melihat progres skor dan apel pemain lain, sambil tetap memainkan ronde lokal masing-masing.

## Audit dan keputusan
- Serpentine 3D sudah memiliki sesi hasil native yang terdaftar di `universe_games` melalui migration Batch #204, sehingga tidak perlu membuat registry atau migration baru.
- Game ini belum memiliki mekanisme state dunia bersama. Karena itu implementasi dibatasi pada live progress/scoreboard, sama seperti model room Dikejar Macan dan Charlie Sirkus 3D.
- Progres apel dihitung dari skor asli: setiap jawaban benar memberi 10 poin, sehingga jumlah apel terselesaikan adalah `floor(score / 10)`.
- Tidak ada sinkronisasi posisi ular, arah gerak, apel di arena, pertanyaan aktif, atau tabrakan lintas perangkat.

## Implementasi
- Menambahkan Serpentine 3D ke `lib/games/room-catalog.json` dan memberi tautan room pada katalog game.
- Mengaktifkan Serpentine 3D pada allowlist room Edge Function dan jalur `start_hub_game_room`.
- Memperluas Lounge agar host dapat memulai room Serpentine 3D (2–15 pemain) dan seluruh anggota diarahkan ke game slug/match yang sama.
- Memperluas adapter eksternal `public/games/runner-room-progress-adapter.js` untuk membaca:
  - skor;
  - jumlah apel terselesaikan dari skor;
  - status siap, bermain, jeda, dan selesai.
- Wrapper menerima progres Serpentine dengan batas 0–500 apel dan menampilkan label Apel tanpa mengubah tampilan game asli.
- Tidak ada perubahan pada HTML, CSS, kontrol joystick/keyboard, aturan ular, bank soal, tingkat kesulitan, atau mekanik game asli.
- Hasil akhir tetap disimpan oleh native result adapter yang sudah ada.

## Pengujian
- Room catalog: Serpentine selectable, judul tersedia, jumlah game room dan katalog utama sinkron, allowlist Edge Function sinkron.
- Adapter VM: membaca skor/apel, perubahan progres, status jeda dan selesai, serta mengabaikan slug tidak dikenal.
- Integration assertions: jalur Lounge, wrapper, Edge Function dan adapter eksternal aktif untuk slug Serpentine.
- Regression assertion memastikan `public/games/serpentine-3d.html` tidak memuat adapter room atau bridge baru.
- CI penuh wajib lulus: seluruh game tests, Content Pack tests/validation, TypeScript, production build, dan Supabase Functions checks.

## Database dan deployment
- Menambahkan migration `20270102030000_enable_serpentine_3d_rooms.sql` untuk memperluas constraint `racing_rooms.game_slug` dan RPC `create_racing_room`. Registry `universe_games` tidak perlu diubah karena slug Serpentine sudah terdaftar dari Batch #204.
- Perubahan Edge Function `racing-lobby` harus dideploy setelah CI lulus.
- Vercel production hanya setelah PR merge dan CI main berhasil.
- Arsip kode dijalankan setelah seluruh dokumentasi deployment dan checksum diperbarui.

## Batas multiplayer
Room Serpentine 3D adalah **shared live progress**, bukan dunia ular multiplayer. Setiap pemain tetap mengendalikan ular dan menyelesaikan soal pada perangkatnya sendiri. Tidak ada klaim bahwa posisi, arah, atau tabrakan ular tersinkron.

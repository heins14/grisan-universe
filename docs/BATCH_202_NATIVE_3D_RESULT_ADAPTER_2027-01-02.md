# Batch #202 — External Native 3D Game Result Adapter

Tanggal: 2027-01-02

## Tujuan
Menghubungkan hasil akhir Aethelgard Edu-RPG 3D dan Legenda Pecahan 3D ke sesi serta rekap Poin Universe tanpa mengubah file game asli.

## Batas perubahan
- Tidak mengubah source di UploadGame untuk kedua game.
- Tidak mengubah public/games/aethelgard-edu-rpg-3d.html dan public/games/legenda-pecahan-3d.html.
- Katalog meluncurkan kedua game melalui halaman Hub yang memasang adapter eksternal setelah dokumen game asli selesai dimuat.
- Adapter membaca penanda akhir misi Aethelgard dan panel akhir pertandingan Legenda dari DOM yang sudah ada.
- Adapter mengirim satu event completion per sesi melalui universe-result-bridge.js.
- Saat Legenda dimainkan ulang, adapter meminta sesi platform baru tanpa menunggu penyimpanan sebelumnya.
- Hasil disimpan melalui complete_universe_game_session; rekap skor native disimpan terpisah pada universe_game_sessions.native_score.
- Registry memberi 10 Poin Universe untuk event penyelesaian yang divalidasi oleh sesi server. Skor native dicatat terpisah dan tidak mengganti rumus poin asli game.

## Alur
1. Hub membuka sesi server untuk slug game native.
2. Iframe memuat file asli apa adanya.
3. Setelah load, parent memasang universe-result-bridge.js dan native-game-result-adapter.js di dokumen iframe same-origin.
4. Aethelgard mengirim event saat dialog misi utama menyatakan selesai. Legenda mengirim event saat panel akhir pertandingan tampil.
5. Server menyelesaikan sesi secara idempoten, mencatat 10 Poin Universe dan skor native.
6. Pada Legenda, tombol main lagi memulai sesi server baru; game asli tetap mengendalikan replay.

## Pengujian
- scripts/aethelgard-legenda-3d.test.mjs tetap memverifikasi source publik byte-for-byte sama dengan file UploadGame asli.
- scripts/native-game-result-adapter.test.mjs menguji observer misi Aethelgard, observer game-over/replay Legenda, katalog, sesi platform, dan penyimpanan skor.
- Tes adapter dimasukkan ke npm run test:games.
- Tes browser-level memverifikasi deteksi event dan request sesi baru; CI diperlukan untuk validasi integrasi build/TypeScript dan keseluruhan regresi.

## Batasan yang belum diklaim
- Ini adalah integrasi hasil akhir, bukan sinkronisasi dunia realtime lintas perangkat.
- Legenda sudah memiliki modul online bawaan, tetapi koneksi Firebase bawaan belum otomatis menjadi room Lounge Grisan. Sinkronisasi room lintas platform memerlukan adapter multiplayer terpisah; jangan mengganti atau menonaktifkan mode lokal/solo.
- Aethelgard tidak memiliki penanda game-over tunggal; adapter menggunakan dialog penyelesaian misi utama yang sudah ada. Tidak mengubah quest atau gameplay loop.
- Skor Aethelgard yang direkap adalah ringkasan progres (level dan gold) dari HUD, bukan skor kompetitif baru.
- Jangan mengklaim multiplayer lintas platform sampai room dan state benar-benar tersinkron pada dua sesi terpisah.

## Source parity
Source game asli tetap menjadi source of truth dan tes byte-for-byte Batch #201 wajib tetap lulus.

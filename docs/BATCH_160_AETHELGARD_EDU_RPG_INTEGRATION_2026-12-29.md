# Batch #160 — Integrasi Aethelgard Edu-RPG

Tanggal: 2026-12-29

## Sumber dan keputusan
- Sumber asli: `aethelgard_edu_rpg.html` di root repository, dipertahankan tanpa ditimpa.
- File runtime: `public/games/aethelgard-edu-rpg.html`.
- Katalog bersama: `app/games/catalog.ts`, sehingga kartu muncul di Hub Game dan penemuan game Lounge.
- Mode: solo, standalone, tanpa room multiplayer. NPC/bot/chat di dalam game adalah simulasi lokal, bukan pemain online.
- Result policy: local-only. RPG ini berupa eksplorasi berkelanjutan, progres dan reward dihitung lokal, bukan satu ronde terbatas dengan paket soal server yang dapat diverifikasi. Karena itu tidak dibuat-buat sebagai skor leaderboard atau sesi Supabase.

## Integrasi dan penyesuaian
- Game dipindahkan sebagai file statis di `public/games/`, bukan ditulis ulang menjadi Next.js.
- Ditambahkan tombol kembali ke Hub Game pada HUD setelah petualangan dimulai.
- Chat dan sapaan quest menggunakan `textContent` untuk mencegah input nama/pesan diperlakukan sebagai HTML.
- Gameplay canvas, gerak WASD/panah, kontrol sentuh, NPC, misi, monster, combat quiz, XP, gold, level, toko, dan pengaturan materi tetap dipertahankan.
- Tidak ada request Supabase selama permainan, polling, tabel baru, atau dependency backend.

## Pengujian
- Tes katalog bersama, path publik, tombol kembali, kontrol utama RPG, dan kebijakan local-only.
- Tes parse sintaks inline JavaScript melalui Node VM.
- Tes memastikan game tidak menyisipkan koneksi Supabase atau bridge hasil yang tidak cocok dengan desain RPG tanpa akhir.
- CI penuh dan pemeriksaan browser desktop/HP harus selesai sebelum merge/deploy. Browser E2E terautentikasi dan penggunaan perangkat nyata tetap dicatat terpisah.

## Batasan yang disengaja
- Tidak masuk pilihan room multiplayer karena NPC/chat saat ini hanya simulasi lokal.
- Belum masuk Poin Universe/Hall of Fame. Menambahkan poin dari XP/gold/monster kills browser-side tanpa aturan server yang cocok akan membuat leaderboard tidak dapat dipercaya.
- Progres saat ini bersifat sesi browser; penyimpanan lintas perangkat tidak ditambahkan pada batch integrasi awal.

## Status
- Branch: `feat/aethelgard-edu-rpg-integration-batch-160`.
- PR #159 merged ke `main` melalui squash commit `c0eaecfcfa1bd9a9c6ac17a32d998067f4cfb843`.
- GitHub Actions CI #1302 lulus seluruh tahapan: dependency install, Content Pack tests, game/core/room/regression tests, content validation, TypeScript, dan production build.
- Sumber asli, runtime copy, katalog, tes, dan dokumen integrasi tersimpan di Git pada commit merge ini.
- Code Archive #1859 berhasil dibuat: artifact ID `18096912527`, ukuran 967,913 bytes, SHA-256 `55fd6f0628d69ebc4dbdd161e1d3a23430d438b6cde418dafae2fbae61eb1bc0`.
- Deployment Production menunggu CI main untuk commit final dokumentasi.
- Browser desktop/HP E2E serta uji login siswa/hasil leaderboard tidak termasuk karena game ini sengaja local-only; verifikasi visual tetap perlu dilakukan di perangkat.

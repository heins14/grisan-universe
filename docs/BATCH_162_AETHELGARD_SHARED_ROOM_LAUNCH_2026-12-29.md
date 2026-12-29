# Batch #162 — Aethelgard: shared-room start dari Lounge

Tanggal: 2026-12-29

## Tujuan
Menambahkan Aethelgard ke pilihan room Lounge dengan memanfaatkan room, membership, Presence, chat, dan private Broadcast yang sudah ada. Tidak membuat backend multiplayer baru dan tidak mengubah RPG lokal menjadi gameplay realtime.

## Perubahan
- Katalog Hub memberi Aethelgard tautan MAIN BERSAMA ke /lounge?game=aethelgard-edu-rpg; jalur main mandiri tetap tersedia.
- Room catalog menambahkan Aethelgard sebagai game room kelima. Allowlist Edge Function racing-lobby disamakan.
- Host memulai melalui aksi start_hub_game_room yang sudah ada. Server memeriksa game aktif, kepemilikan host, membership, status room, masa berlaku, dan jumlah pemain 2–15.
- Server membuat satu active_match_id, mengubah status room menjadi starting, lalu mengirim private Broadcast game_start. Jika Broadcast gagal, status room dikembalikan ke waiting dan match ID dibersihkan.
- Anggota room menerima sinyal dan diarahkan ke route Aethelgard. Tombol MAIN SEKARANG tetap menjadi fallback bila Broadcast terlewat.
- Route player tetap memakai autentikasi dan adapter paket soal Batch #161. Link kembali mengarah ke Lounge bila route dibuka dari room.
- Migration menambahkan slug Aethelgard pada constraint room dan validasi create_racing_room, tetap membatasi akses RPC ke service_role.
- Fungsi create_racing_room mempertahankan guard Production untuk menolak host yang masih memiliki attempt practice solo aktif (active_solo_attempt), selain pemeriksaan membership yang sudah ada.
- Label room membedakan Aethelgard dari game HTML yang sudah punya hasil poin otomatis.

## Batas multiplayer yang sengaja dinyatakan
Ini adalah shared-room / simultaneous-start, bukan MMORPG realtime:
- Pemain berkumpul di room yang sama, dapat melihat roster, status online, avatar, dan chat room yang sudah tersedia.
- Host memulai; anggota menerima satu sinyal start bersama.
- Setelah masuk game, setiap pemain menjalankan dunia, pertempuran, progres, dan NPC secara lokal di perangkat masing-masing.
- Posisi karakter, monster, combat, quest state, loot, dan chat di dalam dunia Aethelgard belum disinkronkan antar-pemain.
- Aethelgard tetap playMode: solo, resultPolicy: local-only; tidak membuat leaderboard atau poin palsu.
- Mode mandiri dan bank soal bawaan tetap tersedia. Paket TKA Batch #161 tetap dimuat melalui wrapper terautentikasi.

## Pengujian kode
- Room catalog: slug unik, enabled game, server allowlist sinkron.
- SQL migration: constraint game slug, validasi parameter RPC, dan grant service_role.
- Lobby action: host-only, anggota room, room waiting/belum expired, jumlah 2–15, match ID tunggal, rollback status jika broadcast gagal.
- Room UI: start oleh host, broadcast route, fallback manual, dan link kembali ke room.
- Katalog Aethelgard: jalur standalone + room, tetapi gameplay solo dan hasil lokal.
- Jalur wrapper: action paket soal tetap dipakai dan roomId mengaktifkan navigasi kembali ke Lounge.
- Jalankan keseluruhan npm run test:games, npm run typecheck, Content Pack validation, Supabase Functions typecheck, dan production build pada CI.

## Status rilis
- Perubahan berada pada branch feat/aethelgard-shared-room-launch-batch-162.
- Migration harus diterapkan ke Supabase Production dan Edge Function racing-lobby diperbarui setelah review CI.
- Vercel Production baru diperbarui setelah merge dan build lulus.
- Belum mengklaim uji browser dua akun/perangkat nyata, reconnect Realtime lapangan, ataupun sinkronisasi gameplay dalam dunia Aethelgard.

## Tahap berikutnya
Setelah shared-start stabil, opsi paling sederhana untuk multiplayer in-world adalah menambah snapshot posisi avatar berfrekuensi rendah melalui Broadcast room yang sama, tanpa menulis posisi ke PostgreSQL. Quest/combat/reward sync tidak termasuk sampai protokolnya dirancang dan diuji terpisah.

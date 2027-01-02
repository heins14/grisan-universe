# Batch #223 — Pemulihan skor antrean hasil game

Tanggal: 2 Januari 2027
Basis audit: Batch #221 dan #222; commit awal `16d4557f59bf7ab0a0a1a2ca38eb53145a7c20fc`.

## Catatan audit alur

Audit jalur hasil native menelusuri alur berikut: pembuatan sesi server melalui `universe-games?action=start`; pengiriman hasil dari iframe melalui `universe-result-bridge.js`; validasi origin, sumber iframe, slug, dan session ID di halaman player; antrean simpan lokal; pemanggilan `universe-games?action=complete`; RPC penyelesaian native; pencatatan `player_point_events`; dan pembacaan agregat leaderboard/Hall of Fame.

### Matriks jalur

- 13 game native memakai adapter hasil bersama dan RPC `complete_native_universe_game_session`.
- Grisan Circuit dan Misi Pulau memakai alur hasil khusus dan tidak boleh dialihkan ke formula native umum.
- Adapter native hanya mengirim hasil akhir satu kali per sesi; ronde berikutnya meminta sesi server baru.
- RPC native mengunci baris sesi, mengembalikan hasil yang sudah selesai sebagai duplikat, dan memakai `reference_key` unik agar event poin tidak berlipat.
- Skor asli disimpan terpisah dari Poin Universe; konversinya merupakan bonus tambahan.

## Temuan Batch #223

Pemulihan antrean `grisan-universe:pending-results:v1` memvalidasi lalu membangun ulang hasil dari localStorage, tetapi sebelumnya tidak menyalin `item.score` ke objek hasil yang dipulihkan. Ketika penyimpanan gagal, pengguna memuat ulang halaman, lalu antrean mencoba ulang, skor native terkirim sebagai nilai default 0. Dampaknya bonus konversi skor bisa hilang meskipun jawaban, metrik, dan ID sesi masih tersimpan.

## Perbaikan

- Validasi skor tersimpan sebagai integer dalam rentang 0 sampai 1.000.000.000.
- Pulihkan properti `score` ke objek antrean; entri lama yang belum memiliki properti tersebut tetap kompatibel dengan nilai default 0.
- Tambahkan regression test agar pemulihan skor, validasi rentang, dan pengiriman skor ke endpoint complete tidak terputus.
- Tidak mengubah gameplay, kontrol, rumus reward, atau skema database.

## Hasil pemeriksaan alur yang sudah dibaca

| Tahap | Hasil pemeriksaan kode |
|---|---|
| Buat sesi | Sesi dibuat server-side dan terikat ke pemain serta season aktif. |
| Kirim hasil iframe | Bridge memeriksa parent/origin, session, slug, dan metrik. |
| Validasi halaman | Pesan harus berasal dari iframe aktif dan session aktif. |
| Antrean gagal-simpan | Antrean disimpan ke localStorage dan dapat dicoba ulang. Temuan skor hilang diperbaiki pada batch ini. |
| Penyelesaian server | Edge Function memilih RPC native hanya saat metrik native tersedia; jalur legacy tetap terpisah. |
| Idempotensi poin | RPC mengunci sesi dan memakai reference key unik untuk menghindari poin ganda. |
| Hall of Fame | Perlu verifikasi agregasi aktif/season dan integrasi data live pada audit terpisah; tidak diklaim selesai hanya dari pembacaan jalur submit. |

## Status verifikasi

- PR #238 merged ke main pada commit `a58953219c3b39f0a685c7ef2da3f3c8c1927846`.
- CI run `53274313070` sukses: Content Pack tests, regression suite game/room/website, validasi Content Packs, TypeScript, dan production build.
- Code Archive run `53274313180` sukses. Artifact `18456645833`, ukuran 1.447.179 byte, SHA-256 `5867bbfbe234f7ef68c551eaa5f3c174952a5f2b606ff34b6cb6c00c4d6b6eba`.
- Vercel production deployment `dpl_8MgFnvQTnvLUqvR66FKFUedPw1Ee` berstatus READY dan alias `mini-universe.vercel.app` aktif.
- Belum dilakukan uji perangkat fisik, jaringan terputus nyata, atau multiplayer langsung.
- Catatan ini menjadi acuan audit; audit berikutnya hanya mengulang tahap yang berubah atau yang belum terverifikasi, bukan mengulang semua pemeriksaan tanpa alasan.

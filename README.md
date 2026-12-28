## Batch #148 — Pengaturan Kamera Fleksibel Misi Pulau (28 Desember 2026)

- Popup kamera dengan slider jarak 6–28 (default 17), sudut 15–65°, sensitivitas 0,5×–3,5×, dan FOV 40–75°.
- Perubahan diterapkan langsung tanpa reload; reset mengembalikan nilai awal. Orbit kiri/kanan lebih presisi (15° per tekan).
- Loop Three.js membaca pengaturan dari ref; update proyeksi hanya ketika FOV berubah. Tidak menambah dependency, jaringan, polling, penyimpanan lokal, atau Supabase write.
- Regression tests ditambah untuk kontrol dan layout popup mobile.
- Detail: [Batch #148](docs/BATCH_148_MISI_PULAU_CAMERA_SETTINGS_2026-12-28.md).

## Batch #147 — Perapian Mobile Misi Pulau (28 Desember 2026)

- Panel progres dipadatkan; panel soal tampil selebar layar dengan tinggi adaptif, scroll internal, dan ditempatkan di atas D-pad.
- D-pad mendapat jalur bawah terpisah, target sentuh 42–44px, dan safe-area inset; HUD bawah disembunyikan pada mobile.
- Stage mengikuti dynamic viewport height.
- Kamera dapat di-zoom 5–14 unit dengan transisi halus; orbit kiri/kanan dan reset tetap tersedia.
- Tidak mengubah aturan game, skor, save, room, Realtime, Supabase, atau database.
- PR #147 merged: bdc54394ad4ecbade48df86704b0d375d5b3c68e.
- CI sukses: 360/360 game/regression tests, 4/4 Content Pack tests, validation, TypeScript, dan Production build.
- Production READY: dpl_DffBPTeLQvasBiqQreLYGDTTqeeG; /games/misi-pulau HTTP 200; tanpa Preview deployment.
- Code Archive: artifact 18013346193, 919,595 bytes, SHA-256 4ee313824304e3289f13df1e1dcd8c70ffecc0d99a431831cef817d0c429ad5a.
- Browser E2E 360px/390px dan uji perangkat Android fisik masih terbuka.
- Detail: [Batch #147](docs/BATCH_147_MISI_PULAU_MOBILE_CAMERA_HUD_2026-12-28.md).

## Batch #146 — Penyegaran Daftar Room Saat Kembali ke Lounge (28 Desember 2026)

- Daftar room kini disegarkan ketika tab/window Lounge kembali aktif atau halaman dipulihkan dari cache browser.
- Event `focus`, `pageshow`, dan `visibilitychange` digabung dengan jeda 1,5 detik agar satu perpindahan tab tidak memicu request berulang.
- Penyegaran hanya aktif ketika pengguna berada di lobby list, halaman sudah selesai loading, dan akun masih masuk.
- Tidak menambah polling berkala, koneksi Realtime global, schema, migration, Edge Function, atau request gameplay. Batas endpoint tetap 15 room.
- Regression tests ditambahkan untuk siklus tab dan batas 15 room.
- PR [#146](https://github.com/heins14/grisan-universe/pull/146) merged pada `f4b007b461581aead5d85185c26603a0626496fe`. PR CI #52201531746 dan Main CI #52201662864 SUCCESS: game/regression 358/358, Content Pack 4/4, validation, TypeScript, dan Production build lulus.
- Vercel Production READY: deployment `dpl_GC7XmturCwJN9QFLEcQm7jJZ6N85`, alias `https://mini-universe.vercel.app`; smoke request `/lounge` HTTP 200. Tidak ada Preview deployment.
- Code Archive run #52201662775 SUCCESS; artifact `18011403875`, 916,835 bytes, SHA-256 `b89a7ddf28d34661ebe7f36575704b74050bcb043f472819d9259d0a2fff29d9`, expires 2027-03-28.
- Browser tab sleep/wake E2E dan tes perangkat fisik masih belum dilakukan.
- Detail: [Batch #146](docs/BATCH_146_LOUNGE_ROOM_LIST_FOCUS_REFRESH_2026-12-28.md).

## Batch #145 — Pemulihan Sinkronisasi Selesai Misi Pulau (28 Desember 2026)

- Status pemain selesai kini dikirim melalui Broadcast dengan acknowledgement; flag lokal hanya ditandai terkirim setelah Realtime mengonfirmasi penerimaan.
- Saat channel tersambung kembali, klien meminta snapshot room otoritatif dari `racing-lobby get`, menggabungkan `finishedPlayerIds` dari `misi_pulau_records`, lalu mencoba mengirim ulang sinyal pemain yang sudah selesai.
- Setelah hasil pemain tersimpan, sinyal selesai dikirim ulang agar host yang sedang aktif mendapat pembaruan setelah sumber data durable tersedia.
- Ditambahkan tombol retry sinkronisasi ketika sinyal gagal; host juga dapat mencoba menutup room lagi setelah request gagal/throw karena lock proses kini dilepas di jalur error.
- Tidak mengubah schema, migration, RPC, Edge Function, aturan game, skor, atau jumlah request saat gameplay berjalan. Perubahan hanya pada client Misi Pulau dan regression tests.
- PR [#145](https://github.com/heins14/grisan-universe/pull/145) merged pada `2added82e09d466ef8526ff16a3f8e9ff29f9016`. PR CI #52200985880 dan Main CI #52201114434 SUCCESS: game/regression 356/356, Content Pack 4/4, validation, TypeScript, dan Production build lulus.
- Vercel Production READY: deployment `dpl_3Kye1TgfvAfgagDJn75W3iFtthRt`, alias `https://mini-universe.vercel.app`; smoke request `/lounge` HTTP 200. Tidak ada Preview deployment.
- Code Archive run #52201114393 SUCCESS; artifact `18011808794`, 914,962 bytes, SHA-256 `293109d309ed49a82bc3335a32ffa85f5de4589b50a5d0feb40690a55b4b3243`, expires 2027-03-28.
- Tes dua akun browser, pemutusan/pemulihan jaringan nyata, dan perangkat fisik masih belum dilakukan.
- Detail: [Batch #145](docs/BATCH_145_MISI_PULAU_FINISH_RECONNECT_2026-12-28.md).

## Batch #144 — Ketahanan Panel Hall of Fame (28 Desember 2026)

- Menutup celah status loading yang dapat macet jika request leaderboard reject; error Supabase, exception jaringan, dan respons kosong kini ditangani dan request aktif selalu melepas busy state.
- Memakai satu Supabase browser client stabil dan request sequence guard agar respons tab/lingkup lama tidak menimpa pilihan terbaru; request juga diinvalidasi saat panel unmount.
- Tab mode/lingkup memiliki `aria-pressed`; loading menggunakan live status dan kegagalan memakai alert.
- Tidak mengubah endpoint/payload, sumber data, ranking, season, tabel, RLS, gameplay, atau alur Solo/Room; tanpa polling, Realtime baru, library, atau migration.
- Regression coverage baru masuk ke `scripts/lounge-visual-blueprint.test.mjs`.
- PR [#144](https://github.com/heins14/grisan-universe/pull/144) merged pada `c27de7be0ae0c2da31a2786517110864eed0d67b`. PR CI #52199972563 dan Main CI #52200069327 SUCCESS: game/regression 354/354, Content Pack 4/4, validation, TypeScript, dan Production build lulus.
- Vercel Production READY: deployment `dpl_F3gyrUtLG8wutXtSjhCo396Nk9yE`, alias `https://mini-universe.vercel.app`; smoke request `/lounge` HTTP 200. Tidak ada Preview deployment.
- Code Archive run #52200069342 SUCCESS; artifact `18011612409`, 912,595 bytes, SHA-256 `6cc3d8b7c3f5e5abfbf16e04ce9b7aa87dfde3612023f4a3844df7b7e778d6a2`, expires 2027-03-28.
- Browser E2E desktop/mobile, jaringan putus/lambat, dan tes perangkat fisik masih belum diverifikasi.
- Detail: [Batch #144](docs/BATCH_144_HALL_OF_FAME_RESILIENCE_2026-12-28.md).

## Batch #143 — Detail Katalog Game Lounge (28 Desember 2026)

- Katalog game memakai satu sumber data `universeGames`; setiap item menampilkan kategori, judul, subtitle, deskripsi, mode main, kebijakan hasil, dan aksi solo/room sesuai kemampuan item.
- Tujuh item memiliki mini-art berbeda dari CSS lokal (hutan, sirkus, lintasan, pulau, tarik tambang, taman ular, kartu ingatan); tidak ada remote image atau texture baru.
- Kartu room memakai kembali identitas game, subtitle, dan deskripsi dari katalog; kode, roster, kapasitas, host, dan tombol gabung tetap utuh.
- Art tetap ringan: tanpa request gambar tambahan, tanpa scene/geometry WebGL baru, tanpa library/font baru; blur panel utama diturunkan 12px → 5px.
- Regression test tambahan mencakup semua item, art theme, play mode/result policy, room metadata, dan batasan asset.
- Detail: [Batch #143](docs/BATCH_143_LOUNGE_GAME_CATALOG_DETAIL_2026-12-28.md). Batch #143 merged pada `3e533c70e4e857ad5d991a930a13248a9c1b86ad`; CI main #52185186916 SUCCESS: 352/352 game/regression tests, Content Pack 4/4, validation, TypeScript, dan Production build lulus ([run #52185186916](https://github.com/heins14/grisan-universe/actions/runs/52185186916)). Vercel Production READY (`dpl_8n14YghJ6KE8rVGBPaQBj5rJs1mW`, alias `mini-universe.vercel.app`). Code Archive merge commit artifact #18005104117, 910,495 bytes, SHA-256 `5b69c1c515778ba3a851dab75b8a6d32349bd6e5a80be55eda05c7b9231cb32a`, expires 2027-03-27.

## Batch #142 — Penyelarasan 3D Ruang Aktif (28 Desember 2026)

- Scene room aktif kini memakai palet Sunny Garden Clubhouse dan memiliki facade/jendela, trophy wall/podium, Room Board, kiosk chat, welcome arch, sofa, dan ring plaza.
- Portal masuk memakai warna turquoise; petunjuk UI diselaraskan. Gerak avatar, sinkronisasi roster, portal entry, dan alur host start dipertahankan.
- Render budget disamakan: antialias off, pixel ratio max 1.1 mobile / 1.25 desktop; render pause saat tab tersembunyi, viewport awal diguard, cleanup listener/resources.
- Regression test baru mencakup landmark scene aktif, render lifecycle, kontrol avatar, portal, dan participant sync.
- Detail: [Batch #142](docs/BATCH_142_ACTIVE_ROOM_CLUBHOUSE_2026-12-28.md). Batch #142 merged pada `5e9a92082e13fb26b1a5e2a798b3f3c2a2d06310`; CI main #52182246221 SUCCESS: 349/349 game/regression tests, Content Pack 4/4, validation, TypeScript, dan Production build lulus. Vercel Production READY (`dpl_9AwgFfh5YxnD8xWCfm7c4K2kKrwK`, alias `mini-universe.vercel.app`). Code Archive #18004568164, 904,894 bytes, SHA-256 `7d46eafc6d2b839134c55433a31aeedf1b3b2c3fe7ec616f128f240f7cbac4a7`, expires 2027-03-27.

## Batch #141 — Implementasi Awal Lounge Clubhouse 3D (28 Desember 2026)

- Source reconnaissance memastikan route Lounge berada di `app/lounge/room.tsx`, scene room aktif di `app/components/three-world-scene.tsx`, leaderboard di `app/lounge/leaderboard.tsx`, dan backend room di `supabase/functions/racing-lobby/index.ts`.
- Halaman discovery kini memasang scene Three.js clubhouse dengan plaza, facade/jendela, portal game, sofa, trophy wall, Room Board, chat kiosk, welcome arch, dan taman.
- Panel React tetap menjadi sumber teks, kontrol, form, katalog, dan data; panel diberi surface ivory/navy yang terbaca di atas scene serta breakpoint tablet/mobile.
- Daftar room backend kini memfilter game allowlist dan mengembalikan maksimal 15 waiting rooms (sebelumnya 12).
- Regression test visual/source-contract ditambahkan ke `npm run test:games`; PR CI SUCCESS: 346/346 game/regression tests, Content Pack 4/4, Content Pack validation, TypeScript check, Production build, dan Supabase Functions CI.
- Alur auth, Solo/Room, create/join, ready, host start, chat ephemeral, leave, dan leaderboard dipertahankan. Tidak ada migration/schema/RLS/scoring change.
- Browser screenshot desktop/mobile, tes perangkat GPU fisik, E2E dua akun, dan load test 15 pemain belum diklaim selesai. Hub Games masih menjalankan sesi individual setelah sinyal mulai bersama; belum ada shared gameplay state.
- Tidak ada Preview/Production deployment. Code Archive menunggu merge + CI sukses di main, lalu artifact, size, SHA-256, dan retensi wajib diverifikasi.
- Detail implementasi dan QA: [Batch #141](docs/BATCH_141_LOUNGE_IMPLEMENTATION_2026-12-28.md). Blueprint visual: [Lounge Visual Blueprint](docs/LOUNGE_VISUAL_BLUEPRINT_BATCH_141_2026-12-27.md).

## Batch #140 — Audit Sinkronisasi Multiplayer & Room Lounge (27 Desember 2026)

- Audit read-only Production dan source untuk lifecycle room, Realtime Broadcast/Presence, Grisan Circuit, Misi Pulau, Hub Games, dan daftar Lounge.
- Infrastruktur dasar room terpasang: trigger invalidasi `room_changed`, private room broadcast/presence policies, membership satu room per pemain, dan snapshot authoritative melalui Edge Function `racing-lobby` v19.
- Circuit mengirim posisi peer melalui broadcast 250 ms dan membuang posisi yang lebih lama dari 3 detik; skor/attempt tetap server-authoritative.
- Temuan utama: Hub Games (`dikejar-macan`, `charlie-sirkus-3d`) saat ini hanya menerima sinyal mulai bersama; wrapper membuat sesi individual dan tidak meneruskan `roomId`/`matchId` ke iframe. Belum ada state/gameplay/result synchronization antar pemain.
- Temuan utama: Misi Pulau Room adalah parallel individual runs (copy UI menyatakan sesi masing-masing); client tidak mengirim/menangani `player_move` meskipun policy tersedia. `player_finished` bersifat broadcast satu kali, dan snapshot room tidak dimuat ulang otomatis pada setiap reconnect SUBSCRIBED.
- Temuan Lounge: daftar room hanya dimuat saat masuk, setelah keluar, atau refresh manual; tidak ada invalidasi global/Realtime untuk daftar waiting room. `racing-lobby` membatasi daftar menjadi 12 room, bukan 15.
- Status siap disimpan dan dibroadcast, tetapi memang tidak menjadi syarat start (`make_room_ready_optional`). Presence menghitung koneksi Realtime, bukan jaminan pemain sedang aktif bermain.
- Production read-only pada audit: `racing-lobby` v19, `racing-game` v27; trigger room/member terpasang; policy room broadcast/presence dan Circuit/Misi tersedia; saat pemeriksaan terdapat 0 room dan 0 membership, sehingga uji konkurensi dua akun/15 pemain tidak dapat disimpulkan dari data aktif.
- Batch ini audit dan dokumentasi saja; tidak mengubah runtime, schema, data, Edge Functions, atau Production. Uji nyata multiakun/perangkat dan load test belum dilakukan.
- Berikutnya: perbaiki reconnect/finalization Misi Pulau, room list invalidation + kapasitas tampilan 15, lalu desain room-aware adapter dan shared-state contract untuk Hub Games sebelum menyebutnya multiplayer tersinkron.

## Batch #139 — Rekonsiliasi status lifecycle Grisan Circuit (27 Desember 2026)

- Audit ulang membuktikan tiga P1 Batch #122 sudah ditangani oleh Batch #123 / PR #119 (commit `7f3e21d2358b8128a7bc8f8af526e90164c0cfdb`): recovery attempt Solo idempotent, guard Solo-vs-room konsisten, dan reconnect sesi `starting/racing` tidak lagi bergantung pada status aktif katalog.
- Production database memuat migration lifecycle `20261226233627_20261227010000_serialize_circuit_solo_and_room_lifecycle`; definisi `start_racing_practice_attempt`, `join_racing_room`, dan `start_racing_room` diverifikasi langsung secara read-only.
- Edge Function Production `racing-game` v27 dan `racing-lobby` v19 masing-masing cocok byte-for-byte dengan `main` pada `supabase/functions/.../index.ts`.
- Regression coverage tersedia pada `scripts/racing-attempt-recovery.test.mjs` dan `scripts/racing-room-lifecycle.test.mjs`. Batch #123 CI: 312/312 game/regression tests, Content Pack 4/4, TypeScript, Production build, Supabase Functions CI, dan Database Migration CI lulus.
- Code Archive Batch #123: [run #52025677564 SUCCESS](https://github.com/heins14/grisan-universe/actions/runs/52025677564), artifact `17942680230`, 841.106 byte, SHA-256 `ea0d3da1e69da4c13f5179b047ad8192882896447620e8c69e86ba5f3ba5bbea`.
- Tidak ada perubahan runtime/database/Production pada Batch #139; ini verifikasi dan koreksi dokumentasi berdasarkan implementasi yang sudah ada. Browser E2E dua akun/perangkat, uji WebGL lintas perangkat, dan load test 15 pemain masih belum dibuktikan.
- Audit selanjutnya beralih dari tiga P1 yang sudah ditutup ke validasi browser/reconnect nyata dan sisa temuan P2 Batch #122; tidak membuat ulang perbaikan yang sudah ada.

## Batch #138 — Sinkronisasi Master dan Arsip Proyek (27 Desember 2026)

- Memperbarui ringkasan status utama agar tidak lagi berhenti pada Batch #122.
- Kondisi terbaru: Batch #132 lingkungan hutan Serpentine sudah dirilis ke Production; Batch #135 optimasi render Serpentine sudah merged dan Production terverifikasi READY; Batch #136–#137 melengkapi catatan render budget, QA browser, deployment, dan arsip.
- Optimasi render: antialias dimatikan, pixel ratio dibatasi responsif (maksimum 1.1 mobile / 1.25 desktop), dan realtime shadow map dinonaktifkan. Mekanik, kamera, kontrol, kuis, skor, collision, dan tema dipertahankan.
- QA otomatis Serpentine mencakup start → apel → kuis salah/benar → skor/pertumbuhan → pause/resume → collision → game over → restart; uji joystick dan self-collision dilakukan melalui emulasi browser. Pengujian perangkat fisik/GPU nyata tetap terbuka.
- PR runtime #135 merged; dokumentasi terkait #136 dan #137 merged. Code Archive #52087055846 SUCCESS untuk commit dokumentasi `0bf793fde77771d5b109f9764dd91c3dede6d152`.
- Tiga temuan P1 Grisan Circuit dari Batch #122 telah ditangani pada Batch #123 / PR #119; bukti source, migration, CI, dan kesesuaian Production dicatat pada Batch #139.
- Tidak ada perubahan runtime, database, Supabase, atau Production dalam Batch #138. Tidak ada Preview deployment. Dokumentasi ini tidak mengklaim audit seluruh Universe selesai.
- Berikutnya: lanjutkan validasi browser/reconnect nyata dan audit sisa temuan P2 serta cakupan Universe lain.

## Batch #122 — Audit Integritas Alur Grisan Circuit (27 Desember 2026)

- Audit tahap 1 menelusuri alur Solo/Room dari halaman, Edge Function, RPC, schema/index, trigger, RLS, data dan log Production.
- Tidak ada perubahan runtime/database/Production. Audit mengidentifikasi dua celah P1: attempt Solo tidak dapat ditemukan kembali setelah reload/respons start hilang; reconnect `start_room` diblokir jika game dinonaktifkan setelah room berjalan.
- Temuan P2: definisi waktu finish server berbeda dari gerbang finish visual; tidak ada fallback gameplay jika WebGL gagal; frekuensi broadcast 250 ms perlu diukur.
- Production read-only: Circuit aktif, season aktif, bank fallback 20 soal lolos validasi aritmetika, tidak ada attempt aktif/room aktif. Edge Functions racing-game v26, racing-lobby v17.
- Tidak ada klaim audit seluruh sistem selesai. Cakupan Misi Pulau, HTML games, admin/profil, katalog dan leaderboard berlanjut.
- Status arsip: PR [#118](https://github.com/heins14/grisan-universe/pull/118) merged ke `main` pada commit `b39f7d18de214ca659674a4d275a4a2ec9bbe01a`. CI runtime sengaja tidak dijalankan karena perubahan hanya dokumentasi (`paths-ignore`); tidak ada klaim tes kode baru pada batch ini. Code Archive [#52023562939](https://github.com/heins14/grisan-universe/actions/runs/52023562939) SUCCESS; artifact `17942040137`, 832.280 byte, SHA-256 `6c3e8585b00a352e0f15025cba3c9a24ba9fbd1c119aee8193a1ddf94ae02896`, retensi sampai 26 Maret 2027. Tidak ada deploy Production.
- Audit lintas aksi juga menemukan pemain dapat bergabung ke room saat masih memiliki attempt Solo aktif. `join_racing_room` tidak memeriksa attempt tersebut, tetapi `start_racing_room` menolak start jika anggota memiliki attempt aktif apa pun. Hasilnya pemain sudah masuk room, tetapi host tidak dapat memulai. Perlu validasi yang sama di join atau alur penyelesaian attempt yang jelas; jangan otomatis menggagalkan attempt pemain.
- Detail bukti, risiko, serta urutan tes/perbaikan: [Batch #122](docs/BATCH_122_CIRCUIT_INTEGRITY_AUDIT_2026-12-27.md).

## Batch #121 — Perbaikan HTTP 500 Leaderboard Tanpa Sesi (27 Desember 2026)

- Audit log Production memastikan 43 request POST leaderboard tanpa JWT menghasilkan HTTP 500, sedangkan 16 request POST dengan sesi valid berhasil HTTP 200.
- Akar masalah: pemeriksaan awal menggabungkan konfigurasi server dan header Authorization; header yang tidak ada keliru menghasilkan 500.
- Perbaikan memisahkan kondisi: konfigurasi server hilang tetap 500; Authorization hilang menjadi 401; token invalid tetap 401 melalui Auth.
- Regression tests mencakup ketiga kondisi. Tidak mengubah query/ranking, data, RLS, atau alur permainan.
- Status: PR [#117](https://github.com/heins14/grisan-universe/pull/117) merged (`ca873b1`); PR CI dan Main CI lulus (Mini Universe CI #52022371597, Supabase Functions CI #52022371522). Edge Function Production aktif v15. Vercel Production `dpl_3FsUUu8wqysxScvdGXieCHCaqN1u` READY pada `https://mini-universe.vercel.app`; smoke check halaman utama dan leaderboard HTTP 200. Code Archive #52022371500 SUCCESS, artifact #17941082311 (827.041 byte; SHA-256 `d5c42f8ac71198c27ccc788fbdc0996a297b9ab5eefd59fdd0699e7366531b5c`). Tidak ada Preview deployment.
- Verifikasi log setelah deploy: dua request POST tanpa sesi yang masuk setelah Edge Function v15 aktif menghasilkan HTTP 401 (bukan 500).
- Detail: [Batch #121](docs/BATCH_121_LEADERBOARD_MISSING_AUTH_2026-12-27.md).

## Batch #120 — Grisan Circuit Solo + Katalog Universe Bersama (27 Desember 2026)

- Akar HTTP 500 Circuit Solo ditemukan: trigger Season membaca `NEW.reference_key` pada tabel `racing_attempts` yang tidak memiliki kolom tersebut; probe transaksi Production mereproduksi PostgreSQL 42703 dan rollback tanpa menyimpan data.
- Migration memperbaiki trigger dengan nested IF; kedua trigger tabel tetap dipertahankan.
- Hub Game dan Jelajah Universe disatukan ke `app/games/catalog.ts`; tujuh game tampil dengan jalur Solo dan shortcut room yang sesuai.
- Tombol mulai Circuit mencegah klik ganda dan selalu melepas status loading saat request gagal.
- Status: PR [#116](https://github.com/heins14/grisan-universe/pull/116) merged ke `main` pada commit `54c628d`; PR CI #52020954591 dan Main CI #52021264945 SUCCESS (304/304 game/regression tests, 4/4 Content Pack tests, validation, TypeScript, Production build); PR Migration CI #52020954628 dan Main Migration CI #52021264948 SUCCESS (semua migration lolos clean reset). Migration Production sudah diterapkan dan probe rollback kedua trigger lulus. Vercel Production READY; Code Archive run #52021352789 SUCCESS (artifact #17939678783). Tidak ada Preview deployment.
- Laporan: [Batch #120](docs/BATCH_120_CIRCUIT_SOLO_AND_SHARED_GAME_CATALOG_2026-12-27.md).

## Batch #119 — Serpentine Restart Camera Focus (27 Desember 2026)

- Audit menemukan tombol Main Lagi mengembalikan ular ke tengah arena tetapi kamera masih tertinggal pada posisi kepala ular di permainan sebelumnya.
- Menyatukan pemusatan kamera ke helper `focusCamera()`; helper dipakai saat resize dan setiap awal/restart permainan.
- Menambah regression test untuk memastikan kamera di-reset setelah ular dibuat ulang, sebelum gameplay berjalan.
- Status: PR [#115](https://github.com/heins14/grisan-universe/pull/115) merged ke `main` pada commit `d44fb48`; PR CI #52020048372 SUCCESS (297/297 game/regression tests, 4/4 Content Pack tests, validation, TypeScript, Production build). Rilis Production dikoordinasikan bersama batch perbaikan #120; tidak ada Preview deployment.
- Detail: [laporan Batch #119](docs/BATCH_119_SERPENTINE_RESTART_CAMERA_2026-12-27.md).

## Batch #118 — Serpentine Full-Board Finish State (26 Desember 2026)

- Audit menemukan alur jawaban dapat mengaktifkan kembali flag `running` setelah `placeApple()` mendeteksi papan penuh dan memanggil `finish(true)`.
- Perbaikan menjaga `running` tetap false ketika `ended` sudah true; aturan menang, spawn apel, skor, dan gameplay tidak berubah.
- Regression test baru memastikan jalur papan penuh tidak menimpa state akhir.
- Status: PR [#114](https://github.com/heins14/grisan-universe/pull/114) merged ke `main` pada commit `8acde47`; Main CI #51961972632 SUCCESS (296/296 game/regression tests, 4/4 Content Pack tests, validation, TypeScript, Production build); Code Archive #51961972653 SUCCESS; Vercel Production deployment READY. Tidak ada Preview deployment.
- Detail: [laporan Batch #118](docs/BATCH_118_SERPENTINE_FULL_BOARD_FINISH_2026-12-26.md).

## Rilis Production — Serpentine 3D Garden + Snow, Batch #113–#117 (26 Desember 2026)

- PR [#113](https://github.com/heins14/grisan-universe/pull/113) merged ke `main`; merge commit `73cda4ea160415bb95230aa861d0218e12c6f103`.
- Main CI [#51960604231](https://github.com/heins14/grisan-universe/actions/runs/51960604231) SUCCESS: seluruh game/regression tests, Content Pack tests 4/4, validasi Content Pack, TypeScript check, dan Production build lulus.
- Code Archive [#51960604215](https://github.com/heins14/grisan-universe/actions/runs/51960604215) SUCCESS untuk commit yang sama.
- Vercel deployment `dpl_2nUE63yhaFm4JYEkvU2MfXLgChwX` READY, target Production; alias `https://mini-universe.vercel.app` terpasang. Tidak membuat Preview deployment.
- Batch #113–#117 sekarang menjadi kondisi `main` dan sudah dirilis. Uji visual browser/WebGL desktop dan perangkat nyata masih pending; kelulusan CI/build bukan pengganti pengujian visual tersebut.

## Batch #117 — Serpentine Direction Input Buffer (26 Desember 2026)

- Audit menemukan input keyboard/joystick cepat dapat menumpuk dua belokan dalam satu tick; input kedua berpotensi membuat ular berbalik ke tubuh sendiri.
- Core kini membatasi satu perubahan arah per tick melalui getNextQueuedDirection; input reversal/diagonal/nol/malformed ditolak.
- Regression tests mencakup antrean cepat, reversal, belokan valid, dan input malformed.
- Status: merged ke main melalui PR #113; CI gabungan main #51960604231 SUCCESS, Code Archive #51960604215 SUCCESS, dan Vercel Production READY. CI khusus revisi #117 #51960167932 juga SUCCESS (295/295 tests). Browser/WebGL visual test tetap pending.
- Detail: [laporan Batch #117](docs/BATCH_117_SERPENTINE_DIRECTION_BUFFER_2026-12-26.md).

## Batch #116 — Serpentine Movement & Collision Resolution (26 Desember 2026)

- Gerakan, batas arena, tabrakan diri, dan pertumbuhan disatukan dalam resolver core murni `resolveSnakeStep`; status moved/wall/self/invalid.
- Arah diagonal/nol/malformed ditolak. Aturan ekor yang bergerak vs pertumbuhan diuji secara terintegrasi.
- CI pertama menemukan dua masalah assertion/fixture tes; keduanya diperbaiki. CI ulang #51956152332 SUCCESS: 293/293 game tests, 4/4 Content Pack tests, validation, TypeScript, Production build lulus.
- Sudah merged dan dirilis bersama PR #113; tidak ada perubahan game lain, Supabase, database, Auth/RLS, dependency, katalog, atau allowlist.
- Detail: [laporan Batch #116](docs/BATCH_116_SERPENTINE_MOVEMENT_COLLISION_2026-12-26.md).

## Batch #113 — Serpentine Garden + Snow Scene Rebuild (26 Desember 2026)

- Dikembangkan pada branch `feat/serpentine-garden-winter-batch-113` dan PR [#113](https://github.com/heins14/grisan-universe/pull/113) sudah merged ke `main` (commit `73cda4e`); Vercel Production deployment READY.
- Audit kode menemukan scene Three.js/WebGL nyata, tetapi komposisi live terlalu putih/kosong, grid 17×17, dekorasi salju terkunci, dan bunga acak berada di area permainan.
- Perubahan: arena 21×21, Taman Ceria sebagai tema default, Dunia Salju sebagai pilihan kedua, dekorasi perimeter, kamera responsif, pengelolaan resource Three.js, serta fallback bila renderer gagal.
- Alur kuis, soal, skor 10 poin, pertumbuhan, collision, pause/restart, keyboard/joystick, localStorage, dan local-only dipertahankan.
- PR CI #51947762493 SUCCESS: 286/286 game/regression tests, 4/4 Content Pack tests, Content Pack validation, TypeScript check, dan Production build lulus.
- Uji visual browser desktop/HP tetap pending. Batch ini tidak mengubah Supabase, database, Auth/RLS, dependency, katalog, allowlist, atau game lain.
- Detail desain, audit, cakupan tes, dan batas verifikasi: [laporan Batch #113](docs/BATCH_113_SERPENTINE_GARDEN_SNOW_2026-12-26.md).

## Hasil CI, rilis Production & Code Archive Batch #112

- PR [#112](https://github.com/heins14/grisan-universe/pull/112) merged; merge commit `2d1d007f591f3dfe0dcb46b7c93523d981aa155f`.
- PR CI [#51938938390](https://github.com/heins14/grisan-universe/actions/runs/51938938390) SUCCESS: 281/281 game/regression tests, 4/4 Content Pack tests, Content Pack validation, TypeScript check, dan Production build lulus.
- Main CI [#51939056527](https://github.com/heins14/grisan-universe/actions/runs/51939056527) SUCCESS; semua gerbang sama lulus.
- Vercel deployment `dpl_4rddTGJz8NyxuKtX5z6FsAzDi8B3` READY, target Production, alias `https://mini-universe.vercel.app`; bukan Preview.
- Perubahan tidak menyentuh Supabase/backend/database/Auth/RLS/dependency dan tidak menghapus game lain.
- Browser visual/WebGL langsung di desktop dan HP belum diuji; status ini tetap dicatat sebagai pending meskipun CI dan deploy berhasil.

## Batch #112 — Serpentine Snow Course & Memory Render Fix (26 Desember 2026)
- Serpentine diubah dari taman hijau menjadi arena salju/pegunungan 3D dengan lintasan es, pinus bersalju dan grid biru tua. Ular jingga dan apel merah memberi kontras di atas salju.
- Tantangan Ingatan: perbaikan akar layar hitam karena deck kartu kosong saat `init()` membuat tile; deck kini siap sebelum inisialisasi renderer. Ditambah pesan kegagalan yang jelas jika Three.js/WebGL tidak tersedia.
- Aturan permainan, kontrol, timer, skor, dan sifat local-only tetap. Tidak ada perubahan backend/Supabase.
- Detail: [laporan Batch #112](docs/BATCH_112_SNOW_AND_MEMORY_FIX_2026-12-26.md).

## Hasil rilis Batch #111 — 26 Desember 2026

- PR [#111](https://github.com/heins14/grisan-universe/pull/111) merged ke main; merge commit `f44c35af4a03a46fddb946258534ffcdf41ffe33`.
- PR CI [#51936557707](https://github.com/heins14/grisan-universe/actions/runs/51936557707) SUCCESS dan Main CI [#51936665904](https://github.com/heins14/grisan-universe/actions/runs/51936665904) SUCCESS: 279/279 game/regression tests, 4/4 Content Pack tests, Content Pack validation, TypeScript check, dan Production build lulus.
- Vercel Production deployment `dpl_8vQZnJuZtWzVTiVziU7sXG5cwQMY` READY; alias `https://mini-universe.vercel.app`. Target Production, bukan Preview.
- Code Archive merge commit [#51936747926](https://github.com/heins14/grisan-universe/actions/runs/51936747926) SUCCESS; artifact `17908091122`, ukuran 801.981 byte, SHA-256 `c5654001096fa1c0d5ab96ece99e90f4c58b1446735a83c8d339a40c2664e90f`, retensi sampai 26 Maret 2027. Snapshot arsip final sesudah pembaruan dokumen batch ini dibuat otomatis oleh workflow Code Archive.
- Tidak ada perubahan Supabase, database, migration, RPC, Auth/RLS, atau data.
- Browser visual/WebGL smoke test perangkat nyata masih pending; kelulusan CI dan Production build tidak diklaim sebagai pengganti pengujian visual langsung.

## Batch #111 — Penyegaran visual Serpentine 3D dan Tantangan Ingatan 3D (26 Desember 2026)
- Serpentine kini memakai karakter ular yang lebih terbaca (kepala, mata, lidah, badan bersegmen) dan target apel yang jelas dengan penanda; taman diberi detail 3D.
- Tantangan Ingatan diperbarui menjadi papan 3D Three.js dengan ubin bertekstur, raycasting sentuh/klik, animasi reveal, timer dan aturan pasangan yang tetap sama.
- Tidak menghapus game lain, tidak mengubah alur soal, tidak menambah backend/Supabase.
- Detail dan status verifikasi: [laporan Batch #111](docs/3D_VISUAL_REFRESH_2026-12-26.md).

## Batch #110 — Tarik Tambang 3D Rebutan Kuis (26 Desember 2026)
- Menambahkan arena 3D dua tim (Merah/Biru) untuk dimainkan pada satu layar/proyektor. Tim berebut tombol; tim tercepat menjawab soal matematika, jawaban benar menarik tali satu langkah.
- Jawaban salah memberi satu kesempatan mencuri kepada tim lawan. Tim menang saat penanda mencapai garis akhir.
- Kontrol sentuh dan keyboard (A/L). Mode local-only/cooperative satu perangkat; tidak mengirim skor ke Supabase atau ledger resmi.
- Detail desain, cakupan tes, dan batas verifikasi: [laporan Batch #110](docs/TARIK_TAMBANG_3D_2026-12-26.md).
- PR #110 merged ke main pada commit `a9438362252daef93de12b1d5d60d68b34e53c44`. PR CI #51933344568 dan Main CI #51933467824 SUCCESS; 277/277 tests, Content Pack validation, TypeScript, dan Production build lulus.
- Vercel Production deployment `dpl_ZXZQEvY5uV1NWeSRNY97d6H1dXzB` READY pada alias `https://mini-universe.vercel.app`; tidak membuat Preview dan tidak mengubah Supabase.
- Code Archive run #51933467818 SUCCESS; artifact `17906571272`, 797.704 byte, SHA-256 `ba7b3a9751c4b08161fa60c99aa8536be164f59acfaffd98a1703a2d9794175e`, retensi sampai 26 Maret 2027.


## Batch #109 — Serpentine 3D Edukasi (26 Desember 2026)
- Menambahkan game ular 3D Three.js: arena taman perspektif, ular bertumbuh, apel kuis matematika, efek partikel, skor/rekor lokal, pause/restart, keyboard dan joystick layar sentuh.
- Soal perkalian/pembagian dijawab melalui tiga pilihan. Jawaban benar memberi poin dan pertumbuhan ular. Skor bersifat local-only; tidak menambah beban Supabase atau nilai resmi.
- PR #109 merged ke main pada commit `a08dc1cc6df14930d5e2b5f2b71443bf231b7500`. PR CI #51932109520 SUCCESS; Main CI #51932232066 SUCCESS (269/269 game/regression tests, Content Pack tests/validation, TypeScript check, Production build).
- Vercel Production deployment final `dpl_E4wrtcqu4KxC4iYdDEqyPhZmSNez` READY pada commit `2299afec16f657d3e7ca1dfd562fb15df637dde3`; alias `https://mini-universe.vercel.app`. Tidak ada Preview atau perubahan Supabase.
- Detail implementasi dan batas verifikasi: [laporan Batch #109](docs/SERPENTINE_3D_2026-12-26.md). Browser smoke test visual pada desktop/HP tetap menunggu verifikasi nyata.

## Batch #104 — Guard aktivasi room Circuit (26 Desember 2026)
- Menangani race condition ketika status room berubah dari `starting` sebelum conditional activation update berhasil. Handler sebelumnya tetap menjawab sukses meski update mengubah nol baris.
- Handler sekarang mensyaratkan row hasil update ada; jika tidak, ia mengembalikan HTTP 409 agar browser tidak memulai balapan pada room yang sudah berubah/selesai.
- Regression test baru mengunci cabang no-row. Detail: [laporan Batch #104](docs/CIRCUIT_ROOM_ACTIVATION_RACE_GUARD_2026-12-26.md).
- PR #104 merged ke `main`: commit `ca10b3cab218089fe11c7f133dcd5c41cc3243b2`; PR Mini Universe CI #51918617054 SUCCESS dan Supabase Functions CI #51918617038 SUCCESS. Main Mini Universe CI #51918705949 SUCCESS dan Supabase Functions CI #51918705922 SUCCESS.
- Main CI meliputi 237 game/room regression tests (semua lulus), Content Pack tests/validation, TypeScript, Production build, serta Deno checks untuk Edge Functions.
- Supabase Production Edge Function `racing-game` ACTIVE v25. Source pascadeploy diverifikasi memuat pemeriksaan `!updated` dan mengembalikan 409. Bundle SHA-256 `3a0f710d9d0a9fc3d95faf4b1e1c10378dea70a54134e2f6e0210d74710bbbf1`.
- Code Archive awal untuk commit merge: run #51918705901 SUCCESS, artifact `17899464750`, 765.007 byte, SHA-256 `64eb54c301a1893f178c473fca7e3d581ec68d2ac50ddd22887dd41891d74025`, retensi sampai 26 Maret 2027. Arsip final dokumentasi setelah deployment akan dibuat pada commit berikutnya.
- Tidak ada perubahan schema/migration/RPC/Auth/RLS/data, frontend, atau gameplay. Tidak ada Vercel deploy. E2E dua akun/perangkat dan simulasi race condition secara live tetap pending; tidak diklaim lulus.

## Batch #103 — Pengaman rollback start Hub Game (26 Desember 2026)
- Audit menemukan rollback saat broadcast `game_start` Hub Game gagal belum mengunci `host_player_id`, tidak seperti rollback Misi Pulau yang diperbaiki pada Batch #102.
- Jika host berpindah ketika broadcast sedang diproses, respons gagal dari host lama masih dapat mengembalikan room ke waiting walau host sudah berubah.
- Perbaikan menambahkan `.eq("host_player_id", userId)` ke conditional rollback yang sudah memeriksa room, status starting, dan active_match_id.
- Regression test baru memastikan rollback mengikat room, status, match ID, dan host pemulai yang sama. Tidak ada perubahan UI/gameplay, schema/migration, RPC, Auth/RLS, atau data.
- Detail: [laporan Batch #103](docs/HUB_GAME_START_ROLLBACK_HOST_GUARD_2026-12-26.md).
- PR #103 merged ke `main`, commit `f1947270f91c0dcfe64a2ae5a16b1936556caa90`. PR Mini Universe CI #51917940805 dan Supabase Functions CI #51917940737 SUCCESS; Main Mini Universe CI #51918025293 dan Supabase Functions CI #51918025414 SUCCESS. Seluruh game/room regression tests, Content Pack tests/validation, TypeScript, Production build, dan Deno checks lulus.
- Supabase Edge Function `racing-lobby` Production ACTIVE v17; source pascadeploy diverifikasi memuat filter `active_match_id` dan `host_player_id` pada rollback Hub Game. SHA bundle `5617e4c571b1eab102553544e90ce1945b5de08f6e7c44ef7b62acfe4fe373a1`.
- Code Archive untuk commit merge: run #51918025340 SUCCESS, artifact `17900775711`, 762.521 byte, SHA-256 `c57a21cd8253cd349c3194a9fa9f4b2cca433009f2e019162849bd3fb4cb059f`, retensi sampai 26 Maret 2027.
- Tidak ada perubahan schema/migration, RPC, Auth/RLS, data, UI, atau gameplay. Tidak perlu Vercel deploy. E2E dua akun/perangkat, kegagalan broadcast nyata, dan host handoff bersamaan tetap pending; tidak diklaim lulus.

## Batch #102 — Pengaman rollback start Misi Pulau (26 Desember 2026)
- Audit room lifecycle menemukan rollback ketika broadcast game_start Misi Pulau gagal hanya difilter oleh room_id dan status starting. Filter itu belum mengikat rollback ke active_match_id dan host yang memulai sesi.
- Perbaikan: rollback mensyaratkan room_id, status=starting, active_match_id=matchId, dan host_player_id=userId.
- Regression test baru memeriksa bahwa sesi yang gagal hanya dapat mengembalikan status untuk match ID dan host yang sama.
- PR #102 merged pada commit 09518d7d52aa1b9b4080285f9c01565d36324b9d. PR Mini Universe CI #51917283935, PR Supabase Functions CI #51917283886, Main Mini Universe CI #51917385254, dan Main Supabase Functions CI #51917385209 seluruhnya SUCCESS. Game/room regression suite, Content Pack tests/validation, TypeScript, Production build, dan Deno type-check Edge Functions lulus.
- Supabase Edge Function racing-lobby Production dideploy versi 16 ACTIVE. Source Production diverifikasi memuat filter active_match_id dan host pada rollback.
- Code Archive run #51917385252 SUCCESS: artifact 17898899997, 760.402 byte, SHA-256 4bbcb6754ad6f530fdc8d92e34212ed59ccae9e7f99937a5c19ce3c79dca8e04, retensi sampai 26 Maret 2027.
- Tidak ada schema/migration, Auth/RLS, UI/gameplay, atau Vercel deployment. E2E dua akun/perangkat, broadcast nyata, perpindahan host bersamaan, browser close, dan reconnect tetap pending.

## Audit akses reconnect dan hasil room Circuit — 26 Desember 2026
- Pemeriksaan read-only pada source dan Supabase Production memastikan aksi start_room memverifikasi membership pemanggil; hanya host dapat memulai room waiting; reconnect pada room aktif hanya mengembalikan attempt milik pemanggil.
- RPC start_racing_room memiliki cabang idempoten yang membaca seluruh attempt untuk kebutuhan server, tetapi EXECUTE Production hanya diberikan ke service_role dan owner database; PUBLIC, anon, dan authenticated tidak memiliki akses.
- Ranking hanya untuk attempt completed: benar terbanyak, skor, elapsed, lalu nama sebagai pemutus seri deterministik. Attempt failed tetap terlihat tanpa rank. Room finish menunggu seluruh attempt race berstatus completed/failed; leave menutup attempt sebelum membership dihapus.
- Unique indexes Production menjaga satu attempt aktif per pemain dan satu attempt per pemain/jenis di room yang sama.
- Tidak ditemukan bug runtime yang terbukti pada cakupan ini. Regression tests mengunci membership, respons attempt sendiri, privilege RPC, dan tie-break ranking. Audit lengkap: ROOM_RESULT_ACCESS_AUDIT_2026-12-26.md.
- PR #101 merged ke main pada commit d1cf468eb77213c6f344f77e99185645ae1a440c.
- PR CI #51915461766 SUCCESS dan Main CI #51915553338 SUCCESS: 247 game/regression tests, Content Pack tests/validation, TypeScript check, dan Production build lulus.
- Code Archive run #51915553311 untuk commit merge berhasil; artifact 17898749719 (757,711 bytes), SHA-256 5fb3e8c211a7ef72bdf320d3d507e933adee7d24a7afe86b3b584042d74950b7, retensi sampai 26 Maret 2027.
- Tidak ada runtime/frontend/DB change; tidak ada Supabase atau Vercel deployment. PostgreSQL concurrency dan E2E dua perangkat tetap pending.
- Tidak ada perubahan runtime, schema/migration, Auth/RLS, Supabase deployment, atau Vercel deployment. E2E dua perangkat dan PostgreSQL concurrency tetap pending.



## Misi Pulau finish host guard — 26 Desember 2026
- Audit lanjutan setelah PR #97 menemukan aksi `finish_misi_pulau` masih memeriksa host hanya pada snapshot awal; update `starting → finished` belum mengunci kepemilikan host terkini.
- PR #99 menambahkan filter `host_player_id = userId` pada conditional update final. Host lama tidak dapat menutup room jika host handoff sudah terjadi lebih dahulu.
- Regression test baru memastikan filter status dan host berada dalam update yang sama. Tes lama `misi-pulau-room-security` juga diperbarui agar mengunci kontrak baru.
- PR CI awal menemukan satu assertion lama yang belum diperbarui; setelah diperbaiki, seluruh game/room/regression tests lulus. Main CI #51912317143 SUCCESS (termasuk TypeScript dan Production build); Supabase Functions CI #51912317140 SUCCESS.
- PR #99 merged pada commit `50e2d122a67b43e259c83f29236d8d31b4dd4e7e`. Supabase Edge Function `racing-lobby` Production ACTIVE v15; source pascadeploy diverifikasi memuat dua start host guards dan satu finish host guard.
- Tidak ada perubahan schema/migration, Auth/RLS, attempt, ledger poin, atau frontend. Tidak perlu Vercel deployment. Uji langsung dua perangkat tetap ditunda dan tidak diklaim lulus.

## Room start vs host handoff — 26 Desember 2026
- Audit menemukan race condition pada aksi start Hub Game dan Misi Pulau: host lama dapat lolos dari pemeriksaan awal bila host meninggalkan room bersamaan dengan permintaan start.
- PR #97 menambahkan kondisi `host_player_id = userId` pada conditional update waiting → starting untuk kedua handler. Perubahan status hanya berhasil jika akun pemanggil masih host saat update database dieksekusi.
- Regression test memastikan kedua jalur memakai pemeriksaan status waiting dan host dalam update yang sama. Main CI dan Supabase Functions CI SUCCESS.
- PR #97 merged pada commit `01cec39b26e00fd8da86ebce7e204abc61cd4eba`. Supabase Edge Function `racing-lobby` Production ACTIVE v14; source pascadeploy diverifikasi memuat dua host guard.
- Tidak ada perubahan schema/migration, Auth, RLS, attempt, ledger poin, atau frontend. Tidak perlu Vercel deployment. E2E dua akun/perangkat tetap ditunda dan tidak diklaim lulus.
- Audit read-only Production pada batch ini mengonfirmasi keempat game `grisan-circuit`, `misi-pulau`, `dikejar-macan`, dan `charlie-sirkus-3d` berstatus aktif. Katalog room dan allowlist backend juga memuat keempatnya; catatan historis yang menyebut Circuit nonaktif adalah status pada audit sebelumnya.
- Audit jalur HTML Hub Game tidak menemukan perubahan yang diperlukan: sesi terikat pada pemain, jawaban diverifikasi dari snapshot server, submit ulang idempoten, dan skor browser tidak menjadi sumber reward. Lihat `docs/STANDALONE_HTML_GAME_INTEGRATION.md`.

> **Batch terbaru — 26 Desember 2026:** PR #95 memperkuat finalisasi hasil Grisan Circuit: error sinkronisasi room kini diperiksa, hasil pemain yang sudah committed tetap diakui, dan status room direkonsiliasi ulang ketika anggota membuka kembali room. Main CI + Supabase Functions CI SUCCESS; Supabase Edge Function `racing-game` Production ACTIVE v24. Code Archive artifact `17896419379` (747,798 bytes, SHA-256 `46293a7923b978509111d7fe37aa48aaaa8396425a234575f729761a9190318f`). Tidak ada perubahan Vercel/frontend, DB/schema, Auth/RLS. E2E dua perangkat dan browser-close tetap menunggu uji nyata. [PR #95](https://github.com/heins14/grisan-universe/pull/95) · [Arsip Induk](docs/PROJECT_MASTER.md) · [Audit Circuit](docs/CIRCUIT_AND_HTML_RESULT_PIPELINE_AUDIT_2026-12-26.md).

> **Jalur integrasi game HTML mandiri — 26 Desember 2026:** Game HTML yang sudah ada dapat dimasukkan tanpa rewrite melalui registry Hub Game, aset `public/games/`, allowlist wrapper, iframe session bridge, dan ledger Poin Universe. Game kuis memakai jawaban yang diverifikasi dari snapshot server; skor arcade bebas perlu adapter/reward terverifikasi dan tidak boleh dipercaya dari browser. [Panduan integrasi lengkap](docs/STANDALONE_HTML_GAME_INTEGRATION.md) · [Arsip Induk](docs/PROJECT_MASTER.md).

> **Status sinkronisasi Lounge — 23 Desember 2026:** temuan sinkronisasi waiting room kini direkap dalam Arsip Induk, Roadmap, ADR-031, Known Issues, Testing, dan Development Log. Trigger Production sudah mengirim private `room_changed`; dua penolakan Unauthorized masih ditelusuri dan refresh snapshot akan dikoaleskan setelah akar auth dipastikan. Supabase Realtime dipertahankan; tidak ada polling/provider/tabel baru dan frontend coalescing sudah diterapkan; Main CI #509 dan Code Archive #129 SUCCESS. Akar dua log Unauthorized serta uji dua akun masih terbuka; belum ada deploy Production. [Arsip Induk](docs/PROJECT_MASTER.md) · [Audit rinci](docs/LOUNGE_WAITING_ROOM_SYNC_AUDIT_2026-12-23.md).

> **Pembaruan 23 Desember 2026:** Pengelola kini memiliki rekap peserta, klasemen kelas/sekolah, halaman Bank Soal, dan pengaturan paket per game. Lounge memakai klasemen Universe/sekolah/kelas; Hub Game memakai registry untuk penambahan HTML. Supabase migrations 26/26 diterapkan, Edge Functions admin v9 dan leaderboard v8 aktif, Main CI #506 sukses, dan Production deployment dpl_DL9tKZNg8pxhS5hBRmye57YHPVuH READY. Sinkronisasi TKA belum aktif sampai endpoint read-only rekanan dan secret dikonfigurasi; game runtime belum menggunakan assignment soal. Rincian: [dokumen fondasi dan roadmap](docs/ADMIN_FOUNDATION_AND_UNIVERSE_ROADMAP_2026-12-23.md).

> **Status terbaru — 23 Desember 2026:** Fondasi Pengelola kini memiliki rekap dinamis peserta, kelas/sekolah, poin, riwayat balapan, dan klasemen. Source main juga menambahkan panel klasemen Lounge (Universe/sekolah/kelas) dan registry game HTML. Dashboard admin sudah Production READY pada commit e41bfba; perubahan Lounge dan registry sesudahnya menunggu Main CI #491 sebelum deploy. Sinkronisasi bank soal CBT rekanan masih dirancang; belum ada akses tulis ke repo/database rekanan. Rincian: [Fondasi Pengelola dan Roadmap Universe](docs/ADMIN_FOUNDATION_AND_UNIVERSE_ROADMAP_2026-12-23.md).

> **Status implementasi terbaru — 23 Desember 2026:** Branch audit kini memuat pilihan starting grid qualification/solo-best/random, start room atomik, countdown bersama, attempt race pada ledger yang sama, dan kart remote melalui private Realtime Broadcast. Detail: [Implementasi Multiplayer](docs/ROOM_MULTIPLAYER_IMPLEMENTATION_2026-12-23.md) dan [Rekonsiliasi Arsitektur](docs/ROOM_ARCHITECTURE_RECONCILIATION_2026-12-23.md). Ini belum dirilis: `main`, Supabase Production, dan Vercel Production tetap tidak berubah. CI #447 (TypeScript + production build) dan Supabase Functions CI #29 SUCCESS. Uji browser, dua akun, 15 peserta, SQL migration non-production, dan pemulihan penuh saat reconnect masih terbuka; standings room dasar sudah tersedia di source audit.

# Grisan Universe

**Grisan Universe** adalah dunia permainan edukatif untuk anak. Lounge menjadi ruang tunggu/dunia 3D; **Grisan Circuit** adalah balapan kart edukatif.

## Status terverifikasi — 22 Desember 2026
- Repository: `heins14/grisan-universe`, branch `main`.
- HEAD kode aplikasi pada main yang menjadi baseline audit: `a883cd6be100938ccd6450005dc7a308eb6add11`. Perubahan audit/Batch 0/Batch 1 disimpan terpisah pada branch `audit/comprehensive-2026-12-22`.
- Stack aktif: Next.js App Router, React, TypeScript, Three.js, Supabase Auth/PostgreSQL/Edge Functions/Realtime.
- Login kode pemain, profil, panel admin/pengelolaan peserta, kelas, kartu login, leaderboard, dan Lounge tersedia di kode.
- Lounge room-first: daftar room, kode undangan, roster, ready/unready, host transfer, leave, dan chat sementara yang divalidasi server.
- Grisan Circuit tetap **solo dengan rival AI lokal**: tiga lajur, lima soal server, BOOST, pause, finish, dan reward ledger atomik.
- Avatar Studio tahap awal tersedia, tetapi audit menemukan model masih dominan bulat/kapsul, rambut runcing berbentuk kerucut, outfit belum utuh, dan editor belum memakai tab. Belum dinyatakan selesai.
- GitHub Actions #354 untuk commit `c27d037` SUCCESS (TypeScript check dan production build).
- Vercel Production `dpl_6WMt6pan4yKJYd2spT6MjndacZLF` READY untuk source SHA `c27d0374775fc30b9ad905d602521ab1e5dea04d`.

- Migration Avatar Studio dan perbaikan default/privilege Batch 0 sudah diterapkan di Supabase; 3 profil existing tetap lengkap. Uji provisioning akun baru dan browser masih pending.

## Batas produk yang wajib dijaga
- Alur: Login → Lounge/room → Grisan Circuit solo dengan AI rival → lima soal → BOOST → finish/hasil → leaderboard.
- Room/ready bukan multiplayer race. Countdown bersama, race session, dan sinkronisasi posisi kart lintas perangkat belum tersedia.
- Integrasi bank soal CBT sumber masih belum aktif; database Grisan tetap terpisah.
- Target 20–100 pemain adalah sasaran uji, bukan kapasitas terbukti.
- Jangan menyimpan posisi kart per frame ke PostgreSQL atau menambah layanan/dependensi tanpa kebutuhan terukur.

## Fokus berikutnya
1. Selesaikan audit terpadu seluruh route, komponen, Edge Functions, database/migration, dan alur UI.
2. Perbaiki Avatar Studio: bentuk voxel, outfit utuh, tab, aksesori, dan navigasi kembali.
3. Perbaiki spacing gerbang-rintangan, nyawa, definisi skor/poin, serta HUD setelah audit selesai.

## Dokumentasi
[Audit Terpadu](docs/PRODUCT_AUDIT_2026-12-22.md) · [Avatar Studio](docs/AVATAR_STUDIO_2026-12-22.md) · [Arsip Induk](docs/PROJECT_MASTER.md) · [Audit Kode](docs/CODE_AUDIT_2026-12-22.md) · [Rekonsiliasi Status](docs/STATE_RECONCILIATION_2026-12-22.md) · [Arsitektur](docs/ARCHITECTURE.md) · [Database](docs/DATABASE.md) · [API](docs/API.md) · [Keamanan](docs/SECURITY.md) · [Grisan Circuit](docs/GRISAN_CIRCUIT.md) · [Roadmap](docs/ROADMAP.md) · [Pengujian](docs/TESTING.md) · [Deployment](docs/DEPLOYMENT.md) · [Log](docs/DEVELOPMENT_LOG.md) · [Keputusan](docs/DECISIONS.md)


## Audit menyeluruh 22 Desember 2026
Audit statis repository dan live Supabase menemukan risiko provisioning akun baru akibat default avatar_config lama, privilege tabel game_profiles yang berlebih, migration timestamp drift, attempt racing aktif yang menumpuk, serta masalah avatar, spacing obstacle, nyawa, HUD, BOOST, dan konsistensi skor. Tidak ada runtime code yang diubah pada tahap audit. Rincian dan urutan batch: [Audit Terpadu](docs/PRODUCT_AUDIT_2026-12-22.md) · [Rekonsiliasi Migration](docs/MIGRATION_RECONCILIATION_2026-12-22.md).

## Batch 1 Avatar Studio — status branch audit
Builder 3D bersama kini menggunakan bentuk voxel/kotak; editor memiliki tab Karakter/Pakaian/Aksesori; outfit mencakup badan dan lengan; profil memiliki tombol kembali Lounge; thumbnail SVG lokal menggantikan avatar DiceBear di header/kartu/roster. Nilai rambut legacy spiky tetap kompatibel tetapi dirender sebagai rambut pendek. Perubahan belum diuji build/browser dan belum dirilis. Lihat [Avatar Studio](docs/AVATAR_STUDIO_2026-12-22.md) dan [Testing](docs/TESTING.md).

## Verifikasi Batch 1
GitHub Actions #355 berhasil menjalankan TypeScript check dan production build pada branch audit. Belum ada deployment Vercel dari branch ini dan belum ada uji browser/visual; rilis masih ditahan.

## Batch 2 Grisan Circuit — status branch audit
Lintasan dan jarak gate diperpanjang dengan zona aman setelah soal; cooldown tabrakan menjadi 1,2 detik; HUD membedakan SKOR SESI dan POIN AKUN; Edge Function racing-game v10 menggunakan question_started_at dan menegakkan satu attempt aktif per pemain. Delapan attempt aktif lama ditutup sebagai failed tanpa menghapus histori. Belum ada deployment Vercel dan uji browser masih pending.

## Verifikasi Batch 2
GitHub Actions #362 SUCCESS untuk TypeScript check dan production build. Supabase Edge Function racing-game v10 aktif. Branch audit tetap tidak memiliki deployment Vercel; uji browser masih menunggu.

## Verifikasi akhir Batch 2
GitHub Actions #363 SUCCESS untuk TypeScript check dan production build. Tidak ada deployment Vercel dari branch audit; browser test masih pending.


## Pembaruan terbaru — 23 Desember 2026

Batch Lounge 15 pemain dan pengelolaan PIN massal/custom sedang disiapkan pada branch audit. Rincian perubahan, batasan multiplayer, dan status verifikasi ada di [docs/LOBBY_AND_PIN_BATCH_2026-12-23.md](docs/LOBBY_AND_PIN_BATCH_2026-12-23.md). Belum ada perubahan Production; migration kapasitas dan Edge Function admin menunggu rilis terkoordinasi.


Pembaruan verifikasi 23 Desember 2026: CI #374 berhasil (TypeScript + production build). Source PIN massal sudah diperkuat dan migration room 15 telah dicocokkan dengan constraint database live. Belum ada migration/Edge Function/Vercel production deploy. Audit kebutuhan race session dan kualifikasi dicatat pada [LOBBY_AND_PIN_BATCH_2026-12-23](docs/LOBBY_AND_PIN_BATCH_2026-12-23.md).


## Verifikasi final source — 23 Desember 2026
- GitHub Actions #379 **SUCCESS**: TypeScript check dan Next.js production build.
- Supabase Functions CI #5 **SUCCESS**: Deno type-check untuk `admin-player-management`, `racing-lobby`, `racing-game`, dan `leaderboard`.
- CI Deno sempat menemukan ketidakcocokan tipe join kelas pada Edge Function admin serta tipe client/query pada lobby. Keduanya diperbaiki; empat Edge Function kini lolos Deno check.
- Ini hanya validasi source. Belum ada uji autentikasi langsung, reset PIN akun nyata, atau room 15 pemain. Migration dan Edge Function admin tetap belum diterapkan/deploy.


Rancangan batch balapan bersama, kualifikasi gratis, dan starting grid tersedia di [docs/RACE_SESSION_AND_QUALIFICATION_DESIGN_2026-12-23.md](docs/RACE_SESSION_AND_QUALIFICATION_DESIGN_2026-12-23.md). Desain memakai Broadcast per checkpoint agar tetap hemat dan tidak menulis posisi kart per frame.


## Arsip desain lintasan
- [Riset lebar lintasan dan starting grid 15 peserta](docs/TRACK_WIDTH_AND_GRID_RESEARCH_2026-12-23.md)
- [Desain sesi balapan room dan kualifikasi](docs/RACE_SESSION_AND_QUALIFICATION_DESIGN_2026-12-23.md)

## Arsip integrasi gameplay
- [Audit integrasi dan sumber data tunggal](docs/INTEGRATION_AUDIT_2026-12-23.md)


## Implementasi kualifikasi room — 23 Desember 2026
- Portal Lounge kini membuka halaman Grisan Circuit yang sama dengan konteks room dan kelas.
- Kualifikasi satu kali per pemain per room memakai `racing_attempts` dan `racing-game` yang sudah ada; solo tetap default jika tidak ada `roomId`.
- Migration konteks attempt dan perubahan Edge Function masih di branch audit, belum diterapkan ke Supabase. Kapasitas DB aktif masih 8; migration kapasitas 15 belum diterapkan.
- Balapan bersama, grid 15 kart, countdown, remote kart, browser test, dan deploy belum selesai. Detail: [ROOM_QUALIFICATION_IMPLEMENTATION_2026-12-23](docs/ROOM_QUALIFICATION_IMPLEMENTATION_2026-12-23.md).


## Pembaruan room — roster kualifikasi
Roster Lounge sekarang membaca status kualifikasi dari `racing_attempts`, menampilkan skor/waktu, dan hanya mengizinkan pemain menyatakan siap setelah finish kualifikasi. Penyelesaian/gagal kualifikasi menyiarkan pembaruan roster melalui Realtime. Durasi kualifikasi dicatat di `elapsed_ms` untuk dasar grid. Source dan migration masih di branch audit; belum ada deploy. Lihat [arsip implementasi](docs/ROOM_QUALIFICATION_IMPLEMENTATION_2026-12-23.md).

Peringkat kualifikasi pada roster ditentukan oleh jawaban benar terbanyak, lalu waktu tercepat, dengan pemutus seri deterministik. Ini menjadi dasar urutan grid berikutnya; belum berarti kart sudah menempati grid multiplayer.


## Keputusan room terbaru — 23 Desember 2026
Mode starting grid dirancang fleksibel: kualifikasi khusus, hasil solo terbaik, atau undian server. Pembaruan roster memakai Realtime event-driven dan refresh manual sebagai cadangan; tidak ada polling agresif. Lihat [Keputusan Starting Grid dan Realtime Room](docs/ROOM_STARTING_GRID_AND_REALTIME_DECISIONS_2026-12-23.md).


## Audit arsitektur room terpadu — 23 Desember 2026
Rancangan room, tiga mode starting grid, attempt tunggal, countdown, Realtime, sinkronisasi kart, dan rilis telah disatukan dalam satu audit arsitektur. Audit read-only Production menemukan schema masih pada 18 migration, kapasitas room 8, dan belum memiliki konteks attempt room. Jangan deploy source audit sebelum migration dan Edge Function dirilis terkoordinasi. Lihat [ROOM_ARCHITECTURE_RECONCILIATION_2026-12-23.md](docs/ROOM_ARCHITECTURE_RECONCILIATION_2026-12-23.md).

> **Snapshot historis audit 23 Desember 2026 (bukan status terkini; telah diperbarui oleh catatan Batch #105–#125 di bawah):** Mode grid qualification/solo-best/random, atomic host start, countdown, remote kart, standings, refresh manual, roster locking, dan penanganan pemain keluar saat race sudah tersedia di source audit. CI #447 dan Supabase Functions CI #29 SUCCESS. Migration masih belum diuji/dijalankan. Satu-satunya Supabase project yang terhubung adalah Production; development branch dikutip US$0.01344/jam dan belum dibuat tanpa persetujuan biaya. Belum ada browser test dua akun/15 akun, reconnect visual penuh, atau deploy Production.


Pengembangan terbaru: [Batch #105 — validasi attempt aktivasi room Circuit](docs/CIRCUIT_ROOM_ACTIVATION_ATTEMPT_GUARD_2026-12-26.md).


Pengembangan terbaru: [Batch #106 — audit konsistensi finish/fail/leave room](docs/ROOM_FINISH_CONCURRENCY_AUDIT_2026-12-26.md).


## Batch #108 — Tantangan Ingatan (26 Desember 2026)
- Menambahkan mini-game lokal baru di portal Lounge: cocokkan delapan pasangan operasi perkalian/pembagian dasar dengan hasilnya.
- Game berjalan di browser tanpa Supabase/Realtime, tidak mengirim hasil ke Poin Universe, dan tidak menambah tabel/dependency.
- Detail fitur: [Tantangan Ingatan](docs/TANTANGAN_INGATAN_2026-12-26.md).

## Rilis Batch #108 — 26 Desember 2026
- PR [#108](https://github.com/heins14/grisan-universe/pull/108) merged ke `main`, commit `6a0d88f663106b91262f57c232a5852b879f5173`.
- PR CI [#51925378639](https://github.com/heins14/grisan-universe/actions/runs/51925378639) SUCCESS; Main CI [#51925513595](https://github.com/heins14/grisan-universe/actions/runs/51925513595) SUCCESS. Game/regression suite 262/262 lulus; Content Pack tests 4/4, validasi Content Pack, TypeScript, dan Production build lulus.
- Code Archive [#51925513613](https://github.com/heins14/grisan-universe/actions/runs/51925513613) SUCCESS; artifact `17903556113`, 780.484 byte, SHA-256 `b81d8de35d30ab88b247ffd003616b4b2f62ebf5c29a7d52ab10a6fea2425a60`, retensi sampai 26 Maret 2027.
- Vercel Production READY: deployment `dpl_B6ZwPaeHewNqK1FGbWNNwaqA6fxN`, commit sama, alias `https://mini-universe.vercel.app`. Tidak membuat Preview deployment.
- Tidak ada Supabase deployment, schema/migration/RPC/Auth/RLS, data, atau dependency baru. Game ini lokal-only dan tidak masuk Poin Universe/Hall of Fame.
- E2E visual/browser pada perangkat nyata belum dilakukan; CI dan build bukan pengganti uji manual. Tidak diklaim lulus.
- Detail: [laporan Batch #108](docs/TANTANGAN_INGATAN_2026-12-26.md).


## Batch #123 — Pemulihan lifecycle Grisan Circuit (27 Desember 2026)
- PR [#119](https://github.com/heins14/grisan-universe/pull/119) menutup celah reload/lost-response Solo, menyelaraskan pemeriksaan attempt Solo dengan create/join room, dan memperbaiki reconnect room setelah katalog game dinonaktifkan.
- Solo start memakai RPC idempotent dengan advisory lock per pemain; attempt aktif dipulihkan melalui snapshot publik tanpa kunci jawaban. Join/create room menolak attempt Solo aktif; join/leave memakai urutan lock room → pemain.
- UI menjelaskan bahwa progres soal/BOOST dipulihkan tetapi scene 3D dekoratif dimulai ulang dari checkpoint ronde.
- CI PR commit `5aa056928bb9fbb57cc06f586b659394e843e6a7`: 312/312 game/regression tests, Content Pack 4/4, validasi, TypeScript, Production build, dan Supabase Functions CI lulus.
- Database Migration CI [#52026016578](https://github.com/heins14/grisan-universe/actions/runs/52026016578) SUCCESS setelah migration filename diselaraskan ke versi remote; transaksi SQL integrasi lulus. Main CI [#52026115939](https://github.com/heins14/grisan-universe/actions/runs/52026115939) SUCCESS: 312/312 game/regression tests, Content Pack 4/4, TypeScript, validasi, dan Production build.
- Supabase Production: migration versi `20261226233627` diterapkan; `racing-game` v27 dan `racing-lobby` v18 aktif. Hak RPC tetap service-role-only.
- Vercel Production deployment `dpl_3JYqSgP2WdBpcHU5qdaUXhYJHBvf` READY pada commit `a000d9863d1085fef8ad6994c6b6759a2264b824`; alias `https://mini-universe.vercel.app`. HTTP smoke checks `/`, `/racing`, `/lounge`, `/games`, `/login` semuanya 200; runtime error scan 15 menit pascadeploy nihil.
- Tidak ada Preview deploy. E2E browser dua akun/perangkat, WebGL lintas perangkat, dan load test 15 pemain masih pending.
- Belum ada perubahan/deploy Supabase Production, Edge Function, atau Vercel. Tidak ada Preview deployment. E2E browser dua akun/perangkat, WebGL lintas perangkat, dan load test 15 pemain tetap pending.
- Detail: [laporan Batch #123](docs/BATCH_123_CIRCUIT_LIFECYCLE_RECOVERY_2026-12-27.md).


## Batch #125 — Lounge Game-first (27 Desember 2026)
- Lounge kini menampilkan katalog game terlebih dahulu; pilihan Solo dan MAIN BERSAMA ada pada kartu game yang sama.
- Tombol Solo Grisan Circuit yang sebelumnya berdiri sendiri di toolbar Buat Room dihapus. Room tetap menjadi fitur multiplayer opsional lintas-game.
- Tambahan regression test masuk ke `npm run test:games`. Tidak ada perubahan gameplay/backend/database/deployment.
- PR #121 merged; CI 316/316 game tests dan Production build lulus. Code Archive artifact `17947772577` (844.562 byte; SHA-256 `b1b44b290405983d828c768770fc554b84fa58fbdd20918fabb77b3dcfd10f47`).
- Vercel Production READY pada `dpl_7YNc3kfdxpkqXzXfVf2FjQSMiBAs`; smoke `/lounge`, `/racing`, `/games` HTTP 200; runtime error scan 15 menit nihil. Browser visual QA/E2E tetap pending.
- Laporan: [Batch #125](docs/BATCH_125_LOUNGE_GAME_FIRST_UX_2026-12-27.md).


## Batch #126 — Lifecycle BOOST Grisan Circuit (27 Desember 2026)
- Memperbaiki BOOST yang sebelumnya dapat terus aktif karena timer 5 detik tidak pernah berkurang.
- Timer sekarang berjalan hanya saat balapan bergerak; berhenti ketika pause/kuis/finish. Recovery tidak menghidupkan ulang BOOST yang sudah dipakai.
- Regression test ditambahkan ke `npm run test:games`. Belum ada deploy.
- PR #122 merged; CI 319/319 game tests dan Production build lulus. Code Archive artifact `17948008547` (847.526 byte; SHA-256 `45fd903a48a3d10e594c247e3833d000876a6ef4e503d5f82aa36b0be81dbad2`).
- Vercel Production READY pada `dpl_GptL6aSBaG5bHRjFJ9XfySjUXo1e`; `/racing` dan `/lounge` HTTP 200; runtime error scan 15 menit nihil. Browser timer/pause/reload E2E tetap pending.
- Laporan: [Batch #126](docs/BATCH_126_CIRCUIT_BOOST_LIFECYCLE_2026-12-27.md).


## Batch #124 — Misi Pulau lifecycle (27 Desember 2026)
- Memperbaiki hasil run, checkpoint, resume saat game nonaktif, dan roster selesai room yang tahan reload.
- CI 328/328 game tests, Content Pack 4/4, TypeScript/build, Deno, dan SQL integration lulus.
- Supabase migration terpasang; `racing-lobby` v19, `universe-games` v8. Vercel Production READY; tiga route smoke test HTTP 200.
- Laporan: [Batch #124](docs/BATCH_124_MISI_PULAU_LIFECYCLE_2026-12-27.md).

## Batch #127 — Migration history alignment (27 Desember 2026)
- Menyelaraskan empat nama file migrasi dengan version/name Production agar tidak terjadi drift; isi SQL tidak berubah.
- Menambahkan regression test format, urutan, dan keunikan nama migration ke Database Migration CI.
- Belum ada perubahan/deploy Production untuk batch ini.
- Laporan: [Batch #127](docs/BATCH_127_MIGRATION_HISTORY_ALIGNMENT_2026-12-27.md).


## Batch #127 — Migration history alignment (27 Desember 2026)
- PR [#126](https://github.com/heins14/grisan-universe/pull/126) merged pada commit `bea1b71fb6398eb1ef2edc58ce33b117ce4e9d4f`.
- Empat filename migration diselaraskan dengan version/name Production; isi SQL tidak berubah.
- Main CI #52077758257: 328/328 game/regression tests, Content Pack 4/4, validation, TypeScript, Production build lulus.
- Database Migration CI #52077758232: filename validation, reset Supabase lokal, apply seluruh migration, SQL lifecycle integration, teardown lulus.
- Tidak ada perubahan atau deployment Production.
- Code Archive #52077844069 SUCCESS; artifact `17963750283`, 854.644 byte, SHA-256 `8e273bc50542ce3cb2dd269cc29632f4ca34dd86081ccfa112e89d3418d5137f`.
- Laporan: [Batch #127](docs/BATCH_127_MIGRATION_HISTORY_ALIGNMENT_2026-12-27.md).

## Batch #128 — Fallback Grisan Circuit tanpa WebGL (27 Desember 2026)
- PR [#127](https://github.com/heins14/grisan-universe/pull/127) merged pada commit `0d8d1adbcd51b6e723688555e69f07fbe2102df2`.
- Menambah lintasan 2D fungsional jika renderer WebGL gagal; pemain tetap dapat membuka lima pos soal dan menyelesaikan finish menggunakan callback dan data attempt yang sama.
- Main CI #52078178907: 332/332 game/regression tests, Content Pack 4/4, validation, TypeScript, Production build lulus.
- Vercel Production READY: `dpl_FmVy7N6raJU2p5eX6zzzFytcXtJN`; smoke `/racing`, `/lounge`, `/games` HTTP 200; runtime error scan 15 menit nihil. Tidak ada Preview deployment atau perubahan Supabase.
- Code Archive #52078178910 SUCCESS; artifact `17963127832`, 856.156 byte, SHA-256 `70759e96a87f11efea389647cf50f5559ed4245a7a4912c681b2d37382c68c53`, retensi sampai 27 Maret 2027.
- Visual E2E di perangkat tanpa WebGL dan E2E dua akun/perangkat masih pending.
- Code Archive #52078178910 SUCCESS; artifact `17963127832`, 856.156 byte, SHA-256 `70759e96a87f11efea389647cf50f5559ed4245a7a4912c681b2d37382c68c53`.
- Laporan: [Batch #128](docs/BATCH_128_CIRCUIT_WEBGL_FALLBACK_2026-12-27.md).


## Batch #129 — Konsistensi state perisai Grisan Circuit (27 Desember 2026)
- PR [#128](https://github.com/heins14/grisan-universe/pull/128) merged pada commit `b63b8817a133bea2d140e37b65f05d78ae7285d9`.
- Menghapus state `gameOver` dan panel hasil yang tidak pernah dapat dicapai. Tiga perisai tetap menjadi indikator benturan non-terminal; lima soal server tetap menjadi syarat penyelesaian.
- Main CI #52079100119: 334/334 game/regression tests, Content Pack 4/4, validation, TypeScript, Production build lulus.
- Vercel Production READY: `dpl_CcFPASA5aWqkFkhpt4dU3tjmxE7E`; smoke `/racing`, `/lounge`, `/games` HTTP 200; runtime error scan 15 menit nihil. Tidak ada perubahan Supabase atau Preview deploy.
- Code Archive #52079100153 SUCCESS; artifact `17963223113`, 858.580 byte, SHA-256 `11d45c21d14b79720ead6ec7845cd9195c050e4e36460db310a3ac52c81049f9`.
- Browser E2E Solo/room dan visual fallback tanpa WebGL masih pending.
- Laporan: [Batch #129](docs/BATCH_129_CIRCUIT_SHIELD_STATE_2026-12-27.md).


## Batch #130 — Serpentine visual contrast + Universe UX backlog (27 Desember 2026)
- Memperbaiki penyebab visual wash-out yang ditemukan dari screenshot: pencahayaan Three.js terlalu kuat, palet taman/salju kurang kontras, dan tajuk taman hanya dua bola halus.
- Menggunakan ACES tone mapping, intensitas lampu lebih terkendali, palet taman hijau dan salju biru-es yang berbeda, serta tajuk pohon low-poly.
- Menambahkan regression tests untuk kontras tema, bentuk tajuk, dan pencahayaan. Gameplay, soal, skor, kontrol, dan local-only tidak diubah.
- Usulan pengguna disimpan untuk pengembangan selanjutnya: dropdown katalog ringkas, peta eksplorasi 3D pulau sesuai tema game, dan room/social action yang jelas di bagian atas. Belum diimplementasikan agar tidak memperluas risiko regresi.
- Belum ada deploy Production; uji visual browser desktop/HP tetap pending.
- Laporan: [Batch #130](docs/BATCH_130_SERPENTINE_VISUAL_CONTRAST_2026-12-27.md).


### Batch #130 — hasil akhir rilis
- PR #129 merged pada `3a30f8fcd5b39f35e06f0377ac6c47877e369e29`.
- PR CI dan Main CI #52080694175 SUCCESS: 337/337 game/regression tests, Content Pack 4/4, validation, TypeScript, Production build.
- Vercel Production READY: `dpl_2fB9obp4MzkZRXXFJZJzWPSNBtCe`; smoke `/games/serpentine-3d.html` dan `/lounge` HTTP 200; runtime error/fatal logs 15 menit nihil.
- Code Archive #52080694239 SUCCESS; artifact `17964039425`, 862.694 byte, SHA-256 `476be2ce7e4b0b1df1b43ae47069659fe0c819944da2e380430e38aff9a29478`.
- Visual browser/WebGL desktop dan HP masih pending; smoke HTTP bukan bukti visual E2E.


## Batch #131 — Kontrak hasil resmi dan gerbang finish Circuit (27 Desember 2026)
- Audit memastikan jawaban kelima lebih dulu menyelesaikan attempt, menyimpan waktu resmi, dan mencatat poin; gerbang finish 3D setelahnya hanya presentasi penutup.
- Copy UI diselaraskan agar siswa memahami hasil/poin sudah dicatat sebelum melewati gerbang finish.
- Regression test mengunci urutan completion server, elapsed, reward ledger, dan callback finish yang hanya bersifat presentasi.
- Tidak ada perubahan scoring, SQL, Edge Function, Supabase, reward, room, atau alur Solo.
- Belum Production; uji visual/E2E browser tetap pending.
- Laporan: [Batch #131](docs/BATCH_131_CIRCUIT_FINISH_RESULT_CONTRACT_2026-12-27.md).


### Batch #131 — hasil final (27 Desember 2026)
- PR #130 merged; main commit `4ea91858fb8b7152e59788c339b6abe1eba0839a`.
- PR CI #52081664930 dan Main CI #52081787951 SUCCESS: Content Pack tests, game/core/room/regression tests, Content Pack validation, TypeScript, Production build.
- Vercel Production `dpl_3RMwArZDDFF5YVzE6Ld8z7h2qb63` READY; `/racing` HTTP 200; runtime error/fatal logs 15 menit nihil.
- Code Archive #52081788005 SUCCESS; artifact `17964562306`, 865.049 byte, SHA-256 `f3c57dbf61874b5394c9340e55859c1cb1df59c8a78a1603d7099b86b60144c1`.
- Browser interaction/WebGL dan uji room dua akun/device tetap pending; HTTP smoke bukan bukti E2E.
- Laporan: [Batch #131](docs/BATCH_131_CIRCUIT_FINISH_RESULT_CONTRACT_2026-12-27.md).


## Batch #132 — Serpentine mengadopsi lingkungan hutan Dikejar Macan (27 Desember 2026)
- Serpentine memakai ulang bahasa visual aset lingkungan Three.js dari Dikejar Macan: pohon kerucut low-poly berlapis, batang pohon, jamur, dan palet hutan.
- Taman dibuat lebih pekat dan hidup dengan tanah, rumput, jalur tanah melingkar, batu, dan pepohonan; Dunia Salju tetap biru-es dengan pinus dan gunung.
- Grid, ular, apel, kuis, kamera, collision, kontrol dan scoring Serpentine tidak diubah.
- Regression tests membandingkan bentuk aset pohon dengan Dikejar Macan serta menjaga pemisahan mekanik kedua game.
- Menunggu CI; belum Production. Uji render browser nyata masih pending.
- Laporan: [Batch #132](docs/BATCH_132_SERPENTINE_REUSE_FOREST_ENVIRONMENT_2026-12-27.md).


### Batch #132 — hasil CI dan arsip
- PR #131 merged; commit `68735b1f83eb91986368e36ec987905920a6f2cc`.
- CI PR #52083055380 dan main #52083412227 SUCCESS; semua suite Content Pack, game/room/regression, validation, TypeScript dan Production build lulus.
- Code Archive #52083412404 SUCCESS; artifact `17965646534` (867.668 byte; SHA-256 `f842604587e3abfe11ffd25923ab9977963c39fca66fdade520a68e24fca245a`).
- Deployment Production untuk commit Batch #132 belum terverifikasi; browser visual/WebGL/device test tetap pending.
- Laporan: [Batch #132](docs/BATCH_132_SERPENTINE_REUSE_FOREST_ENVIRONMENT_2026-12-27.md).


### Batch #132 — Production dan smoke check
- Production deployment `dpl_9x7DjR8KnJavdYE6TKda2ZfxLU1P` READY pada alias `mini-universe.vercel.app`, commit runtime `68735b1f83eb91986368e36ec987905920a6f2cc`.
- Route `/games/serpentine-3d.html` mengembalikan HTTP 200 dan content type HTML.
- Ini hanya smoke check route; WebGL/browser visual dan input interaction belum diuji. Jangan samakan HTTP 200 dengan visual QA.
- Archive terakhir: #52083534780, artifact `17965232463`, SHA-256 `7647131ae5af7b220afa859bdfbdf89282f4e02131a4adf357b0cc74c26c95ba`.


### Serpentine Batch #132 — Browser QA Production
- Chromium headless pada desktop 1440×900 dan mobile 390×844: route HTTP 200, WebGL canvas aktif, tanpa JS/console error, request gagal, atau horizontal overflow.
- Tema Salju/Taman, mulai, jeda/lanjut, dan input keyboard ArrowUp berjalan tanpa error.
- Uji menggunakan SwiftShader; gameplay kuis hingga akhir dan sentuhan joystick pada perangkat fisik masih pending.
- Detail batas verifikasi: [laporan Batch #132](docs/BATCH_132_SERPENTINE_REUSE_FOREST_ENVIRONMENT_2026-12-27.md).


### Serpentine — gameplay E2E lanjutan
- Browser Production menguji alur apel, kuis salah/benar, skor, pertumbuhan, jeda/lanjut, tabrakan dinding, game over, dan restart; seluruh assertion lulus tanpa JS error.
- Pengujian menggunakan Chromium headless + SwiftShader dan harness sementara; bukan uji perangkat fisik.
- Collision tubuh masih unit-tested; joystick HP fisik dan penilaian visual akhir masih pending.
- Rincian: [laporan Batch #132](docs/BATCH_132_SERPENTINE_REUSE_FOREST_ENVIRONMENT_2026-12-27.md).


### QA tambahan: joystick sentuh dan collision tubuh (27 Desember 2026)
- Chromium mobile emulation 390×844 dengan touch enabled: tap joystick bawah memicu pointerdown dan mengantre arah bawah dengan benar.
- Skenario ular membentuk loop dan bergerak ke segmen tubuh sendiri: game berakhir seperti yang diharapkan.
- Tidak ada page error atau console error.
- Ini tetap emulasi sentuhan browser, bukan perangkat HP fisik.


## Optimasi performa render — 27 Desember 2026 (Batch lanjutan)

Keluhan gameplay patah-patah ditindaklanjuti dengan pengurangan beban render, tanpa mengubah aturan atau alur permainan.

Perubahan pada `public/games/serpentine-3d.html`:
- Pixel ratio dibatasi secara responsif: maksimum 1.1 pada viewport mobile dan 1.25 pada desktop (tetap memakai DPR perangkat jika lebih rendah).
- Antialias MSAA dimatikan untuk mengurangi biaya GPU.
- Realtime shadow map dimatikan; sebelumnya renderer memakai PCFSoftShadowMap 1024×1024 dan banyak objek lingkungan sebagai shadow caster.
- Menggunakan hint `powerPreference: "high-performance"`.
- Three.js, model karakter ular/apel, dekorasi, tema, kamera, input, soal, skor, pertumbuhan, collision, dan alur game tetap dipertahankan.

Validasi:
- 30/30 tes Serpentine lulus, termasuk syntax check inline module dan regression test render budget.
- `npm run test:games`: 340/340 tes lulus.
- GitHub check TypeScript + Production build: SUCCESS.
- Perbandingan browser sandbox Chromium headless + SwiftShader (bukan GPU perangkat pengguna), idle sampling:
  - Desktop baseline sekitar 3.5 FPS, optimized sekitar 5.7 FPS.
  - Mobile baseline sekitar 10.6 FPS, optimized sekitar 20.1 FPS.
  - Nilai sandbox sangat dipengaruhi software rendering dan beban host; angka ini hanya perbandingan A/B pada lingkungan sama, bukan janji FPS perangkat nyata.
- Belum ada pengukuran pada perangkat HP/GPU fisik. Hasil visual dapat tampak sedikit lebih halus tepinya karena MSAA dan bayangan realtime dinonaktifkan.

**Kesimpulan:** optimasi memang mengurangi beban dan memperbaiki hasil A/B pada browser sandbox, paling terlihat pada viewport mobile. Kualitas gerak di perangkat pengguna masih perlu konfirmasi nyata; bila masih tersendat, langkah berikutnya profiling CPU/GPU di perangkat target, bukan mengubah aturan game.


## Verifikasi setelah Production deploy — 27 Desember 2026

- Production deployment READY: `dpl_Codf4PDkKRVNqH5mmDHN1Bfh8BEi`, commit `eda1682252cdb18aca3ada1925106bd4001f5fbe`, alias `mini-universe.vercel.app`.
- Route `/games/serpentine-3d.html`: HTTP 200.
- Browser Chromium pada desktop 1440×900 dan mobile 390×844: WebGL canvas aktif, tanpa JS error, request gagal, atau horizontal overflow.
- Browser E2E ulang pada Production: apel → kuis salah/benar → skor dan pertumbuhan → jeda/lanjut → tabrakan dinding → game over → restart lulus.
- Emulasi sentuhan mobile: joystick mengantre arah dengan benar; self-collision mengakhiri sesi seperti yang diharapkan.
- Tidak ada perubahan alur game, database, atau backend.
- Code Archive terbaru SUCCESS: run `52086860896`, artifact `17967525062`, ukuran 871,772 byte, SHA-256 `e90bb383dc65282ac94f99a7dcd7d5a13ce899cf4a4aae17a18a4c9190e26c8f`, kedaluwarsa 27 Maret 2027.
- Keterbatasan tetap: browser QA memakai Chromium headless/SwiftShader; belum ada pengukuran pada HP/GPU fisik. FPS A/B sandbox tidak mewakili perangkat pengguna.

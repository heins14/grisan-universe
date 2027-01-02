# Batch #204 — Native result adapters for remaining games
Tanggal: 2 Januari 2027

## Tujuan
Menghubungkan hasil akhir delapan game yang sebelumnya belum mempunyai adapter hasil ke Poin Universe dan Hall of Fame, tanpa mengubah file game asli. Semua integrasi dilakukan melalui katalog, wrapper /games/play/[slug], adapter eksternal, dan registrasi sesi server.

## Game yang ditambahkan
- Tarik Tambang 3D V1 dan V2 — layar hasil/pemenang.
- Kotak Ilmu Racing 3D V1 dan V2 — layar hasil balapan dan skor native.
- Monopoli Edukasi 3D — tabel hasil akhir dan nilai kekayaan pemenang.
- Ular Pecahan — Fraction.io — layar skor akhir.
- Serpentine 3D — layar skor akhir.
- Tantangan Ingatan — layar semua pasangan selesai.

Katalog tetap memiliki 15 entri dan V1/V2 tetap terpisah. Empat belas entri memakai resultPolicy record-on-finish; Aethelgard Edu-RPG 2D tetap memakai jalur asli local-only.

## Alur pencatatan
1. Game asli tetap berjalan di dalam iframe dengan file HTML yang sama.
2. Wrapper memulai sesi server dan memuat universe-result-bridge.js serta adapter eksternal.
3. Adapter hanya mengirim hasil ketika penanda selesai yang sudah ada pada game tampil; tidak mengirim skor ketika permainan baru dimulai atau saat masih berjalan.
4. Hasil native disimpan terpisah pada universe_game_sessions.native_score.
5. Penyelesaian memberikan 10 Poin Universe melalui ledger server player_point_events; skor native tidak dikonversi menjadi poin.
6. Penyimpanan memakai antrean non-blocking yang sudah ada, sehingga request jaringan tidak menghentikan permainan.

## Cakupan Hall of Fame
- Dikejar Macan dan Charlie Sirkus: bridge hasil yang sudah tersedia.
- Grisan Circuit: complete_racing_attempt memasukkan reward ke player_point_events.
- Misi Pulau: record_misi_pulau_result memasukkan reward ke player_point_events.
- Aethelgard 3D dan Legenda Pecahan 3D: adapter native Batch #202.
- Delapan game di batch ini: adapter eksternal dan sesi hasil melalui universe-games.
- Mode overall pada leaderboard menjumlahkan player_point_events. Mode racing dan mission tetap menjadi tampilan rekor terbaik khusus, tanpa mengganti alur hasil yang sudah ada.

## Batas multiplayer
Pencatatan hasil bukan sinkronisasi multiplayer. Batch ini tidak mengubah playMode atau mengklaim permainan standalone menjadi multiplayer lintas perangkat. Mode solo dan mode lokal yang sudah ada tetap dipertahankan. Sinkronisasi room lintas perangkat harus menjadi lapisan terpisah dan hanya diaktifkan setelah state, identitas pemain, replay, dan hasil per pemain diuji.

## Perlindungan sumber asli
Tidak ada perubahan pada file HTML game, mekanik, tampilan, kontrol, level, peta, atau alur permainan. Sumber asli tetap backend-free; bridge hanya disuntikkan oleh wrapper ketika game dibuka dari Hub.

## Pengujian yang ditambahkan
- Adapter DOM untuk semua layar hasil dan pembacaan skor native.
- Uji rute katalog, daftar allowlist wrapper, registrasi sesi server, dan pemetaan skor.
- Uji ledger Hall of Fame keseluruhan untuk game dengan lifecycle khusus.
- Regression tests game asli tetap memastikan sumber tidak memanggil Supabase/fetch dan tidak menyematkan bridge secara langsung.
- CI wajib meluluskan Content Pack, seluruh game/regression tests, TypeScript, production build, dan Supabase migration/function checks sebelum merge.

## Catatan rilis
Migration 20270102020000_register_remaining_native_game_result_sessions.sql diterapkan ke project Supabase produksi dan Edge Function universe-games v11 aktif. Migration tindak lanjut menonaktifkan registrasi sesi native Aethelgard 2D agar game tersebut tetap memakai jalur aslinya. Arsip kode dibuat setelah merge ke main.


Catatan integrasi: Aethelgard 2D dipertahankan pada rute langsung dan alur question-bank semula; tidak ditambahkan adapter hasil native untuk versi 2D. Adapter Aethelgard 3D dan Legenda Pecahan 3D yang sudah ada dari Batch #202 tidak diubah pada batch ini.

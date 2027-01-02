# Batch #218 — Dikejar Macan joystick, Lounge announcements, fair XP

Tanggal: 2 Januari 2027

## Tujuan
Memperbaiki kontrol sentuh Dikejar Macan, mengurangi gangguan banner pengumuman di Lounge, dan membuat hadiah usaha/kemampuan/prestasi lebih jelas serta tercatat satu kali.

## 1. Dikejar Macan
- Empat tombol sentuh diganti satu joystick virtual di kanan-bawah dengan ukuran responsif dan penyesuaian landscape pendek.
- Kiri/kanan mengubah lajur; atas melompat; bawah merunduk.
- Pointer Events + pointer capture; knob mengikuti arah jari dan kembali ke tengah saat dilepas/dibatalkan.
- Area joystick memakai `touch-action:none`; swipe global mengabaikan drag joystick agar tidak terjadi aksi ganda.
- Keyboard dan swipe di area permainan tetap dipertahankan.
- Game source selain Dikejar Macan tidak disentuh.

## 2. Pengumuman Lounge
- Banner hanya dirender ketika ada pesan yang ditandai sebagai pengumuman.
- Posisi dipindah dari tengah-atas ke kanan-tengah, termasuk breakpoint mobile.
- Tombol tutup `×` mengosongkan pengumuman aktif; pesan pengumuman baru akan menampilkannya kembali.
- Panel kecil memiliki pointer events aktif dan tidak mengubah kontrol room, chat, atau permainan.

## 3. Aturan Poin Universe
### Game kuis / sesi server
- 10 XP partisipasi untuk setiap hasil yang dikirim, termasuk hasil dengan nol jawaban benar.
- Tambahan 10 XP untuk setiap jawaban benar yang diverifikasi dari snapshot soal server.
- Jawaban parsial ketika permainan berakhir tetap dinilai; jawaban kosong tetap mendapat baseline partisipasi.
- Pencatatan tetap idempoten dengan reference key sesi, sehingga retry tidak menggandakan XP.

### Grisan Circuit
- 10 XP partisipasi + 10 XP per jawaban benar + 1 XP per 10% BOOST.
- Jika attempt gagal atau pemain keluar dari room, usaha yang sudah tercatat tetap mendapat baseline + jawaban benar + BOOST.
- Room podium setelah semua attempt selesai: juara 1 +15 XP, juara 2 +10 XP, juara 3 +5 XP.
- Pemain di luar podium tetap memperoleh poin partisipasi, jawaban benar, dan BOOST.
- Bonus podium menggunakan RPC server-side dan reference key unik per room/pemain; dipanggil saat status room menjadi finished dan aman untuk retry.
- Attempt qualification tetap tidak menghasilkan XP.

### Game native non-kuis
- Aethelgard 2D/3D, Legenda Pecahan 3D, Tarik Tambang, Kotak Ilmu Racing V1/V2, Monopoli, Fraction.io, Serpentine, dan Tantangan Ingatan mendapat 10 XP partisipasi per hasil.
- `points_per_correct` untuk game native tersebut diubah ke 0 karena adapter saat ini mengirim satu event penyelesaian, bukan data jawaban kuis yang sebanding.
- Skor asli game tetap disimpan pada `native_score`; angka dari game yang berbeda tidak dipaksakan menjadi satu skala XP.
- Bonus podium hanya aktif pada Grisan Circuit room karena hanya alur itu yang saat ini memiliki peringkat room yang diverifikasi server.

### Misi Pulau
- Tetap menggunakan rumus khusus yang sudah ada: hadiah penyelesaian berdasarkan waktu dan jumlah jawaban salah. Tidak diubah pada batch ini.

## 4. Berkas yang diubah
- `public/games/dikejar-macan.html`
- `app/lounge/room.tsx`
- `app/globals.css`
- `app/leaderboard/page.tsx`
- `app/lounge/leaderboard.tsx`
- `app/games/play/[slug]/page.tsx`
- `supabase/functions/racing-game/index.ts`
- `supabase/functions/racing-lobby/index.ts`
- `supabase/migrations/20270102064815_fair_universe_points_and_race_podium.sql`
- Regression tests: `scripts/batch-218-controls-and-fair-points.test.mjs` dan `scripts/racing-result-lifecycle.test.mjs`.

## 5. Multiplayer
- Dikejar Macan tetap masuk katalog room yang sudah ada; joystick adalah kontrol lokal, tidak mengubah protokol room.
- Poin per pemain dicatat dari sesi masing-masing.
- Podium bonus hanya pada Grisan Circuit room yang memiliki server ranking. Game room berbagi progres tanpa ranking server tidak diberi podium buatan.
- Langkah lanjutan: bangun ranking server untuk game yang benar-benar kompetitif sebelum memberikan bonus juara pada game tersebut.

## 6. Regression tests
- Joystick: empat arah, pointer capture, cancel/release, landscape, dan pencegahan double-trigger dengan swipe.
- Announcement: conditional rendering, tombol dismiss, posisi kanan-tengah dan mobile.
- XP: baseline partisipasi, jawaban benar, attempt gagal/keluar, BOOST, podium idempoten, native participation-only, dan penjelasan Hall of Fame.
- Existing race lifecycle tests diperluas untuk effort reward dan podium.
- CI wajib menjalankan seluruh game/regression suite, Content Pack validation, TypeScript, production build, Supabase Edge Function type-check, serta reset semua migration pada database disposable.

## 7. Hasil verifikasi, production rollout, dan arsip
- PR #232 merged: `5750033e9edcd28c8e8b825f6f952edffef06c90`.
- Follow-up PR #233 merged: `26e7de6759574fcb365a539d50ed99bde3d3e203`; menyamakan payload `participationPoints` dengan 10 XP di ledger.
- Mini Universe CI run [53262796511](https://github.com/heins14/grisan-universe/actions/runs/53262796511): **545/545 regression tests lulus**, Content Pack tests/validation, TypeScript, dan production build sukses.
- Supabase Functions CI run [53262714977](https://github.com/heins14/grisan-universe/actions/runs/53262714977): Deno type-check untuk racing-game/racing-lobby dan fungsi terkait sukses.
- Database Migration CI run [53262299528](https://github.com/heins14/grisan-universe/actions/runs/53262299528): semua migration diterapkan pada database lokal bersih dan lifecycle integration tests lulus.
- Production Supabase migration tercatat sebagai version `20270102064815`, name `fair_universe_points_and_race_podium`. Verifikasi DB memastikan 11 game native memakai `points_per_correct=0`, empat RPC baru hanya dapat dieksekusi oleh `service_role`, dan tidak dapat dieksekusi oleh `authenticated`.
- Supabase Edge Functions aktif: `racing-game` v29 (verify_jwt=false, mengikuti konfigurasi sebelumnya) dan `racing-lobby` v27 (verify_jwt=true).
- Vercel Production deployment `dpl_ChP11HgkJo59CtLhrLmL5UbVKpg2` berstatus **READY** pada commit `427f7d4b7fe8baea20eb2c6dea9f7c6b447d79e1`; alias `mini-universe.vercel.app` terpasang.
- Code Archive sebelum catatan rilis akhir: artifact `18451122429`, 1,421,754 byte, SHA-256 `c9dfaced6f67a3ba3c82bd957412b88ef452f293b5c1d6d6dadd3d5731c0b269`. Arsip final setelah dokumen ini diperbarui akan menjadi snapshot paling mutakhir.
- Tidak mengklaim pengujian perangkat fisik atau multiplayer multi-perangkat nyata. Pengujian yang tercatat adalah automated source/regression tests, migration reset + integration tests, type-check, dan production build.

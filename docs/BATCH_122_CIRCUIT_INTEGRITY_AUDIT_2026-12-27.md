# Batch #122 — Audit Integritas Alur Grisan Circuit (27 Desember 2026)

**Status: audit tahap 1 selesai; audit lintas-sistem berlanjut.**  
**Perubahan runtime/database/Production: tidak ada.** Batch ini hanya mengarsipkan hasil penelusuran dan daftar uji. Tidak ada deploy Vercel maupun perubahan Edge Function.

## Mengapa batch ini audit, bukan tambalan

Keluhan berulang pada Grisan Circuit menunjukkan bahwa perbaikan gejala dan CI hijau belum cukup untuk membuktikan alur utuh. Karena itu Batch #122 menelusuri hubungan halaman, Edge Function, RPC, constraint/index, trigger, RLS, data Production, dan tes yang sudah ada sebelum mengubah runtime.

Sumber yang ditinjau:
- `app/racing/page.tsx` dan `app/components/three-racing-scene.tsx`
- `supabase/functions/racing-game/index.ts`, `racing-lobby/index.ts`, question-bank, attempt-recovery, attempt-expiry
- migration lifecycle attempt, start/leave room, completion, season trigger
- tes Circuit, room lifecycle, activation guard, result lifecycle, question bank
- dokumen kontrak room, lifecycle, Batch #120/#121
- skema, constraint, index, RLS, function definitions, Edge Function versions, data dan log Production secara read-only

## Peta alur sistem yang diaudit

1. **Masuk dan katalog:** akun Supabase Auth → `game_profiles` → katalog game bersama → Lounge atau halaman Solo.
2. **Solo start:** Racing page → `racing-game?action=start` → cek akun/aktivasi/bank soal → insert `racing_attempts`.
3. **Room:** Lounge → `racing-lobby create/join` → membership → host memulai → `racing-game?action=start_room` → RPC `start_racing_room` membuat satu attempt per anggota dan countdown bersama.
4. **Countdown/aktivasi:** halaman Racing memulihkan sesi → menunggu `started_at` → `activate_room` mengubah status starting menjadi racing.
5. **Gameplay:** lima soal dari snapshot privat; jawaban diperiksa server; ronde non-final memakai conditional update; ronde kelima memakai `complete_racing_attempt`.
6. **Hasil dan poin:** RPC mengunci attempt, menandai completed, mencatat point event dengan reference key unik, dan mengikat season.
7. **Keluar/recovery:** Solo memakai `fail_racing_attempt`; room memakai `leave_racing_room`, yang menutup attempt aktif sebelum membership dihapus dan memindahkan host bila perlu.
8. **Room result/leaderboard:** snapshot lobby membaca attempt completed/failed; leaderboard membaca ledger dan data season.

## Hal yang terkonfirmasi

### Kontrak data dan keamanan

- `racing_attempts` RLS aktif dan tidak memiliki policy akses browser; penulisan dilakukan melalui service role/Edge Function.
- `racing_rooms` hanya dapat dibaca anggota melalui policy membership; policy tulis authenticated yang bernilai false tetap menutup akses langsung.
- Unique partial index `racing_attempts_one_active_per_player_idx` mencegah dua attempt aktif untuk satu pemain.
- Unique index `racing_attempts_one_room_attempt_per_type_idx` mencegah attempt ganda untuk pemain/room/jenis yang sama.
- FK `racing_attempts.room_id` memakai ON DELETE SET NULL, sehingga penghapusan room tidak menghapus histori attempt.
- RPC completion dan failure mengunci baris attempt serta membatasi pemilik berdasarkan `player_id`.
- RPC completion memberi poin dari hasil server dan memakai `reference_key` unik untuk mencegah reward ganda.
- Fungsi trigger Season Production saat ini sudah memakai nested IF; field `reference_key` hanya diakses untuk tabel `player_point_events`.

### Bank soal dan data Production

Pemeriksaan SELECT/read-only pada Production menunjukkan:
- `grisan-circuit` dan `misi-pulau` berstatus aktif; satu season aktif.
- Bank fallback Grisan Circuit berisi 20 soal. Seluruh 20 soal lolos pemeriksaan struktur, empat pilihan unik, jawaban numerik dalam rentang, dan kunci jawaban cocok dengan operasi aritmetika pada prompt.
- Belum ada assignment paket TKA untuk Grisan Circuit. Karena itu loader saat ini menggunakan bank fallback 20 soal. Terdapat 1.252 soal TKA pilihan ganda tersimpan, tetapi tidak otomatis dipakai tanpa assignment yang eksplisit.
- Terdapat 17 attempt historis: practice 2 completed + 13 failed; qualification 1 completed + 1 failed. Tidak ada attempt aktif.
- Tidak ada room tersimpan saat audit.
- Log tujuh hari yang tersedia menunjukkan empat HTTP 500 pada racing-game di 26 Desember (rentang 14:32–14:33 UTC, terkait trigger Season sebelum Batch #120) dan tidak menunjukkan HTTP 500 racing-game setelahnya pada rentang log yang diperiksa. Ini bukan bukti E2E gameplay sukses.
- Edge Function Production: `racing-game` v26, `racing-lobby` v17, `leaderboard` v15. Source deployed racing-game yang diperiksa memuat pipeline yang sama dengan source `main`.

## Temuan yang membutuhkan perbaikan terpadu

### P1 — Pemulihan attempt Solo belum lengkap

**Bukti source:**
- `resume` hanya dapat memulihkan attempt jika caller sudah mengetahui `attemptId`.
- Racing page menyimpan `attemptId` dalam React state; tidak ada pemulihan ID dari URL, storage, atau endpoint pencarian attempt aktif saat halaman dimuat.
- Aksi `start` mengembalikan 409 jika ada attempt aktif. Jika insert berhasil tetapi respons hilang, atau tab dimuat ulang/ditutup saat attempt aktif, pengguna tidak mempunyai cara menemukan attempt tersebut melalui UI.
- Attempt baru hanya dapat dimulai setelah attempt lama ditutup; timeout dua jam dijalankan secara request-triggered.

**Dampak:** pemain dapat terkunci dari Solo sampai timeout dua jam, meskipun endpoint recovery sebenarnya sudah ada. Ini juga berlaku pada respons start yang hilang setelah database berhasil membuat attempt.

**Arah perbaikan:** satukan recovery dan start sebagai alur idempotent yang owner-scoped. Perlu membedakan attempt practice Solo dari attempt room, mengembalikan snapshot publik tanpa kunci jawaban, dan menjaga unique index sebagai pengaman terakhir. Pemulihan visual balapan juga harus diputuskan agar posisi/kemajuan lintasan tidak berpura-pura sama dengan sesi sebelumnya. Jangan sekadar mengembalikan question lalu menganggap seluruh sesi visual sudah pulih.

### P1 — Guard aktivasi game tidak konsisten pada reconnect room

**Bukti source:**
- `start_room` memanggil `requireActiveCircuit` sebelum membedakan room `waiting` dari room yang sudah `starting/racing`.
- Aksi `activate_room` dan `answer` tidak mensyaratkan game masih aktif, sehingga keduanya mengizinkan sesi yang telah berjalan untuk berlanjut.
- Akibatnya, jika admin menonaktifkan game setelah room dimulai, pemain yang perlu memuat ulang halaman akan ditolak di `start_room`, meskipun attempt mereka sudah dibuat dan aksi lanjutannya sebenarnya masih diizinkan.
- Tes `racing-activation-guard.test.mjs` memeriksa `activate_room` dan `answer`, tetapi tidak menguji guard pada `start_room`. Jadi nama/tujuan tes lebih luas daripada cakupan assertion-nya.

**Dampak:** reconnect/reload room dapat gagal hanya karena flag katalog berubah setelah sesi berjalan.

**Arah perbaikan:** validasi `is_active` hanya untuk membuat sesi baru dari status `waiting`; sesi `starting/racing` harus dipulihkan berdasarkan membership dan attempt yang sudah ada. Tambahkan tes lintas aksi yang mengunci perilaku ini.

### P2 — Join room dapat menerima pemain dengan attempt Solo aktif

**Bukti source/database:** `join_racing_room` hanya memeriksa status/masa berlaku room, membership ganda, dan kapasitas; tidak memeriksa attempt aktif pemain. Sebaliknya, `start_racing_room` menghitung semua attempt aktif milik anggota room dan menolak start jika ada satu saja. Karena unique index mengizinkan satu attempt aktif per pemain, pemain yang masih menjalankan Solo dapat masuk room tetapi kemudian membuat host gagal memulai.

**Dampak:** kegagalan baru terlihat setelah pemain sudah berada di room. Ini terhubung langsung dengan celah recovery Solo di atas.

**Arah perbaikan:** selaraskan prasyarat join dan start; idealnya beri penolakan yang jelas sebelum membership dibuat jika ada Solo aktif. Jangan menutup attempt Solo otomatis tanpa konfirmasi/keputusan desain.

### P2 — Definisi selesai secara visual dan selesai secara server berbeda

**Bukti source:**
- Attempt dan point ledger ditandai completed ketika jawaban kelima diterima server.
- Baru setelah itu UI menampilkan langkah `MENUJU FINISH`; Three.js kemudian menjalankan gerbang finish dan memanggil `onFinish`.
- `elapsed_ms` dihitung sampai waktu jawaban kelima, bukan waktu kart melewati gerbang finish.
- Room dapat berubah menjadi `finished` setelah semua attempt selesai menjawab, sebelum animasi finish lokal masing-masing pemain selesai.

**Dampak:** hasil dan peringkat merekam waktu penyelesaian kuis, bukan waktu melintasi garis finish. Ini mungkin keputusan desain yang disengaja, tetapi harus jelas dan konsisten dengan tujuan balapan. Tidak diubah dalam batch audit.

**Keputusan sistem yang perlu dipertahankan atau ditetapkan:** apakah jawaban kelima adalah garis finish resmi (animasi hanya presentasi), atau penyelesaian balapan harus menunggu event finish server yang terverifikasi. Jangan mencampur dua definisi tersebut.

### P2 — Tidak ada fallback gameplay ketika WebGL gagal

**Bukti source:** ketika `THREE.WebGLRenderer` gagal dibuat, komponen menampilkan pesan 3D tidak tersedia lalu menghentikan inisialisasi scene. Callback gerbang soal dan finish berasal dari scene tersebut; tidak ada mode lintasan alternatif.

**Dampak:** perangkat/browser tanpa WebGL tidak dapat menyelesaikan alur gameplay melalui UI yang tersedia. Ini bukan penyebab HTTP 500, tetapi merupakan batas kompatibilitas yang perlu diputuskan sebelum mengklaim game siap untuk semua perangkat.

### P2 — Beban broadcast room perlu diukur

**Bukti source:** setiap pemain room mengirim `kart_position` tiap 250 ms (sekitar 4 pesan/detik). Pada room 15 pemain, itu sekitar 60 pesan masuk per detik dan berpotensi didistribusikan ke banyak peer.

**Dampak:** bukan bug yang terbukti saat ini, tetapi perlu diuji terhadap target kapasitas dan biaya Realtime. Jangan mengubah frekuensi secara spekulatif karena dapat mengurangi kelancaran posisi kart.

## Cakupan tes saat ini dan celahnya

- CI terbaru menjalankan 307 game/regression tests, 4 Content Pack tests, validasi, TypeScript, dan Production build. Hasil ini berguna, tetapi tes Circuit/room saat ini banyak menggunakan assertion source/regex; bukan simulasi browser penuh atau transaksi Postgres untuk seluruh skenario.
- Tes recovery mencakup respons jawaban yang hilang saat `attemptId` masih diketahui, tetapi tidak mencakup reload halaman atau respons start hilang sebelum `attemptId` diterima.
- Tes activation guard belum mencakup reconnect `start_room` setelah game dinonaktifkan.
- Belum ada E2E dua akun/perangkat, reconnect Realtime sungguhan, uji WebGL desktop/HP, atau uji beban 15 pemain.
- Tidak ada klaim bahwa audit seluruh Grisan Universe telah selesai; Misi Pulau, HTML games, admin, profil/avatar, katalog, dan leaderboard tetap masuk audit lintas-sistem berikutnya.

## Urutan tindak lanjut yang aman

1. Tutup dua celah P1 di atas sebagai satu kontrak lifecycle: recovery Solo dan reconnect room. Jangan ubah skor, soal, atau tampilan lintasan pada perubahan yang sama.
2. Tambahkan tes perilaku untuk lost start response, reload Solo, pemisahan practice-vs-room, race deactivated-after-start, reconnect saat countdown, reconnect saat racing, dan duplicate requests.
3. Jalankan migration reset pada database kosong, Deno check semua Edge Function terkait, seluruh game/regression tests, TypeScript, dan Production build.
4. Uji transaksi lokal untuk start/answer/complete/fail/leave dan verifikasi point ledger tepat satu kali.
5. Audit definisi garis finish dan fallback WebGL secara terpisah; ukur Realtime sebelum mengubah frekuensi broadcast.
6. Setelah kode stabil, lanjutkan audit Misi Pulau, HTML Hub Games, Lounge/room umum, admin/profil, dan leaderboard. Uji browser dua akun/perangkat tetap dicatat pending jika belum tersedia, bukan alasan menghentikan audit kode.

- PR [#118](https://github.com/heins14/grisan-universe/pull/118) merged pada commit `b39f7d18de214ca659674a4d275a4a2ec9bbe01a`. Karena diff hanya dokumentasi, workflow Mini Universe CI dilewati oleh `paths-ignore`; tidak ada klaim tes kode baru. Code Archive [#52023562939](https://github.com/heins14/grisan-universe/actions/runs/52023562939) SUCCESS; artifact `17942040137`, 832.280 byte, SHA-256 `6c3e8585b00a352e0f15025cba3c9a24ba9fbd1c119aee8193a1ddf94ae02896`, retensi sampai 26 Maret 2027. Tidak ada deploy Vercel/Edge Function.

## Status rilis dan arsip

- Branch audit: `audit/circuit-integrity-batch-122`.
- Tidak ada perubahan runtime, SQL, Edge Function, data Production, atau Vercel deployment.
- Laporan ini harus masuk README, Project Master, dan Code Archive sebelum Batch #123 dimulai.

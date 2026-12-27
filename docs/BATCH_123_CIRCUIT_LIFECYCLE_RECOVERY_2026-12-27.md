# Batch #123 — Pemulihan lifecycle Solo dan room Grisan Circuit

Tanggal: 27 Desember 2026  
Branch: `fix/circuit-lifecycle-recovery-batch-123`  
PR: [#119](https://github.com/heins14/grisan-universe/pull/119)  
Status: merged ke `main`; migration Supabase, Edge Functions, dan Vercel Production sudah diterapkan dan smoke-tested. Pengujian browser/gameplay nyata tetap pending.

## Klarifikasi alur Solo dan Room

Batch ini **tidak menciptakan dua game atau mewajibkan pemain memilih mode sebelum masuk ke game**. Grisan Circuit tetap satu game dengan satu halaman gameplay `/racing` dan aturan balapan/soal yang sama.

- Jalur Solo membuka `/racing` tanpa `roomId`; halaman memanggil aksi server `start`.
- Jalur Room membawa `roomId` ke halaman `/racing` yang sama; halaman memanggil aksi `start_room` untuk mengambil attempt dan countdown milik room.
- Pemisahan aksi server diperlukan untuk mengikat attempt ke konteks room, roster, host, dan countdown. Ini bukan dua implementasi gameplay.
- Recovery Solo hanya memulihkan attempt Solo yang sudah aktif setelah reload atau respons start hilang. Recovery tidak mengubah Solo menjadi room, tidak membuat room otomatis, dan tidak mengubah alur pemain baru.
- Konsistensi create/join mencegah pemain yang masih memiliki attempt Solo aktif masuk room lalu membuat host gagal memulai. Pemain harus menuntaskan atau keluar dari attempt Solo terlebih dahulu.

Perbaikan UX Batch #125 menempatkan dua pilihan peluncuran itu pada kartu game Circuit yang sama dan memisahkan kontrol room sebagai fitur bermain bersama yang opsional.

## Tujuan

Menutup tiga celah yang saling berhubungan tanpa mengubah tujuan game, bank soal, formula poin, atau model room:

1. Pemain Solo dapat melanjutkan attempt aktif setelah reload atau kehilangan respons start.
2. Pemain dengan attempt Solo aktif tidak dapat membuat atau bergabung ke room lalu membuat host gagal memulai.
3. Pemain dapat reconnect ke room yang sudah berjalan walaupun katalog game dinonaktifkan setelah sesi dibuat.

## Perubahan implementasi

### 1. Start Solo menjadi recovery + idempotent create

- Aksi `start` kini memeriksa attempt aktif milik pemain setelah cleanup attempt kedaluwarsa.
- Attempt aktif `practice` tanpa `room_id` dipulihkan melalui `buildAttemptRecovery`; helper hanya mengembalikan pertanyaan publik, ronde, jumlah benar, BOOST, dan status. Kunci jawaban tidak dikirim ke browser.
- Attempt room yang aktif tidak disamarkan sebagai Solo; UI menerima penolakan yang mengarahkan pemain kembali ke room.
- Pembuatan attempt baru memakai RPC `start_racing_practice_attempt`, bukan insert langsung dari Edge Function. RPC menggunakan advisory lock per pemain, mengembalikan attempt Solo yang sudah aktif saat retry, dan menolak pemain yang masih berada di room.
- Akibatnya, dua request start yang bersamaan atau retry setelah respons start hilang mengarah ke attempt yang sama, bukan membuat sesi ganda. Unique partial index lama tetap menjadi lapisan pengaman terakhir.
- Jika game dinonaktifkan setelah attempt Solo dibuat, attempt aktif tetap dapat dipulihkan; status aktif game hanya diperiksa untuk membuat sesi baru.

### 2. Join dan create room diselaraskan dengan Solo

- RPC create room (3-arg dan 4-arg) memeriksa attempt Solo aktif host sebelum membuat room.
- RPC `join_racing_room` memeriksa attempt Solo aktif sebelum membuat membership dan mengembalikan kode `active_solo_attempt`.
- Edge Function lobby menerjemahkan kode tersebut menjadi pesan yang dapat ditindaklanjuti: selesaikan atau keluar dari balapan Solo sebelum membuat/gabung room.
- Urutan lock join dan leave disamakan: row room terlebih dahulu, lalu advisory lock pemain. Ini menghindari pasangan urutan room/player yang berlawanan pada operasi join dan leave.
- RPC start room tetap menjadi pemeriksaan akhir terhadap seluruh attempt aktif roster.

### 3. Reconnect room setelah katalog dinonaktifkan

- `start_room` hanya menjalankan `requireActiveCircuit` jika room masih `waiting` dan sesi baru hendak dibuat.
- Room berstatus `starting` atau `racing` dipulihkan berdasarkan membership, status attempt, dan session yang telah tersimpan. Sesi berjalan tidak bergantung pada flag katalog yang dapat berubah setelah start.
- Guard tetap menolak pembuatan sesi baru saat Circuit tidak aktif.

### 4. Kejelasan checkpoint UI

- Jika server memulihkan Solo, UI mengembalikan soal/ronde, jumlah jawaban benar, dan BOOST yang tersimpan.
- Scene 3D dekoratif dimulai ulang; UI menyatakan hal itu secara eksplisit. Progress checkpoint dipetakan dari ronde tersimpan, bukan mengklaim posisi kart visual yang persis telah disimpan server.
- Tidak ada perubahan pada formula skor, reward, atau lima soal per attempt.

## Pengujian

### Lulus pada CI PR commit `5aa056928bb9fbb57cc06f586b659394e843e6a7`

- Mini Universe CI [#52025089376](https://github.com/heins14/grisan-universe/actions/runs/52025089376): SUCCESS.
- Game/core/room/regression tests: **312/312 lulus**.
- Content Pack tests: **4/4 lulus**.
- Validasi Content Pack: lulus.
- TypeScript check: lulus.
- Next.js Production build: lulus.
- Supabase Functions CI [#52025089366](https://github.com/heins14/grisan-universe/actions/runs/52025089366): SUCCESS; Circuit recovery safeguards dan Deno type-check racing-game/racing-lobby serta Edge Function terkait lulus.

### Migration dan transaksi database

- Workflow Database Migration CI [#52025089351](https://github.com/heins14/grisan-universe/actions/runs/52025089351) menjalankan start stack Supabase disposable dan reset dari seluruh migration.
- Sesudah reset, workflow menjalankan `scripts/circuit-lifecycle.integration.sql` dalam transaksi yang di-rollback. Skrip memverifikasi: retry Solo mengembalikan attempt yang sama; host/pemain Solo aktif ditolak saat create/join room; room start retry tidak menggandakan attempt; completion ganda tidak menggandakan point ledger; leave menutup attempt aktif dan mengakhiri room.
- Status akhir migration reset dan SQL integration akan dicatat setelah job selesai. Belum ada perubahan database Production.

## Deployment Production dan verifikasi pascarilis

### Supabase Production
- Migration tercatat pada versi remote `20261226233627`, nama `20261227010000_serialize_circuit_solo_and_room_lifecycle`. File lokal diselaraskan menjadi `supabase/migrations/20261226233627_20261227010000_serialize_circuit_solo_and_room_lifecycle.sql` agar versi dan nama cocok pada deployment berikutnya.
- `racing-game` aktif versi **27**, source SHA-256 `13bddf14ce5b99250575b7b14be1ba5e1b0eb3fe4f0884eb51ff7cef7b8c59b7`.
- `racing-lobby` aktif versi **18**, source SHA-256 `779655f768befaf10f3a48341e5965508395f6b1e05a919c88b980402120170b`.
- Kedua fungsi mempertahankan `verify_jwt=false` seperti konfigurasi sebelumnya; otorisasi tetap dilakukan di handler. Pemeriksaan hak RPC memastikan `anon` dan `authenticated` tidak memiliki EXECUTE, sementara `service_role` memiliki EXECUTE.
- Setelah deployment: 0 active attempt dan 0 open room. Log pendek pascarilis belum menunjukkan request gameplay ke `racing-game` atau `racing-lobby`; karena itu belum ada klaim E2E gameplay.

### Vercel Production
- Deployment ID: `dpl_3JYqSgP2WdBpcHU5qdaUXhYJHBvf`.
- Target: **Production**, branch `main`, commit `a000d9863d1085fef8ad6994c6b6759a2264b824`.
- Status: **READY**; alias Production `https://mini-universe.vercel.app`. Tidak dibuat Preview deployment.
- HTTP smoke checks menghasilkan **200 OK** untuk `/`, `/racing`, `/lounge`, `/games`, dan `/login`.
- Vercel runtime error scan pada jendela 15 menit pascadeploy: tidak menemukan runtime errors.

## Batas verifikasi

- Belum ada E2E browser nyata dua akun/perangkat, uji reconnect Realtime nyata, QA visual WebGL lintas perangkat, atau load test room 15 pemain. HTTP 200 dan CI tidak dianggap pengganti pengujian gameplay tersebut.
- Tidak ada klaim bahwa kart visual dipulihkan persis; yang dipulihkan adalah checkpoint soal/ronde, jumlah benar, dan BOOST, sementara scene 3D dekoratif dimulai ulang.
- Batch ini menutup lifecycle Grisan Circuit yang diaudit pada Batch #122. Audit Misi Pulau, HTML Hub Games, Lounge/room umum, admin/profil, katalog, dan leaderboard tetap berlanjut.

## Arsip dan rilis

- PR #119 sudah merged ke `main` pada commit `7f3e21d2358b8128a7bc8f8af526e90164c0cfdb`; migration history sync dan regression-test path follow-up ada pada commit `e371182ced49a4995a7a17e154196fd36f2f991f` dan `a000d9863d1085fef8ad6994c6b6759a2264b824`.
- README dan Project Master diperbarui setelah deployment.
- Code Archive dijalankan pada merge dan follow-up main commits; artifact terbaru untuk commit dokumentasi final akan diverifikasi setelah pembaruan arsip ini.

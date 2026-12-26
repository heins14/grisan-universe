# Batch #123 — Pemulihan lifecycle Solo dan room Grisan Circuit

Tanggal: 27 Desember 2026  
Branch: `fix/circuit-lifecycle-recovery-batch-123`  
PR: [#119](https://github.com/heins14/grisan-universe/pull/119)  
Status: seluruh CI PR lulus; siap digabungkan setelah review akhir. Belum dirilis ke Production.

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

## Batas verifikasi

- Tidak ada migration yang diterapkan ke Supabase Production.
- Tidak ada deploy Edge Function atau Vercel Production/Preview.
- Belum ada E2E browser nyata dua akun/perangkat, uji reconnect Realtime nyata, QA visual WebGL lintas perangkat, atau load test room 15 pemain. CI tidak dianggap pengganti pengujian tersebut.
- Batch ini hanya menutup lifecycle Grisan Circuit yang diaudit pada Batch #122. Audit Misi Pulau, HTML Hub Games, Lounge/room umum, admin/profil, katalog, dan leaderboard tetap berlanjut.

## Arsip dan rilis

- Perubahan kode dan tes ada pada PR #119; laporan ini menjadi catatan batch.
- README dan Project Master diperbarui agar status serta batas verifikasi tetap sinkron.
- Code Archive final akan dibuat setelah merge ke `main`; artifact belum diklaim tersedia pada tahap PR ini.

# Batch #131 — Kontrak hasil resmi dan gerbang finish Circuit

Tanggal: 27 Desember 2026  
Branch: `fix/circuit-finish-result-contract-batch-131`  
Base: `a4dd4e9250468af7d82423b6f8497b1ea1aaca01`  
Status: merged ke main dan dirilis ke Vercel Production.

## Temuan audit

Alur server dan UI menunjukkan urutan yang disengaja tetapi copy UI sebelumnya membingungkan:
1. Server menerima jawaban kelima.
2. `complete_racing_attempt` mengunci attempt, menandai status `completed`, mencatat `completed_at` dan `elapsed_ms`, serta memasukkan poin ke ledger dengan unique `reference_key`.
3. UI kemudian menampilkan tahap `Gerbang finish sudah dekat`; pemain menekan tombol untuk menjalankan animasi gerbang Three.js.
4. Callback `finishRace` hanya mengakhiri animasi/presentation dan menghentikan scene. Ia tidak menyimpan hasil atau memberi reward lagi.

Karena itu, waktu resmi memang diukur sampai jawaban kelima diterima server. Gerbang 3D adalah presentasi penutup, bukan syarat tambahan untuk mendapat skor/poin. Tidak perlu menunda transaksi, menambah endpoint, atau mengubah skema hanya demi animasi.

## Perubahan Batch #131

- Memperjelas teks panel setelah soal kelima: hasil dan poin sudah dicatat; pemain hanya melewati gerbang finish untuk melihat hasil.
- Mengganti CTA menjadi `LEWATI GERBANG FINISH`.
- Tidak mengubah gameplay, scoring, elapsed calculation, completion RPC, reward ledger, Solo/Room, atau WebGL fallback.
- Tidak ada migration, Edge Function, database, Auth/RLS, atau perubahan Realtime.

## Regression test

Menambah tes di `scripts/racing-result-lifecycle.test.mjs` yang mengunci:
- Jawaban kelima memanggil completion RPC dengan timestamp server.
- RPC menandai attempt selesai dan menghitung elapsed pada timestamp completion.
- Callback gerbang finish hanya menjalankan presentation; tidak memanggil API completion atau ledger.
- UI menjelaskan hasil sudah dicatat sebelum gerbang finish dijalankan.

Tes masuk ke `npm run test:games` melalui file lifecycle test yang sudah terdaftar.

## Verifikasi dan batas

- CI masih harus membuktikan regression suite, TypeScript, dan Production build.
- Tidak ada klaim E2E browser nyata. Animasi gerbang pada WebGL, fallback 2D, dan room dua perangkat tetap membutuhkan uji visual/interaktif.
- Batch ini sengaja memilih perubahan copy + kontrak test paling sederhana daripada menambah endpoint finish yang memperbesar risiko kegagalan transaksi/reward.


## Verifikasi final

- PR #130 merged; main commit: `4ea91858fb8b7152e59788c339b6abe1eba0839a`.
- PR CI #52081664930 SUCCESS dan Main CI #52081787951 SUCCESS.
- Kedua pipeline menyelesaikan Content Pack tests, game/core/room/regression tests, Content Pack validation, TypeScript check, dan Production build.
- Vercel Production deployment `dpl_3RMwArZDDFF5YVzE6Ld8z7h2qb63` READY; alias `https://mini-universe.vercel.app` terpasang.
- Smoke request `/racing`: HTTP 200; HTML prerender memuat UI Grisan Circuit. Runtime error/fatal logs pada 15 menit pemeriksaan: tidak ditemukan.
- Code Archive run #52081788005 SUCCESS; artifact `17964562306`, 865.049 byte, SHA-256 `f3c57dbf61874b5394c9340e55859c1cb1df59c8a78a1603d7099b86b60144c1`, berlaku sampai 27 Maret 2027.
- Batas: HTTP smoke tidak menjalankan interaksi browser. Uji WebGL/visual dan dua akun/device tetap pending.

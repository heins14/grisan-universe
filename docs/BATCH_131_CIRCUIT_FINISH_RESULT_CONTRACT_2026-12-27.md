# Batch #131 — Kontrak hasil resmi dan gerbang finish Circuit

Tanggal: 27 Desember 2026  
Branch: `fix/circuit-finish-result-contract-batch-131`  
Base: `a4dd4e9250468af7d82423b6f8497b1ea1aaca01`  
Status: menunggu CI; belum dirilis ke Production.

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

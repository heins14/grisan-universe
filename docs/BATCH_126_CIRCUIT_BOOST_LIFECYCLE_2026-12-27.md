# Batch #126 — Lifecycle BOOST Grisan Circuit

Tanggal: 27 Desember 2026  
Branch: `fix/circuit-boost-timer-batch-126`  
Status: merged dan Production READY.  
PR: [#122](https://github.com/heins14/grisan-universe/pull/122).  
Merge commit: `9e1daf0174519df6e28c8dce1e0825528c106c62`.

## Temuan audit gameplay

Pada alur jawaban benar, gauge BOOST mencapai 100% lalu UI mengatur `boostMs = 5000`. Komponen scene sudah menerima nilai BOOST aktif yang diturunkan dari `boostMs > 0`, tetapi tidak ada timer yang mengurangi `boostMs`. Akibatnya nilai aktif tidak pernah turun ke nol: efek kecepatan, FOV, api knalpot, ring, dan streak visual dapat terus menyala sampai attempt selesai atau halaman dimuat ulang.

Ini bug gameplay nyata dan terpisah dari pemulihan Solo/Room.

## Perbaikan

- Tambahkan timer 100 ms yang mengurangi sisa BOOST sebesar 100 ms hingga nol.
- Timer hanya berjalan ketika balapan benar-benar berjalan. Timer berhenti saat pemain menjeda, membuka overlay soal, atau sudah finish; sisa waktu dilanjutkan ketika balapan kembali bergerak.
- Scene tetap menggunakan sinyal aktif yang sudah ada (`boostMs > 0`), sehingga tidak mengubah kontrak API atau struktur scene.
- Saat memulihkan attempt yang sudah memiliki gauge 100%, sistem tidak memulai ulang efek lima detik secara otomatis. Hal ini mencegah reload menghidupkan kembali BOOST yang mungkin sudah dipakai sebelum halaman ditutup.
- Tidak mengubah formula jawaban, nilai gauge yang disimpan server, poin, bank soal, Solo/Room, countdown, atau lifecycle attempt.

## Regression tests

Tes baru `scripts/racing-boost-lifecycle.test.mjs` mengunci:
1. BOOST berakhir setelah timer lima detik, bukan aktif selamanya.
2. Timer berhenti saat pause, overlay kuis, dan finish.
3. Reload attempt tidak menghidupkan kembali BOOST yang sudah digunakan.

Tes dimasukkan ke `npm run test:games`.

## Audit lanjutan yang masih perlu ditutup

- Tidak ada gameplay fallback bila WebGL renderer gagal dibuat; saat ini komponen menampilkan pesan unsupported dan scene callback tidak berjalan. Ini berpotensi membuat pemain tidak bisa menyelesaikan lima soal pada perangkat/browser tanpa WebGL.
- Shield/lives berkurang ketika menabrak, tetapi tidak mengakhiri run. Kode `gameOver` masih memiliki cabang UI yang tidak pernah diaktifkan. Perlu diputuskan apakah shield hanya indikator bantuan atau menjadi mekanik nyata; jangan mengubah aturan run tanpa desain yang jelas.
- Waktu hasil server dihitung saat jawaban kelima diterima, sedangkan gerbang finish 3D berjalan setelahnya. Definisi hasil dan waktu balapan perlu diselaraskan/dijelaskan.
- E2E browser, visual lintasan, kontrol sentuh, WebGL lintas perangkat, dan room dua perangkat tetap pending.

## Batas batch

Tidak ada migration, Edge Function, database, Auth/RLS, scoring, atau deployment. Detail pengujian dan rilis akan ditambahkan setelah CI selesai.

## Hasil verifikasi dan rilis

- PR #122 dan Main CI pada merge commit lulus. Content Pack 4/4; game/room/regression tests **319/319**; validasi Content Pack, TypeScript, dan Production build lulus. CI: [#52041377506](https://github.com/heins14/grisan-universe/actions/runs/52041377506).
- Code Archive [#52041491540](https://github.com/heins14/grisan-universe/actions/runs/52041491540) SUCCESS; artifact `17948008547`, 847.526 byte, SHA-256 `45fd903a48a3d10e594c247e3833d000876a6ef4e503d5f82aa36b0be81dbad2`. Arsip berisi 322 file pada merge commit.
- Vercel Production deployment `dpl_GptL6aSBaG5bHRjFJ9XfySjUXo1e` READY pada `https://mini-universe.vercel.app`.
- Smoke fetch `/racing` dan `/lounge`: HTTP 200. Runtime error scan 15 menit pascadeploy untuk kedua route: tidak ditemukan runtime errors.
- Tidak ada migration, Edge Function, atau perubahan database pada Batch #126.
- CI dan smoke HTTP tidak membuktikan perilaku visual/time-based di browser nyata. Verifikasi interaktif BOOST 5 detik, pause/resume, reload attempt, kontrol sentuh, dan dua perangkat masih pending.

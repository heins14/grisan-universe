# Batch #113 — Serpentine Garden + Snow Scene Rebuild

Tanggal: 26 Desember 2026  
Status: merged ke main melalui PR #113 (commit 73cda4e); main CI #51960604231 SUCCESS; Code Archive #51960604215 SUCCESS; Vercel Production READY. Uji visual browser/WebGL masih pending.

## Tujuan dan batas
Mengembalikan Taman Ceria sebagai tema default Serpentine 3D, mempertahankan Dunia Salju sebagai tema alternatif, memperlebar arena, dan memperbaiki komposisi scene Three.js. Tidak mengubah tujuan edukatif, alur kuis, gerakan ular, pertumbuhan, skor local-only, maupun kontrol.

## Temuan audit sebelum perubahan
- Versi Batch #112 mengunci visual musim dingin langsung ke dalam init3D(); belum ada sistem tema.
- Grid inti berukuran 17 × 17, dengan dekorasi gunung/pohon diletakkan jauh dari papan sehingga ruang kosong mendominasi scene.
- Lantai dan papan sama-sama sangat terang; kontras lingkungan rendah pada screenshot live.
- Dekorasi bunga ditempatkan acak di area grid sehingga berpotensi terlihat seperti objek permainan meskipun tidak memiliki collision.
- Marker apel ditambahkan sebagai objek scene terpisah; pengelolaan lifecycle objek tersebar.
- Inisialisasi WebGL tidak memiliki pesan fallback yang ramah ketika renderer gagal dibuat.

## Perubahan Batch #113
- Grid permainan diperlebar dari 17 × 17 menjadi 21 × 21. Board, garis grid, pagar, dan kamera memakai dimensi yang konsisten.
- Taman Ceria menjadi tema default: alas rumput hijau, papan rumput lebih terang, pepohonan berdaun, semak, bunga, batu taman, dan pagar pembatas.
- Dunia Salju menjadi tema kedua: lantai salju, pegunungan, pinus berlapis salju, bukit, batu es, dan pagar cyan.
- Pemilih tema ditampilkan pada layar mulai. Pemilihan tema membangun ulang kelompok dekorasi tanpa mengubah state gameplay.
- Dekorasi ditempatkan di perimeter di luar petak permainan; tidak ada bunga acak di jalur ular.
- Marker apel menjadi child dari grup apel, sehingga transformasi dan pembersihannya terikat pada satu objek.
- Tambah pelepasan geometry/material/texture saat environment dan apel diganti serta saat segmen/partikel dibuang.
- Tambah pesan yang terlihat bila inisialisasi WebGL gagal; tombol mulai dinonaktifkan daripada membiarkan layar kosong.
- Renderer tetap memakai Three.js CDN yang sudah ada; tidak menambah dependency, backend, Supabase, database, atau layanan eksternal baru.

## Bagian yang sengaja tidak diubah
- Bank soal perkalian/pembagian dan tiga pilihan jawaban.
- Pergerakan berbasis grid, larangan putar balik, batas arena, collision ekor, pertumbuhan, dan kecepatan.
- Jawaban benar memberi 10 poin dan menumbuhkan ular; jawaban salah tidak memberi pertumbuhan.
- Pause, restart, keyboard, joystick sentuh, skor/rekor localStorage, serta kebijakan hasil local-only.
- Katalog game, room allowlist, game lain, dan integrasi backend.

## Pengujian kode
Regression tests diperluas untuk:
- Grid 21 × 21 dan keselarasan ukuran board/grid/kamera.
- Tema taman default dan tema salju alternatif.
- Dekorasi berada di luar area grid.
- Pelepasan resource Three.js dan fallback kegagalan renderer.
- Kontrak kuis, skor, pertumbuhan, pause, keyboard, joystick, dan local-only.
- Tes gerak/soal/tabrakan lama tetap dijalankan melalui npm run test:games.

Gerbang CI PR yang diharapkan:
1. npm run test:games
2. Content Pack tests dan validation.
3. TypeScript check.
4. Production build.

## Hasil pengujian CI PR
- PR #113 CI awal #51947762493 SUCCESS pada 286/286 game/regression tests; perubahan berikutnya #114–#117 juga diuji pada rangkaian CI masing-masing.
- Main CI setelah merge #51960604231 SUCCESS: seluruh game/regression tests, Content Pack tests 4/4, validasi Content Pack, TypeScript check, dan Production build lulus.
- Code Archive #51960604215 SUCCESS; Vercel deployment target Production READY dengan alias mini-universe.vercel.app.
- CI memeriksa source dan build, bukan tampilan WebGL di browser.

## Rencana verifikasi visual (belum diklaim lulus)
- Desktop 16:9: papan memenuhi area tanpa memotong perimeter; ular, apel, pagar, dan dekorasi terbaca.
- Layar sempit/HP: arena tetap proporsional, HUD dan joystick tidak menutupi jalur penting.
- Tema taman dan salju: pergantian sebelum mulai membangun ulang dekorasi tanpa mengubah aturan.
- Interaksi: mulai, belok, makan apel, kuis benar/salah, tumbuh, tabrakan, pause, lanjut, restart.
- WebGL/CDN gagal: pesan fallback terlihat dan tidak ada render loop yang berjalan setengah jadi.
- Periksa console untuk exception dan warning resource lifecycle.

## Risiko dan batas
- Three.js masih diambil dari CDN r128 seperti versi live; akses internet tetap diperlukan.
- Source-level tests tidak dapat membuktikan kualitas artistik, framing kamera aktual, performa GPU, atau sentuhan pada perangkat nyata.
- Batch ini sudah dirilis ke Production setelah seluruh gerbang CI main lulus.
- Uji visual browser/WebGL desktop dan HP tetap pending; status deploy tidak mengubah batas verifikasi visual tersebut.

## Referensi teknis
- Three.js creating a scene: https://threejs.org/manual/pages/creating-a-scene.html
- Three.js cleanup / dispose: https://threejs.org/manual/en/cleanup.html
- Three.js WebGLRenderer: https://threejs.org/docs/#api/en/renderers/WebGLRenderer
- Three.js responsive rendering: https://threejs.org/manual/#en/responsive

## File
- public/games/serpentine-3d.html
- public/games/serpentine-3d-core.mjs
- scripts/serpentine-3d.test.mjs

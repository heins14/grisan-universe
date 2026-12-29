# Batch #170 — Serpentine 3D: Konsistensi Hasil Kuis

Tanggal: 29 Desember 2026
Status: PR #169 merged ke main dengan commit `409a59153bc471a0c6e3587b3f66ce66b4323af8`. CI PR #1334 dan main CI #1335 SUCCESS. Putaran awal #1331 gagal karena assertion lama yang mencari pola implementasi sebelum refaktor; tes diperbarui agar memeriksa helper baru yang dipakai runtime, lalu semua gerbang lulus.

## Tujuan
Memastikan aturan jawaban kuis benar/salah hanya memiliki satu implementasi yang bisa diuji langsung, sehingga hasil skor dan pertumbuhan ular tidak bergantung pada duplikasi logika di HTML.

## Perubahan
- Menambahkan `resolveAnswerOutcome` pada `public/games/serpentine-3d-core.mjs`.
- Runtime `public/games/serpentine-3d.html` menggunakan helper yang sama.
- Memperluas `scripts/serpentine-3d.test.mjs` untuk jawaban benar/salah, batas kecepatan, normalisasi state malformed, dan hubungan runtime dengan helper.

## Alur yang dipertahankan
- Jawaban benar: +10 poin, satu pertumbuhan segmen pada langkah berikutnya, indeks soal maju, kecepatan meningkat bertahap dengan batas 0,12 detik.
- Jawaban salah: tidak menambah poin/panjang dan tidak memajukan indeks soal; permainan lanjut ke apel berikutnya.
- Restart, gerakan, kontrol keyboard/joystick, collision, tema taman/salju, rekor lokal, dan integrasi Hub tidak diubah.

## Batas perubahan
Tidak ada perubahan API, backend, database, Supabase, room protocol, atau dependency.

## Verifikasi
- Unit tests baru ditambahkan. CI PR [#1334](https://github.com/heins14/grisan-universe/actions/runs/52420529358) dan main CI [#1335](https://github.com/heins14/grisan-universe/actions/runs/52420642054) SUCCESS: Content Pack tests, game core/room protocol/regression tests, validator, TypeScript, dan Production build lulus.
- Code Archive #1891: artifact `18102512266`, 982.675 byte, SHA-256 `679b6d2368f4c006d7d178a44eb66d47ab4deb61da6b4ca7adc5f30f811bd898`, retensi sampai 29 Maret 2027. [Run arsip](https://github.com/heins14/grisan-universe/actions/runs/52420642134).
- Vercel tidak menunjukkan deployment untuk merge commit ini. Uji browser/WebGL desktop dan HP belum dilakukan dan tidak diklaim lulus.

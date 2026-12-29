# Batch #168 — Pengaman Sintaks Game HTML Mandiri

Tanggal: 2026-12-29

## Alasan
Audit batch #167 menemukan bahwa pemeriksaan source berbasis regex dapat lulus walaupun inline JavaScript di dalam file HTML memiliki pemisah baris yang salah dan gagal diparse browser. Tantangan Ingatan kini memiliki pemeriksaan sintaks langsung; audit menunjukkan game HTML mandiri Tarik Tambang 3D belum memiliki perlindungan setara.

## Perubahan
- Menambahkan tes yang mengambil inline ES module dari `public/games/tarik-tambang-3d.html`.
- Tes menjalankan parser JavaScript Node.js dalam mode module (`--input-type=module --check`).
- Tes memverifikasi source HTML yang benar-benar menjadi script browser, bukan hanya keberadaan kata kunci atau potongan regex.
- Tidak mengubah HTML runtime, aturan permainan, bank soal, UI, backend, database, Supabase, atau integrasi hasil.

## Alur permainan yang tetap
Mulai → rebut tombol → jawab soal → kesempatan rebutan lawan bila salah → pergeseran tali → ronde berikutnya → kemenangan. Pengujian core yang sudah ada tetap memeriksa aturan tersebut; tes baru menambah gerbang sintaks pada modul yang benar-benar dijalankan browser.

## Verifikasi kode
- GitHub Actions [CI #1327](https://github.com/heins14/grisan-universe/actions/runs/52419090997) — **SUCCESS**.
- Content Pack tests lulus.
- Game core, room protocol, dan seluruh regression tests lulus, termasuk parser inline module baru.
- Validate Content Packs lulus.
- TypeScript check lulus.
- Production build lulus.
- PR [#166](https://github.com/heins14/grisan-universe/pull/166) squash-merged ke `main`.
- Merge commit: `d12e6f7431c2d39cea7035e9670951819a7f9390`.
- Uji browser/perangkat nyata belum dilakukan dan tidak diklaim.

## Arsip
- Catatan batch ini: `docs/BATCH_168_STANDALONE_GAME_SCRIPT_SYNTAX_2026-12-29.md`.
- Source tes dan catatan batch masuk riwayat Git main.
- Workflow Code Archive akan menghasilkan snapshot source untuk commit dokumentasi final setelah sinkronisasi changelog/known issues selesai. Artifact dan SHA-256 hanya dicatat setelah diverifikasi.

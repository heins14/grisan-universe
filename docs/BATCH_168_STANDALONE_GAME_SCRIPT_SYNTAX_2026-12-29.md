# Batch #168 — Pengaman Sintaks Game HTML Mandiri

Tanggal: 2026-12-29

## Alasan
Audit batch #167 menemukan bahwa pemeriksaan source berbasis regex dapat lulus walaupun inline JavaScript di dalam file HTML memiliki pemisah baris yang salah dan gagal diparse browser. Tantangan Ingatan kini memiliki pemeriksaan sintaks langsung; audit menunjukkan game HTML mandiri Tarik Tambang 3D belum memiliki perlindungan setara.

## Perubahan
- Menambahkan tes yang mengambil inline ES module dari `public/games/tarik-tambang-3d.html`.
- Tes menjalankan parser JavaScript Node.js dalam mode module (`--input-type=module --check`).
- Tidak mengubah HTML runtime, aturan permainan, bank soal, UI, backend, database, Supabase, atau integrasi hasil.

## Alur permainan yang tetap
Mulai → rebut tombol → jawab soal → kesempatan rebutan lawan bila salah → pergeseran tali → ronde berikutnya → kemenangan. Pengujian core yang sudah ada tetap memeriksa aturan tersebut; tes baru menambah gerbang sintaks pada modul yang benar-benar dijalankan browser.

## Verifikasi
- CI terbaru menjadi gerbang sebelum merge: tes game core/regresi, validasi Content Packs, TypeScript, dan Production build.
- Tes baru harus gagal jika inline module tidak dapat diparse.
- Uji browser/perangkat nyata belum dilakukan dan tidak diklaim.

## Arsip
Source test dan catatan batch ini disimpan bersama di branch/PR. Setelah CI lulus dan merge, catatan akan disinkronkan ke changelog dan arsip source resmi akan dibuat melalui workflow repository.

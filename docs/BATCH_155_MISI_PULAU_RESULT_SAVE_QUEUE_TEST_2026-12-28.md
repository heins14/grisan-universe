# Batch #155 — Misi Pulau: regresi antrean penyimpanan hasil

Tanggal: 2026-12-28

## Fokus audit

Melanjutkan audit lifecycle setelah Batch #151 dan #154: memastikan penyimpanan hasil tidak hilang ketika sesi selesai berurutan dan request hasil sebelumnya masih berjalan. Perubahan ini tidak mengubah alur permainan, aturan skor, penyimpanan Supabase, atau perilaku pemain.

## Temuan dan cakupan

- Helper `shouldQueueMissionResultSave` menentukan apakah run terbaru yang sudah selesai perlu dicoba setelah request run sebelumnya selesai.
- Sebelumnya, lifecycle test memeriksa sebagian alur hasil melalui source dan SQL, tetapi belum menguji langsung keputusan helper antrean.
- Ditambahkan pengujian unit untuk empat kondisi penting: run baru yang selesai harus masuk antrean; run yang sama dengan request aktif tidak boleh diduplikasi; hasil yang sudah tersimpan tidak boleh diantrekan lagi; run yang belum selesai atau tidak ada tidak boleh masuk antrean.

## File

- `scripts/misi-pulau-lifecycle.test.mjs`
- Tidak ada perubahan runtime atau database.

## Verifikasi

- PR #154 CI run #1286 berhasil: Content Pack tests, game/core/room regression tests, validasi Content Packs, TypeScript, dan production build seluruhnya sukses.
- PR #154 squash-merged ke main sebagai `4a0d8ddd7b1b3d5c17f0634a761f201207951b53`.
- Code Archive workflow #1842 (run ID `52303681963`) untuk merge commit tersebut sudah terpicu dan masih queued saat dokumentasi diperbarui; artifact belum tersedia, jadi belum ada SHA arsip yang bisa dicatat.
- Tidak ada deployment Production yang cocok dengan merge SHA Batch #155 saat diperiksa.
- Tidak mengklaim pengujian browser, offline/online, atau perangkat nyata.

## Riwayat dasar

- Batch #151: local resume, retry checkpoint, dan tunda soal.
- Batch #154: cegah inferensi aktivitas selesai dari jumlah soal.
- Batch #154 merge: `ee01e661872136c8162d4d01b280b69c00a6e025`.
- Post-merge CI #1285 berhasil untuk commit Batch #154.
- Code Archive artifact Batch #154: `18049433592`, 933,096 bytes, SHA-256 `1a643f750ff71a19f5550a5108bd02b41efc839f4371eefbee1cb294cce01f54`.
- Dokumentasi main terbaru sebelum batch ini: `6854055f6a5531cd35bd3b1bf647cbd7fad48bb0`; Code Archive artifact `18049439034`, SHA-256 `66e3779455f27b2113fed58213920e8cadb6f07845d549a7901e16228b65a012`.

## Batas verifikasi

- Deployment Production untuk merge Batch #154 belum ditemukan pada pemeriksaan SHA yang tepat; tidak diklaim tayang.
- Uji browser reload, pemulihan offline/online, dan perangkat fisik tetap terbuka.

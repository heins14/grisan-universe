# Batch #212 — Legenda Pecahan 3D: penyesuaian kontrol mobile

Tanggal: 2 Januari 2027

## Tujuan
Mengurangi dominasi ukuran virtual joystick dan tombol aksi pada layar HP serta memindahkan tombol speaker agar tidak mengganggu area kontrol kanan bawah.

## Batas perubahan
Hanya presentasi kontrol HUD:
- Area joystick mobile diperkecil dari 128px menjadi 96px; knob dari 48px menjadi 36px.
- Cluster aksi mobile diperkecil dari 192px menjadi 144px.
- Tombol Recall, Skill 1, Skill 2, Ultimate, dan Serang diperkecil pada breakpoint mobile.
- Ukuran desktop/tablet pada breakpoint sm ke atas dipertahankan.
- Tombol suara (speaker/mute) dipindahkan dari baris HUD kanan atas ke sisi kanan tengah layar, jauh dari cluster tombol aksi kanan bawah.
- Ukuran ikon tombol disesuaikan agar proporsional dengan tombol mobile.

## Yang tidak diubah
- Tidak mengubah logika joystick, perhitungan arah, pointer/touch event, keyboard, skill, serangan, cooldown, damage, AI, hero, kamera, map, kuis, multiplayer, audio engine, pause, maupun hasil.
- Tidak mengubah alur permainan, data, penyimpanan, adapter room, dan integrasi Universe.
- Tidak mengubah aset atau mekanik game selain kelas ukuran/posisi elemen HUD yang disebutkan.

## Verifikasi yang wajib
1. Pastikan perubahan source hanya menyentuh markup/class presentasi kontrol di `public/games/legenda-pecahan-3d.html`.
2. Periksa tidak ada perubahan pada handler `btn-mute`, joystick event listeners, atau fungsi aksi.
3. Jalankan seluruh game/regression tests, Content Pack validation, TypeScript, production build, Supabase Functions CI, dan Database Migration CI.
4. Uji source-preservation agar perubahan tidak mengubah aturan game dan adapter hasil.
5. Setelah merge, verifikasi deployment production dan asset HTML mendapat HTTP 200.
6. Buat code archive final dan catat artifact serta SHA-256 di dokumen ini.

## Status
- Implementasi awal selesai pada branch `fix/legenda-pecahan-3d-mobile-controls-batch-212`.
- Commit presentasi: `adf4546aac9dbaebb2ec4f059ba453a20006bac0`.
- CI pertama menemukan satu tes lama yang mengharuskan file Legenda selalu byte-for-byte identik dengan unggahan awal. Karena perubahan HUD mobile ini memang diminta secara eksplisit, tes diperbarui agar mengizinkan hanya blok HUD berbeda, sementara seluruh bagian di luar HUD dan seluruh blok script harus tetap identik.
- Perbaikan tes preservation: `scripts/aethelgard-legenda-3d.test.mjs`.
- CI ulang untuk commit tes terbaru: menunggu pemicu/hasil GitHub Actions; belum dinyatakan lulus.
- Verifikasi deployment: menunggu CI lulus.
- Arsip final: menunggu workflow arsip berhasil.

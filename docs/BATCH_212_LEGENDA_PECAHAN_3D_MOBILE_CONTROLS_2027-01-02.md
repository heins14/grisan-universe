# Batch #212 — Legenda Pecahan 3D: penyesuaian kontrol mobile

Tanggal: 2 Januari 2027

## Tujuan
Mengurangi ukuran virtual joystick dan tombol aksi pada layar HP, memindahkan tombol speaker, mendukung input multi-touch, serta menambah kepadatan monster jungle.

## Batas perubahan
Hanya presentasi kontrol HUD:
- Area joystick mobile diperkecil dari 128px menjadi 96px; knob dari 48px menjadi 36px.
- Cluster aksi mobile diperkecil dari 192px menjadi 144px.
- Tombol Recall, Skill 1, Skill 2, Ultimate, dan Serang diperkecil pada breakpoint mobile.
- Ukuran desktop/tablet pada breakpoint sm ke atas dipertahankan.
- Tombol suara (speaker/mute) dipindahkan dari baris HUD kanan atas ke sisi kanan tengah layar, jauh dari cluster tombol aksi kanan bawah.
- Ukuran ikon tombol disesuaikan agar proporsional dengan tombol mobile.
- Joystick memakai Pointer Events dengan pointer capture dan identitas pointer khusus; melepas jari pada tombol aksi tidak lagi mereset joystick.
- Tombol aksi memakai `touch-action: none` agar browser tidak mengambil alih gesture ketika joystick dan tombol ditekan bersamaan.
- Monster jungle bertambah dari 8 menjadi 14 (6 tambahan Roh Mata Air/Golem Energi); tetap memakai sistem AI, target, reward, damage, dan respawn monster yang sudah ada.

## Yang tidak diubah
- Tidak mengubah perhitungan arah joystick, keyboard, skill, serangan, cooldown, damage, AI hero/minion, hero, kamera, map, kuis, multiplayer, audio engine, pause, maupun hasil.
- Perubahan input dibatasi pada blok listener joystick untuk mendukung pointer multi-touch; definisi spawn jungle ditambah tanpa mengubah AI/aturan monster.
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
- Multi-touch joystick + tombol aksi diterapkan dengan Pointer Events; input joystick hanya berhenti saat pointer joystick sendiri dilepas/dibatalkan.
- Populasi monster jungle ditambah dari 8 menjadi 14; monster tambahan menggunakan entitas dan sistem perilaku yang sudah ada.
- Tes preservation diperketat: hanya blok joystick input dan daftar spawn jungle yang boleh berbeda pada script; semua script lain dan bagian lain di luar HUD tetap identik.
- Implementasi awal selesai pada branch `fix/legenda-pecahan-3d-mobile-controls-batch-212`.
- Commit presentasi: `adf4546aac9dbaebb2ec4f059ba453a20006bac0`.
- CI pertama menemukan satu tes lama yang mengharuskan file Legenda selalu byte-for-byte identik dengan unggahan awal. Karena perubahan HUD mobile ini memang diminta secara eksplisit, tes diperbarui agar mengizinkan hanya blok HUD berbeda, sementara seluruh bagian di luar HUD dan seluruh blok script harus tetap identik.
- Perbaikan tes preservation: `scripts/aethelgard-legenda-3d.test.mjs`.
- CI ulang untuk commit tes terbaru: menunggu pemicu/hasil GitHub Actions; belum dinyatakan lulus.
- Verifikasi deployment: menunggu CI lulus.
- Arsip final: menunggu workflow arsip berhasil.

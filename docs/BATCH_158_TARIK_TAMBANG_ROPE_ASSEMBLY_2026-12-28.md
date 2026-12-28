# Batch #158 — Tarik Tambang 3D: Rope Assembly and Diorama Alignment

Tanggal: 2026-12-28

## Temuan audit setelah Batch #157
Audit source menemukan satu masalah sinkronisasi visual: penanda tengah dan tali utama bergerak mengikuti skor, tetapi silinder penguat dan cincin lilitan masih tertinggal di posisi awal. Ini membuat tali terlihat seperti bagian-bagiannya terlepas saat tim menariknya. Bingkai jendela sekolah juga berada di belakang panel kaca dari sudut kamera.

## Perbaikan
- Satukan silinder penguat, inti tali, dan seluruh cincin lilitan dalam satu `THREE.Group` bernama `ropeAssembly`.
- Gerakkan `ropeAssembly` dan penanda tengah dengan nilai `ropeX` yang sama agar semua bagian tali selalu sejajar.
- Tambahkan satu pedestal silinder solid di bawah halaman miniatur dan rapikan ukuran bidang rumput agar komposisi diorama menyatu.
- Pindahkan bingkai jendela ke sisi kamera agar bingkai terlihat di depan kaca.
- Ubah pola warna lilitan menjadi selang-seling yang deterministik dan tidak bergantung pada modulo negatif pecahan.

## Perbaikan kompatibilitas rendering setelah temuan layar hitam
- Audit menemukan `THREE.CapsuleGeometry` dipakai oleh karakter, sedangkan halaman memuat Three.js r128 yang tidak menyediakan geometri tersebut. Ini dapat menghentikan `init()` sebelum loop render dimulai, sehingga HUD tampil tetapi arena tetap hitam.
- Ganti geometri badan dan lengan ke `THREE.CylinderGeometry`, API yang tersedia pada r128; bentuk karakter tetap bergaya miniatur sekolah.
- Tambahkan regression test yang memastikan geometri yang tidak kompatibel tidak digunakan lagi.

## Mekanik yang dipertahankan
- Buzzer dua tim, kuis, kesempatan steal, skor tarikan, batas kemenangan, restart, serta tombol keyboard A/L tidak diubah.
- Tidak ada request backend, polling, atau perubahan skema Supabase.
- Game tetap berjalan sebagai halaman HTML 3D mandiri di katalog Grisan.

## Pengujian
- Menambahkan tes regresi untuk memastikan seluruh komponen tali berada dalam satu assembly dan menggunakan koordinat gerak yang sama dengan marker.
- Menambahkan tes untuk pedestal diorama tunggal dan posisi bingkai jendela.
- Menambahkan tes kompatibilitas geometri karakter terhadap Three.js r128.
- CI lengkap, TypeScript, validasi konten, dan production build akan dijalankan melalui GitHub Actions.
- Pengujian source-level tidak menggantikan visual E2E pada browser desktop/HP; pengujian perangkat fisik belum dilakukan.

## Status
- PR #157 merged to `main` as commit `1a8ab0b7bc93acdaabcc237ae7630409e86ac7dc`.
- GitHub Actions CI #1295 passed: content pack tests, game/room/regression tests, content validation, TypeScript, and production build.
- Production deployment `dpl_6NaBNLpX8tt5c54fieKQnTqsXqxW` reached `READY` from commit `218ff70137efc06ea74a5acfe1c0ae0445ffc985`; alias `mini-universe.vercel.app` is assigned.
- Production URL: `https://mini-universe.vercel.app/games/tarik-tambang-3d.html`.
- Physical browser/HP visual E2E remains pending; deployment READY does not prove the 3D canvas renders correctly in a real browser.
- Archive record: source, tests, and this report are preserved in Git at the merge and documentation commits. CI run #1295 currently exposes no downloadable workflow artifact, so a separate ZIP + SHA-256 archive is not claimed.

# Batch #185 — Misi Pulau Graphics Quality & Touch Camera
Tanggal: 2026-12-29

## Tujuan
Mengurangi beban rendering default Misi Pulau dan memberi pemain kendali kualitas grafis, tanpa mengubah alur misi, checkpoint, aktivitas, skor, penyimpanan, atau multiplayer.

## Perubahan
- Preset Normal (default), Tinggi, Maksimal, dan Kustom.
- Default Normal: WebGL antialias off, pixel ratio 1x, tanpa fog, bump/noise texture pada tanah, kilau air, dekorasi tambahan, dan pencahayaan ekstra.
- Tinggi/Maksimal mengaktifkan kombinasi detail, tekstur, fog, water glint, dan warm lighting; pixel ratio dibatasi 1.25x/1.5x.
- Toggle Kustom untuk detail lingkungan, tekstur/bump, fog, water glint, dan warm lighting.
- Preferensi grafis disimpan di localStorage key `misi-pulau-graphics-v1`; tidak menambah request atau write Supabase.
- Kamera sentuh: satu jari mengorbit horizontal dan mengatur sudut vertikal; dua jari pinch mengatur jarak kamera. Joystick tetap menjadi kontrol gerak.
- Kontrol keyboard, tap-to-move, pause, dan misi tetap dipertahankan.

## Pengujian otomatis
- PR #185 CI run 52512743365: SUCCESS.
- Main CI run 52512927495: SUCCESS.
- Content Pack tests: 4/4.
- Game/core/room/regression: 426/426, 0 gagal.
- TypeScript check: SUCCESS.
- Production build: SUCCESS.
- Regression tests diperbarui untuk memastikan default ringan, preset, penyimpanan preferensi, dan pengaktifan efek.

## Merge dan arsip
- PR: https://github.com/heins14/grisan-universe/pull/185
- Merge commit: `3552b99ee7acd5c93d62b84cf87bccebdfdaaf27`
- Code Archive workflow #1969, run `52512927538`: SUCCESS.
- Artifact ID: `18141930079`
- Ukuran: 1,049,155 bytes.
- SHA-256: `b469b42c5cb3f1beb5816e6b6406869f4b912815c59b9d0627b719772eab2f3d`
- Retensi hingga 2027-03-29.

## Batasan / QA
- Pengujian CI dan build terverifikasi; uji visual WebGL di perangkat Android/iOS fisik belum dilakukan.
- Efek yang tersedia saat ini adalah detail lingkungan, tekstur/bump tanah, fog, kilau air sederhana, dan warm lighting. Shadow map dinamis, SSAO, planar reflection, bloom, dan full post-processing belum tersedia dan tidak ditampilkan sebagai toggle aktif.
- Preset Maksimal dibatasi pixel ratio 1.5x agar tidak membiarkan resolusi mengikuti DPR tinggi tanpa batas.
- Performa aktual dapat berbeda menurut GPU, browser, resolusi layar, dan thermal throttling perangkat.

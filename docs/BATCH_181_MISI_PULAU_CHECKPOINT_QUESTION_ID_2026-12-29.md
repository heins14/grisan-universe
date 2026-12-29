# Batch #181 — Misi Pulau: perbaiki kontrak ID soal checkpoint (29 Desember 2026)

## Bukti produksi
- Log Supabase Production pada 29 Desember 2026 sekitar 12.13 WIB dan 12.32 WIB mencatat RPC `save_misi_pulau_checkpoint` gagal HTTP 400 dengan exception `invalid_checkpoint_questions`.
- RPC `get_misi_pulau_checkpoint` pada sesi yang sama merespons HTTP 200; log tidak menunjukkan kegagalan autentikasi.
- Kode pembuat soal sebelumnya menghasilkan ID `soal-1` sampai `soal-20`, sedangkan validator restore solo/room dan fungsi SQL checkpoint mensyaratkan format dua digit `soal-01` sampai `soal-20`.
- Ketidaksesuaian ini menjelaskan kegagalan ketika jawaban benar mencapai milestone simpan. Jawaban salah sendiri hanya menambah `wrongAnswers`; tidak memicu RPC milestone.

## Perbaikan
- Normalisasi ID soal yang dibuat menjadi dua digit, konsisten dengan validator solo, validator room, dan kontrak SQL yang sudah ada.
- Tidak mengubah migration, database, RPC, RLS, payload checkpoint, cadence simpan, atau perhitungan skor.
- Tambah regresi yang menjalankan lima siklus jawaban salah lalu benar, lalu memastikan ID checkpoint yang terkumpul semuanya diterima pola validasi SQL.
- Batch #180 diverifikasi: Main CI run `52457051315` SUCCESS; Code Archive run `52457051358` SUCCESS, artifact `18117269175`, 1,038,529 byte, SHA-256 `83fc259b1e0e6f86e125da7124da3e2d275664f69c445140d66f6adbbea34ac8`, retensi sampai 29 Maret 2027.

## Verifikasi dan batas
- PR CI dan Main CI wajib lulus: game/regression, Content Pack, validator, TypeScript, dan Production build.
- Perbaikan ini tidak mengklaim sudah dideploy ke Vercel sebelum deployment Production diperiksa.
- Browser/WebGL/HP fisik dan konfirmasi langsung bahwa checkpoint akun kembali tersimpan tetap perlu diuji setelah rilis.

## Hasil rilis dan verifikasi — 29 Desember 2026
- Fungsi RPC Production diperiksa secara read-only melalui `pg_get_functiondef`; regex aktif hanya menerima `soal-01` hingga `soal-20`, sesuai dengan error log `invalid_checkpoint_questions`.
- PR [#180](https://github.com/heins14/grisan-universe/pull/180) merged ke `main`, commit `c872f0de3a366d4e012dde124372a0a2fec5fa84`.
- PR CI [#52457524991](https://github.com/heins14/grisan-universe/actions/runs/52457524991) SUCCESS dan Main CI [#52457644737](https://github.com/heins14/grisan-universe/actions/runs/52457644737) SUCCESS. Content Pack tests, game/core/regression tests, Content Pack validation, TypeScript, dan Production build lulus.
- Code Archive run `52457644646` SUCCESS; artifact `18117883717`, 1,039,767 byte, SHA-256 `4b26452514eece5f34476a7ac2d84152e5615f10fb6b73f2ee3fdfcd39524d59`, retensi sampai 29 Maret 2027.
- Vercel Production READY: deployment `dpl_21CJMn34AyYTA9eaW9pNJbnE4e9n`, source commit sama, alias `https://mini-universe.vercel.app`, `aliasError=null`.
- Smoke check HTTP untuk homepage dan `/games/misi-pulau` keduanya 200 OK. Ini memverifikasi respons halaman, bukan interaksi browser atau penyimpanan RPC.
- Tidak ada migration/database change; penyebab berada pada format ID runtime. Konfirmasi langsung bahwa checkpoint akun tersimpan pada sesi pemain setelah rilis masih perlu dilakukan. QA WebGL/HP fisik juga tetap pending.

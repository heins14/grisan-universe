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

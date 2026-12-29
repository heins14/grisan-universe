# Batch #183 — Misi Pulau bounded result saving

Tanggal: 29 Desember 2026

## Temuan
Pencatatan hasil solo memanggil RPC `record_misi_pulau_result` tanpa batas waktu. Jika koneksi menggantung tanpa resolve/reject, indikator penyimpanan tetap aktif dan pemain tidak mendapat jalur retry yang jelas sampai permintaan selesai.

## Perbaikan
- Tambahkan helper `withMissionResultTimeout` yang membatasi operasi jaringan dan selalu membersihkan timer setelah selesai.
- RPC hasil akhir Misi Pulau dibatasi 8 detik. Timeout mengembalikan alur ke UI error yang sudah menyediakan tombol **COBA SIMPAN LAGI**; pemain tidak perlu mengulang petualangan.
- Terapkan helper yang sama untuk timeout profil (2 detik) dan paket soal (2,5 detik), tanpa mengubah fallback yang sudah ada.
- RPC yang terlambat selesai mungkin tetap diproses server; retry menggunakan run ID yang sama dan pencatatan hasil bersifat idempoten melalui constraint unik pemain/run.
- Tidak ada perubahan pada gameplay, aturan skor, frekuensi simpan progres lokal, database, Supabase schema, atau Realtime.

## Pengujian otomatis
- Timeout promise yang tidak pernah selesai menghasilkan batas waktu.
- Respons sukses tetap diteruskan.
- Error RPC tetap diteruskan ke handler retry.
- Regression test memastikan RPC solo memiliki batas 8 detik dan retry tidak membuat pemain mengulang run.
- PR #183 merged ke `main`; merge commit `8ee9dd1db7c6788eafcfbde63f0016efdf475c2b`.
- PR CI #1388 / run `52506575061`: SUCCESS; Content Pack 4/4 dan game/regression 425/425, tanpa gagal; TypeScript dan Production build lulus.
- Main CI #1389 / run `52506713160`: SUCCESS; Content Pack 4/4 dan game/regression 425/425, tanpa gagal; TypeScript dan Production build lulus.
- Code Archive #1960 / run `52506713313`: SUCCESS; artifact `18136889751`, 1.044.784 byte, SHA-256 `f75492fb001f8b54c88cd628614fb1b3ef7368cb0475e832b7019ac5a984d23a`, retensi sampai 29 Maret 2027.
- Production deployment `dpl_Ewxv4ULhjQLdWn7iXiTnHn9NKS4i` dari commit yang sama READY; alias `https://mini-universe.vercel.app` aktif.

## Batas verifikasi
Tes otomatis memvalidasi alur timeout dan retry pada kode. Kondisi jaringan nyata yang terputus/latensi tinggi dan QA browser/WebGL/HP fisik tetap perlu pengujian perangkat.

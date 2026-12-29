# Batch #181 — Misi Pulau: gameplay local-first tanpa checkpoint RPC (29 Desember 2026)

## Temuan
- Solo gameplay masih memanggil `save_misi_pulau_checkpoint` setiap lima jawaban benar dan memanggil `get_misi_pulau_checkpoint` saat startup.
- RPC checkpoint berada di jalur progres, padahal progres lengkap sudah memiliki snapshot lokal. Latensi/kegagalan jaringan dapat menambah antrean dan memberi kesan permainan tertahan.
- Lookup profil dan paket soal eksternal juga tidak perlu menahan permainan tanpa batas.

## Perubahan
- Hapus pembacaan dan penulisan RPC checkpoint dari solo gameplay. Snapshot progres lokal menjadi sumber pemulihan sesi solo.
- Jawaban, aktivitas, dan jeda tetap dicadangkan ke localStorage/sessionStorage; gerakan dan tantangan tidak menunggu jaringan.
- Gunakan sesi Supabase lokal untuk identitas pemain; lookup profil dibatasi 2 detik dan paket TKA dibatasi 2,5 detik. Jika lookup opsional lambat, permainan memakai nama/avatar default dan soal bawaan.
- RPC `record_misi_pulau_result` tetap dipertahankan hanya setelah misi selesai, dengan retry manual jika hasil gagal tersimpan. Poin akun tetap memerlukan validasi server.
- Status “menyimpan” kini mengikuti permintaan penyimpanan hasil akhir, bukan checkpoint saat bermain.
- Tidak mengubah aturan 20 soal, tiga aktivitas, skor, gerakan 3D, multiplayer, atau Grisan Circuit.

## Pengujian
- Regression test mengunci bahwa solo-client tidak lagi memanggil `get_misi_pulau_checkpoint`, `save_misi_pulau_checkpoint`, atau callback checkpoint; pemulihan tetap membaca snapshot lokal.
- CI PR, test suite, TypeScript, Production build, dan Code Archive harus lulus sebelum merge/rilis.

## Batas verifikasi
- Snapshot lokal hanya tersedia pada browser/perangkat yang sama dan dapat hilang jika data situs dibersihkan. Sinkronisasi akun untuk pemulihan lintas perangkat sengaja tidak menjadi prasyarat gameplay.
- Penyimpanan hasil akhir dan poin akun tetap membutuhkan koneksi. Kegagalan penyimpanan hasil tidak boleh mengunci permainan atau memaksa pengulangan misi.
- Production deployment Vercel `dpl_9LiZrazz74m6VYXipWNMnhzZfPnN` sedang dibangun; status READY dan alias produksi harus diverifikasi sebelum dinyatakan aktif.
- Uji WebGL dan HP fisik masih diperlukan; CI bukan pengganti QA perangkat nyata.

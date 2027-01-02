# Batch #230 — Sinkronisasi tes avatar dan validasi dua kaki

Tanggal: 2 Januari 2027  
Basis: Batch #229 — koreksi orientasi dinding rambut samping.  
Ruang lingkup: perbaikan tes otomatis avatar agar mencerminkan geometri aktual; tidak mengubah bentuk model produksi.

## Temuan CI Batch #229

Pemeriksaan workflow menemukan dua kegagalan tes yang sebelumnya menghentikan pipeline sebelum TypeScript dan production build:

1. Tes Avatar Studio masih mencari komentar lama tentang posisi panel samping. Implementasi sudah memakai orientasi dinding kiri/kanan yang baru. Assertion diselaraskan dengan komentar/kontrak implementasi saat ini.
2. Tes geometri sepatu mengharapkan empat mesh total, padahal model membuat empat bagian untuk masing-masing kaki. Tes sekarang memeriksa delapan mesh: setiap bagian (main, toe, heel/back, sole) harus ada tepat dua kali, dan seluruhnya memakai warna yang dipilih.

## Perubahan

- `scripts/avatar-model.geometry.test.mjs`: verifikasi empat bagian sepatu pada kedua kaki tanpa mengurangi pemeriksaan warna dan posisi heel/toe.
- `scripts/avatar-studio.test.mjs`: hapus ketergantungan pada frasa komentar lama; pastikan kontrak orientasi dinding samping yang baru tetap diuji.
- Tidak mengubah `avatar-model.ts`, data avatar tersimpan, validasi server, gameplay, room, ataupun sistem poin.

## Verifikasi

Perbaikan dikirim ke branch `main`. Verifikasi GitHub Actions pada commit `4002dfa8c81306834ccca9ac60badb294be904f2` selesai dengan status sukses: Mini Universe CI run `53303655080` dan Code Archive run `53303655107`. Seluruh langkah CI lulus, termasuk tes Content Pack, core game/room protocol/regression, avatar geometry, validasi Content Packs, TypeScript, dan production build. Arsip commit `0943901547b1dc39c59c903653ad07015ab95484` juga memicu Code Archive run `53303665800` yang sukses. Setelah itu tetap perlu cek deployment Production dan peninjauan visual browser pada tampak depan, kiri, kanan, dan belakang.

## Batasan dan tindak lanjut

Tes geometri otomatis membuktikan struktur mesh, jumlah bagian, warna, dan relasi posisi. Tes tersebut tidak menggantikan pemeriksaan render WebGL di browser. Batch ini sengaja memperbaiki akar kegagalan tes tanpa menonaktifkan test gate atau mengubah model untuk sekadar membuat tes hijau.

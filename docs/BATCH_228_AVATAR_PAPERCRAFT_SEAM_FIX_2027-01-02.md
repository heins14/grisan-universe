# Batch #228 — Papercraft avatar seam and footwear consistency

Tanggal: 2 Januari 2027  
Ruang lingkup: model avatar 3D bersama untuk Avatar Studio dan Lounge. Tidak mengubah gameplay, kontrol, sistem room, bank soal, reward, atau alur akun.

## Acuan bentuk

- [Template papercraft 1](https://github.com/heins14/grisan-universe/blob/main/template%20papercraft.jpg)
- [Template papercraft 2](https://github.com/heins14/grisan-universe/blob/main/template%20papercraft%202.jpeg)

Model dibangun sebagai voxel/papercraft dengan bidang kepala, rambut, tangan, dan alas kaki yang tetap terbaca saat avatar diputar.

## Temuan dan perbaikan

1. Panel rambut samping sebelumnya berhenti terlalu rendah dibandingkan batas bawah crown/top cap sehingga menyisakan celah visual.
2. Panel rambut belakang dan samping belum selalu memakai lebar serta overlap yang konsisten.
3. Cabang ponytail belum memasang panel belakang yang sama; braids dan undercut belum memakai side panel bersama.
4. Sepatu sebelumnya hanya satu balok utama. Sekarang sepatu tersusun dari main body, heel/back, toe, dan sole dengan material pilihan yang sama sehingga warna tidak berbeda ketika dilihat dari belakang atau bawah.

## Implementasi

- Panel belakang diperlebar dan dibuat sedikit overlap dengan bagian belakang kepala.
- Panel samping kiri/kanan dimulai pada ketinggian crown dan bertumpang tindih dengan panel belakang serta bagian depan samping.
- Semua 14 gaya rambut memasang panel belakang dan panel samping kiri/kanan.
- Sepatu diberi nama bagian terpisah untuk pemeriksaan geometri dan seluruh bagian memakai `shoeColor`.
- Bentuk tangan dan grup animasi lengan tetap dipertahankan.

## Pengujian kode

Perintah: `npm run test:avatar-model`

Cakupan:
- Setiap opsi gaya rambut menghasilkan geometri berbeda.
- Semua gaya rambut memiliki panel belakang dan panel samping kiri/kanan.
- Panel samping overlap dengan tepi crown dan panel belakang overlap dengan kepala.
- Bagian depan, belakang, badan utama, dan sol sepatu memakai warna pilihan yang sama.
- Bentuk tangan tetap berada di dalam grup lengan animasi.

CI juga menjalankan `test:avatar-model` sebagai bagian dari workflow repository. Hasil CI setelah commit harus diperiksa sebelum menyatakan seluruh pemeriksaan lulus.

## Batas verifikasi

Pemeriksaan kode tidak menggantikan pemeriksaan visual WebGL di browser dan pengujian nyata saat avatar diputar 360 derajat. Pemeriksaan tersebut tetap menjadi validasi lanjutan; tidak dijadikan alasan untuk menghentikan pengembangan atau mengklaim sudah lulus sebelum dilakukan.

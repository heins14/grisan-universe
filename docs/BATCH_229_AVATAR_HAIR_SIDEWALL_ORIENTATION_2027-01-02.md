# Batch #229 — Correct side-wall orientation for papercraft hair

Tanggal: 2 Januari 2027  
Acuan visual: `Screenshoot/screnshoot.png` dari laporan pengguna.  
Ruang lingkup: geometri rambut avatar bersama pada Avatar Studio dan Lounge. Tidak mengubah gameplay, akun, room, penyimpanan avatar, atau sistem poin.

## Diagnosis dari screenshot

Model tampak dari sudut samping memperlihatkan panel atas dan panel samping seperti potongan yang berdiri sendiri. Pemeriksaan kode menemukan kesalahan orientasi geometri: panel kiri/kanan sebelumnya dibuat dengan ukuran utama pada sumbu X dan kedalaman kecil pada sumbu Z. Bentuk itu tidak membungkus sisi kepala dari depan ke belakang.

## Perbaikan

- Panel samping kiri/kanan sekarang berupa dinding sisi: tipis pada sumbu X dan membentang sepanjang kedalaman kepala pada sumbu Z.
- Posisi panel mengikuti lebar kepala sehingga tetap menempel untuk variasi bentuk wajah.
- Panel samping overlap dengan crown/top cap, tepi depan kepala, dan panel belakang.
- Panel samping duplikat kecil di depan dihapus karena konstruksi satu dinding sisi sudah mencakup bidang tersebut.
- Panjang rambut tetap ditentukan oleh tiap gaya: pendek, panjang, bob, kepang, dan variasi lain tidak diseragamkan.
- Panel belakang, rambut atas, wajah, tangan, dan konstruksi sepatu tidak diubah pada batch ini.

## Pengujian kode

Tes geometri sekarang memeriksa semua 14 gaya rambut, memastikan:
- setiap gaya memiliki panel belakang serta panel kiri dan kanan;
- rasio kedalaman terhadap ketebalan menunjukkan panel samping benar-benar menghadap sisi kepala;
- panel samping berada pada sisi yang benar;
- panel samping bertumpang tindih dengan crown dan panel belakang.

Tes Avatar Studio juga diperbarui untuk memastikan implementasi memakai dinding samping kiri/kanan yang benar.

## Batas verifikasi

Tes geometri statis dapat membuktikan orientasi dan overlap bounding geometry, tetapi tidak dapat membuktikan kualitas visual WebGL pada setiap sudut kamera. Setelah CI lulus, tetap perlu pemeriksaan visual 360 derajat pada Avatar Studio dan Lounge. Tidak ada klaim bahwa pemeriksaan browser nyata telah dilakukan.

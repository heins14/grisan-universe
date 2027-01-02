# Batch #227 — Papercraft Voxel Avatar and Result/Ledger Consistency

Tanggal: 2 Januari 2027  
PR: #241  
Basis: Batch #226 dan audit hasil game sebelumnya.

## 1. Referensi desain yang diperiksa

Referensi dipakai sebagai prinsip bentuk dan pemisahan bagian, bukan menyalin aset:
- Roblox Creator Hub — [Template files](https://create.roblox.com/docs/art/characters/creating/template-files): menyediakan bentuk kepala Round, Square, dan Muzzle serta template tubuh maskulin/feminin.
- Roblox Creator Hub — [Template head structure](https://create.roblox.com/docs/art/characters/creating/head-objects): memisahkan mesh kepala, mata kiri/kanan, bulu mata, gigi atas/bawah, dan lidah. Ini mendukung pendekatan wajah yang tersusun dari bagian geometri terpisah.
- MC Starter — [Skin Papercraft](https://mcstarter.com/skin-papercraft): menjelaskan figur kertas dengan enam bagian utama yang dilipat menjadi kubus, kepala di atas badan, lengan di samping, kaki di bawah; juga membedakan lengan Classic empat pixel dan Slim tiga pixel.

Implikasi untuk Grisan: gunakan bentuk voxel/kubus yang terbaca dari depan, samping, dan belakang; rambut bukan satu overlay; fitur wajah harus punya mesh sendiri; badan, lengan, tangan, dan kaki punya sambungan serta pivot animasi yang konsisten.

## 2. Avatar — geometri yang benar-benar berubah

### Kepala dan rambut
- Kepala sekarang memakai geometri voxel dengan deformasi vertex berbeda untuk siluet oval, bulat, kotak, dan hati.
- Rambut dibangun sebagai bagian terpisah: panel belakang kepala, strip kiri/kanan/sideburn, volume atas, dan poni.
- Setiap gaya rambut memiliki susunan geometri tersendiri: short, curly, long, spiky, bob, ponytail, bun, afro, mohawk, sidepart, twinbun, braids, undercut, dan wavy.
- Telinga memiliki bidang luar dan detail bagian dalam.

### Wajah
- Mata: round, wide, sleepy, anime; ukuran dan konstruksi mesh berbeda.
- Alis: soft, straight, arched, thick; jumlah segmen, ketebalan, dan tinggi berbeda.
- Hidung: small, button, wide; volume dan lebar berbeda.
- Mulut: smile, grin, neutral, open; bentuk pixel dan dimensi berbeda.
- Ekspresi: happy, calm, excited, curious, serious, surprised; memengaruhi mata, alis, mulut, dan aksen wajah.
- Siluet kepala maskulin/feminin tetap mempertahankan perbedaan proporsi tubuh, tanpa mengunci pilihan bentuk wajah.

### Lengan, tangan, dan badan
- Lengan Classic empat pixel dan Slim tiga pixel mengubah lebar geometri sleeve serta cuff.
- Bentuk tangan: block, mitten, fingers (telapak + empat jari voxel + ibu jari), dan glove.
- Lengan tetap memakai pivot animasi Lounge; jari/telapak menjadi child mesh di pivot yang sama.
- Geometri badan/torso, waist, hips, dan kaki yang sudah ada dipertahankan. Tidak ada perubahan gameplay atau kontrol.
- Thumbnail profil mengikuti siluet wajah, gaya rambut depan, lengan, dan tangan; model 3D bersama tetap dipakai oleh editor Profil dan Lounge.

### Penyimpanan dan kompatibilitas
- Opsi baru ditambahkan ke editor, tipe AvatarConfig, thumbnail, dan allowlist server.
- Konfigurasi lama tetap kompatibel: handStyle default fingers dan armStyle default classic.
- Tidak menambah tabel atau migrasi database; perubahan hanya memperluas JSON avatar_config yang sudah ada.

## 3. Pengujian visual berbasis geometri

Tes baru `scripts/avatar-model.geometry.test.mjs` membangun model Three.js sebenarnya, lalu membandingkan geometri mesh untuk setiap opsi:
- 14 gaya rambut.
- 4 model mata, 4 alis, 3 hidung, 4 mulut, 6 ekspresi, 4 siluet kepala.
- 4 bentuk tangan, 2 model lengan.
- Siluet maskulin/feminin dan keberadaan pivot lengan serta geometri jari.

Hasil runtime geometry test: **11/11 lulus**. Tes sinkronisasi editor/model/server/thumbnail berada di regression suite.

## 4. Konsistensi Poin, Riwayat, dan Hall of Fame

Temuan: total poin di Profil sebelumnya menjumlahkan seluruh season, sementara overall Hall of Fame menjumlahkan ledger pada season aktif. Label yang sama dapat terlihat tidak cocok setelah season berganti.

Perbaikan:
- Angka ringkasan Profil kini memakai jumlah `player_point_events.points_delta` pada season aktif, sama dengan overall Hall of Fame.
- Riwayat aktivitas tetap memuat seluruh season; tidak dipotong ke season aktif.
- `src/types/database.ts` diselaraskan dengan kolom `season_id` dan tabel `universe_seasons` yang sudah ada.
- Tidak mengubah formula reward, ledger, maupun mekanisme reset season.

## 5. Integrasi SQL Circuit dan Misi Pulau

### Grisan Circuit
Disposable SQL integration kini mencakup:
- Solo start dan retry mengembalikan attempt yang sama.
- Pemain dengan Solo attempt aktif tidak dapat masuk/membuat room.
- Room start tidak menggandakan attempt.
- Completion Solo idempotent dan ledger dasar tepat 57 poin untuk 4 benar + 70 BOOST.
- Room kedua menyelesaikan dua attempt, memberi podium +15/+10 sesuai urutan, dan pemanggilan ulang tidak membuat event tambahan.

### Misi Pulau
Disposable SQL integration kini mencakup:
- Hasil Solo dan retry hasil yang sama.
- Checkpoint run baru tetap aman ketika hasil run lama diulang.
- Hasil Room dicatat dengan mode room.
- Retry Room idempotent.
- Ledger aktif season untuk pemain cocok dengan total riwayat hasil dua run (371 + 354 = 725).
- Checkpoint run selesai dibersihkan sesuai run ID dan tidak menghapus run lain.

Workflow `.github/workflows/db-integration.yml` menjalankan semua migration pada Supabase lokal disposable, kemudian mengeksekusi dua skrip SQL. Tidak ada data produksi yang dipakai atau diubah.

## 6. Hasil CI

- GitHub Actions Mini Universe CI run `53297655126`: **success**.
- Regression suite: **577/577 lulus**.
- Content Pack tests: **4/4 lulus**.
- Avatar runtime geometry: **11/11 lulus**.
- Content Pack validation: lulus.
- TypeScript check: lulus.
- Production build: lulus.
- Database lifecycle integration run `53297403502`: **success**; seluruh migration lokal diterapkan dan skrip Circuit serta Misi Pulau selesai tanpa error. Run tersebut memuat versi skrip SQL yang sama; perubahan setelahnya hanya pada model avatar/thumbnail.
- Uji visual langsung di HP/desktop dan multiplayer lintas perangkat belum diklaim.

## 7. Batas perubahan

- Tidak mengubah sumber HTML game, gameplay, kontrol, bank soal, jalur reward, atau mekanik multiplayer.
- Referensi papercraft dipakai untuk struktur voxel dan proporsi pixel, bukan untuk meniru aset pihak lain.
- Fokus berikutnya tetap pada pengujian konsistensi hasil game, ledger, riwayat, dan Hall of Fame pada perubahan baru; jangan mengulang audit yang sudah lulus tanpa temuan baru.

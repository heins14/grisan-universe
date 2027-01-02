# Batch #225 — Avatar 3D: siluet, rambut multi-sisi, dan pakaian bawahan

Tanggal: 2 Januari 2027
Basis: audit komponen avatar profil, model 3D bersama, thumbnail, dan penyimpanan profil.

## Temuan audit awal

1. Pilihan Maskulin/Feminin sebelumnya hanya mengubah lebar torso dan sedikit posisi lengan. Proporsi kepala, pinggang, pinggul, dan keseluruhan siluet hampir identik.
2. Rambut sebagian besar dibangun sebagai balok di atas kepala. Model belum membentuk panel belakang dan detail sisi kiri/kanan yang konsisten; telinga juga belum dimodelkan sebagai bagian karakter.
3. Kaki memiliki celah dengan torso: ujung atas mesh celana lebih rendah daripada batas bawah torso. Tidak ada sambungan pinggul yang menyatukan keduanya.
4. Editor hanya punya warna bawahan, belum ada kategori model bawahan. Validasi server juga harus diperbarui agar opsi baru dapat disimpan.
5. Model yang sama dipakai oleh pratinjau profil dan scene 3D Lounge. Karena itu perubahan dilakukan pada shared avatar model, bukan hanya pada tampilan editor.

## Perubahan Batch #225

- Siluet feminin/maskulin dibedakan lewat lebar bahu, pinggang, pinggul, dan posisi kaki; bukan hanya warna atau aksesori.
- Rambut memiliki panel belakang, sideburn/lock sisi, dan bentuk tambahan untuk gaya kepang, undercut, serta bergelombang. Detail rambut dibuat sebagai geometri 3D agar tampak dari depan, kiri, kanan, dan belakang.
- Menambahkan bentuk telinga luar dan detail bagian dalam pada kedua sisi, serta aksesori anting yang mengikuti posisi telinga.
- Menyatukan bagian badan dan kaki dengan overlap geometri di pinggul serta celana yang mencapai batas bawah torso. Pivot kaki tetap terpisah agar animasi jalan Lounge tidak rusak.
- Menambah enam model bawahan: celana panjang, jogger, celana pendek, rok, legging, dan cargo.
- Menambahkan sudut pandang langsung Depan, Kiri, Kanan, dan Belakang di editor.
- Menyinkronkan tipe config, editor, server allowlist, dan thumbnail. Properti `bottomStyle` opsional di tipe runtime dan fallback ke `pants` untuk profil lama.
- Tidak mengubah sistem identitas, tabel database, alur penyimpanan, maupun gameplay.

## Matriks sinkronisasi

| Bagian | Perubahan |
|---|---|
| Shared 3D model | Siluet, telinga, rambut sisi/belakang, bottomStyle, sambungan pinggul |
| Profile editor | Opsi rambut/bawahan dan tombol sudut pandang |
| Profile save action | Allowlist gaya rambut dan bawahan |
| Lounge 3D | Memakai shared model yang sama, termasuk fallback konfigurasi lama |
| Thumbnail | Perbedaan siluet dan opsi bawahan dasar |
| Regression test | Validasi opsi editor/server/model, telinga, hair back/side, overlap pinggul, sudut kamera |

## Batas verifikasi

- PR #240 merged ke main pada commit `ab9c0b21a21dcd6ed38d7eb3e3a33e49154fbf8f`.
- CI run `53276173388` sukses: Content Pack tests 4/4, regression suite 570/570, validasi Content Packs, TypeScript, dan production build.
- CI pertama sempat menangkap typo nama variabel pada regression test thumbnail (`thumb` vs `thumbnail`). Test diperbaiki, lalu seluruh suite lulus pada run final; tidak ada kegagalan kode aplikasi yang tersisa.
- Code Archive run `53276173431` sukses. Artifact `18457265800`, ukuran 1.451.662 byte, SHA-256 `1b112ff81d86e57f271268010c689449208c6fe4800f380156bc99d78112e6ff`.
- Vercel production deployment `dpl_EEqTzMdrEvMcDfAvnH8xRYsWz7YX` berstatus READY dan alias `mini-universe.vercel.app` aktif.
- Belum mengklaim hasil visual final pada perangkat nyata; pemeriksaan sudut 3D otomatis dan code review tidak menggantikan inspeksi visual di HP/desktop. Preview WebGL dan perangkat HP perlu pemeriksaan visual langsung setelah deployment.
- Audit selanjutnya cukup menguji perubahan avatar sejak Batch #225 dan kompatibilitas konfigurasi lama, tidak mengulang seluruh pemeriksaan avatar tanpa perubahan.

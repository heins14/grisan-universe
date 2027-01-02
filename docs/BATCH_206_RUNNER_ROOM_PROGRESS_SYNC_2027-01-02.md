# Batch #206 — Sinkronisasi progres Dikejar Macan dan Charlie Sirkus
Tanggal: 2 Januari 2027

## Tujuan
Melanjutkan bridge room Batch #205 dengan data progres yang benar-benar tersedia pada dua game runner HTML yang sudah dapat dipilih dari room: Dikejar Macan dan Charlie Sirkus 3D. Tujuan tahap ini adalah membuat progres pemain lain terlihat selama ronde berlangsung, tanpa mengubah permainan asli.

## Keputusan teknis
Audit sumber menunjukkan kedua game tidak mengekspos API state/gerakan pemain yang dapat dipakai lintas perangkat. Karena itu, batch ini tidak memaksakan replikasi posisi karakter, kontrol jarak jauh, atau simulasi dunia bersama. Jalur paling sederhana dan aman adalah sinkronisasi progres HUD secara berkala melalui event `player_action` pada bridge room yang sudah ada.

## Implementasi
- Menambahkan `public/games/runner-room-progress-adapter.js` sebagai adapter eksternal untuk kedua slug.
- Adapter membaca hanya elemen HUD yang sudah ada:
  - skor;
  - jumlah koin;
  - progres pos kuis (Dikejar Macan) atau ring (Charlie Sirkus);
  - nyawa;
  - status siap, bermain, jeda, atau selesai.
- Adapter mengirim satu snapshot progres maksimal sekali per detik dan hanya mengirim ulang jika data berubah atau heartbeat 4 detik diperlukan.
- Wrapper `app/games/play/[slug]/page.tsx` hanya memuat adapter ketika game dibuka dalam room yang valid.
- Wrapper memvalidasi identitas pengirim, room/match aktif, tipe data, batas angka, dan status sebelum memperbarui panel progres pemain lain.
- Panel progres tampil di luar iframe. Tidak ada perubahan markup, CSS, kontrol, peta, level, pertanyaan, atau mekanik pada file game asli.
- Event hasil akhir dan penyimpanan Poin Universe tetap menggunakan jalur hasil Batch #204/#205; snapshot progres bukan sumber skor atau reward.

## Batas multiplayer
- Kini kedua game dapat berbagi progres HUD antarpemain dalam room secara langsung.
- Ini **belum** menyinkronkan posisi/gerakan karakter, rintangan, objek dunia, atau keputusan gameplay. Setiap pemain tetap memainkan ronde lokalnya sendiri.
- Jangan menyebutnya sebagai simulasi dunia multiplayer penuh. Ini adalah lapisan live progress/scoreboard bersama sebagai langkah pertama yang tidak merusak game asli.
- Grisan Circuit dan Misi Pulau tetap memakai mekanisme sinkronisasi khususnya; tidak diubah pada batch ini.
- Aethelgard 2D/3D dan Legenda Pecahan 3D tetap terpisah dan tidak disentuh.

## Pengujian kode
- VM test adapter Dikejar Macan: parsing skor, koin, progres kuis, nyawa, status, dan deduplikasi snapshot.
- VM test adapter Charlie Sirkus: parsing skor, koin, ring, nyawa, dan status selesai.
- Test slug yang tidak didukung tidak mengaktifkan adapter.
- Integration assertions memastikan adapter dimuat dari wrapper, event difilter pada room/match aktif, panel progres menggunakan data tervalidasi, dan file HTML asli tidak menyematkan adapter.
- Test bridge room Batch #205 tetap dijalankan.
- CI penuh wajib lulus: seluruh game tests, Content Pack tests/validation, TypeScript, production build, serta Supabase Functions checks.

## Database dan deployment
- Tidak memerlukan migration database baru.
- Tidak mengubah Edge Function atau konfigurasi Realtime Batch #205.
- Deploy produksi hanya dilakukan setelah CI lulus dan perubahan digabung ke main.
- Arsip kode diperbarui melalui workflow Code Archive setelah merge/CI sukses; hasil akhir, commit, dan checksum arsip akan dicatat setelah workflow selesai.


## Hasil verifikasi akhir
- PR #219 merged ke `main`; commit produksi: `15df56c548dcedfa727013aa30493a509b472df5`.
- CI PR run `53227536977`: sukses. Game/regression suite: **518/518 lulus**, Content Pack tests/validation, TypeScript, dan production build lulus.
- CI main push run `53227656856`: sukses.
- Vercel production deployment: `dpl_6vomSmi9WLVTs6VvrdbS1xwHuCW6`, status **READY**, target production, commit sesuai merge commit.
- URL deployment: https://grisan-universe-b7bz85xyl-heins14-6684.vercel.app
- Alias produksi `mini-universe.vercel.app` terpasang pada deployment.
- Asset adapter diverifikasi melalui HTTP 200 pada deployment produksi.
- Code archive artifact: `18436962811`, nama `grisan-universe-code-archive-15df56c548dcedfa727013aa30493a509b472df5`, ukuran 1.391.376 byte, SHA-256 `7ab73ab916d4ede316f688533b567916583caaae5471baf679b6392c8b614b8d`, tersedia sampai 2 April 2027.
- Archive workflow run: https://github.com/heins14/grisan-universe/actions/runs/53227656866.

## Prinsip yang dipertahankan
File sumber asli Dikejar Macan dan Charlie Sirkus 3D tetap utuh. Integrasi dilakukan melalui adapter dan wrapper eksternal saja. Solo/lokal tetap berjalan jika koneksi room terputus.

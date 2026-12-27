# Batch #125 — Game-first Lounge dan pemisahan pilihan Solo/Room

Tanggal: 27 Desember 2026  
Branch: `fix/lounge-game-first-batch-125`  
Status: merged dan Production READY.  
PR: [#121](https://github.com/heins14/grisan-universe/pull/121).  
Merge commit: `bcb09571f8bf56fe13e0bfee54776b92e91ebe26`.

## Masalah yang diaudit

Lounge sebelumnya menampilkan halaman dengan judul "Temukan Ruang Bermain". Di bagian paling atas toolbar terdapat:
- pemilih game untuk room,
- tombol "BALAPAN SOLO" yang khusus menuju Grisan Circuit,
- tombol "BUAT ROOM",
- input kode room.

Sementara itu, katalog seluruh game berada di dalam elemen `details` tertutup di bawah toolbar. Akibatnya, Circuit tampak seperti fitur khusus/utama pada panel room, sedangkan game lain tersembunyi. Tombol Solo Circuit juga terpisah dari kartu game Circuit sendiri. Ini membentuk hierarki yang membingungkan.

## Keputusan desain

1. Grisan Universe adalah platform; Grisan Circuit adalah salah satu game di dalamnya, bukan aplikasi utama yang mewajibkan room.
2. Solo dan Room adalah dua konteks peluncuran untuk game yang sama. Pemain seharusnya menemukan game lebih dahulu, kemudian memilih bermain sendiri atau bersama.
3. Room tetap menjadi fitur multiplayer lintas-game, bukan halaman khusus Circuit.
4. Tidak mengubah gameplay, aturan lima soal, boost, reward, attempt lifecycle, API, RPC, migration, Auth, RLS, maupun skema database.

## Perubahan

- Judul Lounge menjadi "Pilih Permainan" dengan instruksi eksplisit bahwa game dapat dimainkan sendiri atau bersama teman.
- Kartu katalog game ditampilkan langsung (tidak lagi tersembunyi di panel `details` tertutup) dan diposisikan sebelum kontrol room.
- Kartu Grisan Circuit kini memiliki dua pilihan yang berdekatan: "BALAPAN SOLO" dan "MAIN BERSAMA".
- Shortcut "BALAPAN SOLO" yang sebelumnya berdiri sendiri di toolbar Buat Room dihapus.
- Toolbar room diberi heading "BERMAIN BERSAMA TEMAN"; pemilih game, Buat Room, refresh, dan kode gabung tetap tersedia.
- Keterangan di katalog menjelaskan bahwa MAIN membuka permainan mandiri dan MAIN BERSAMA membuka pilihan room.

## Pengujian

Regression test baru `scripts/lounge-game-discovery.test.mjs` mengunci:
- katalog tampil sebelum kontrol room,
- katalog tidak berada di panel details tertutup,
- Solo dan Room Circuit berada pada kartu game yang sama,
- toolbar room tetap tersedia sebagai fitur multiplayer opsional.

Tes tersebut dimasukkan ke `npm run test:games`. Hasil CI, TypeScript, dan Production build akan dicatat setelah PR checks selesai.

## Batas verifikasi

- Tidak ada deploy Production dan tidak ada perubahan Supabase.
- Belum mengklaim lulus visual QA browser atau perangkat nyata; tampilan desktop/mobile tetap perlu diperiksa setelah CI.
- Batch ini tidak mengubah arsitektur attempt Circuit. Batch #123 tetap menangani pemulihan attempt Solo dan konsistensi create/join room.
- Batch #124 Misi Pulau adalah jalur perbaikan terpisah; tidak digabung ke batch UX ini.

## Hubungan arsip

- Audit arsitektur Circuit: [Batch #122](BATCH_122_CIRCUIT_INTEGRITY_AUDIT_2026-12-27.md).
- Lifecycle Solo/Room Circuit: [Batch #123](BATCH_123_CIRCUIT_LIFECYCLE_RECOVERY_2026-12-27.md).
- Misi Pulau: PR [#120](https://github.com/heins14/grisan-universe/pull/120), masih merupakan pekerjaan terpisah.

## Hasil verifikasi dan rilis

- PR #121 merged ke `main`; [Mini Universe CI](https://github.com/heins14/grisan-universe/actions/runs/52040570398) SUCCESS pada source commit setelah pembaruan regression tests: Content Pack 4/4, game/room/regression tests **316/316**, validasi Content Pack, TypeScript, dan Production build lulus.
- Main CI pada merge commit [#52040729072](https://github.com/heins14/grisan-universe/actions/runs/52040729072) SUCCESS: Content Pack 4/4, game/room/regression tests **316/316**, validasi, TypeScript, dan Production build lulus.
- Code Archive [#52040729071](https://github.com/heins14/grisan-universe/actions/runs/52040729071) SUCCESS; artifact `17947772577`, 844.562 byte, SHA-256 `b1b44b290405983d828c768770fc554b84fa58fbdd20918fabb77b3dcfd10f47`. Arsip berisi 320 file pada merge commit.
- Vercel Production deployment `dpl_7YNc3kfdxpkqXzXfVf2FjQSMiBAs` READY untuk commit merge tersebut; alias `https://mini-universe.vercel.app`. Tidak ada Preview deployment.
- Smoke fetch Production: `/lounge`, `/racing`, dan `/games` semuanya HTTP 200. HTML Lounge mengonfirmasi katalog tampil sebelum toolbar room; kartu Grisan Circuit memuat BALAPAN SOLO dan MAIN BERSAMA pada kartu yang sama.
- Runtime error scan untuk `/lounge`, `/racing`, dan `/games` pada jendela 15 menit pascadeploy: tidak ditemukan runtime errors.
- Tidak ada Supabase migration/Edge Function/database deployment pada batch ini.
- Smoke HTTP dan CI bukan pengganti visual QA. Pemeriksaan browser interaktif desktop/mobile, login nyata, serta dua akun/perangkat masih pending.

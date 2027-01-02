# Batch #215 — Multi-touch Legenda Pecahan dan pengelolaan peserta — 2 Januari 2027

## Tujuan
Menyelesaikan dua perbaikan yang diminta tanpa mengubah mekanik inti Legenda Pecahan 3D dan tanpa mengganti alur akun Grisan Universe:
1. Input sentuh simultan serta penataan ulang kontrol mobile Legenda Pecahan 3D.
2. Checklist peserta untuk reset PIN terpilih dan pemunculan kembali pembuatan akun pengelola/admin.

## Legenda Pecahan 3D
- Joystick mobile diperbesar dari rentang 76–88 px menjadi 88–102 px, knob menjadi 34–40 px, dan digeser sedikit ke kiri dengan inset aman perangkat.
- Joystick mempertahankan satu pointer ID khusus; penolakan pointer non-primary dihapus. Pointer capture tetap dipakai dengan fallback bila capture tidak tersedia.
- Tombol serang, aura/skill, defend, ultimate, dan Back/Home diberi jalur pointer sentuh masing-masing. Aksi sentuh dipicu pada pointerdown sehingga jari kedua dapat mengaktifkan skill ketika jari pertama masih menahan joystick; click tetap mendukung mouse/keyboard dan ditekan agar tidak menggandakan aksi sentuh.
- Ultimate, defend, dan aura ditata ulang menjadi busur yang lebih rapat di sekitar tombol serang. Back/Home (Recall) dipisahkan dari klaster dan ditempatkan di tengah bawah.
- Ukuran dan jarak kontrol tetap memiliki aturan layar sempit serta landscape.
- Tidak mengubah simulasi, hero, AI, damage, cooldown, soal, multiplayer, skor, audio, atau adapter hasil.

## Pengelolaan peserta
- Setiap baris peserta memiliki checkbox; tersedia pilihan semua peserta pada halaman aktif.
- Pilihan dapat dipertahankan saat berpindah halaman dan reset dibatasi maksimal 100 akun per proses.
- Tombol reset PIN peserta terpilih memanggil action `reset-passwords` yang sudah ada, dengan daftar username terarah. PIN otomatis baru dan kartu login dikembalikan oleh server seperti mekanisme lama.
- Pemilihan tidak mengubah kelas, poin, riwayat, atau data peserta.
- Form **Tambah pengelola / admin** tersedia kembali pada tab Peserta. Kode, nama, dan PIN opsional diproses oleh Edge Function. Akun dibuat di Supabase Auth dan profil diberi role `admin`; bila pembuatan profil gagal, akun Auth yang baru dibuat dibatalkan.
- Akun admin baru menggunakan mekanisme login Grisan yang sama dan kredensial ditampilkan sebagai kartu login. Hak admin hanya diberikan dari action server setelah sesi pemanggil diverifikasi sebagai admin.
- Tidak ada migration, perubahan RLS, schema, secret, dependency, atau perubahan pada akun/data yang sudah ada.

## Regression tests
- `scripts/aethelgard-legenda-3d.test.mjs`: memastikan perubahan game dibatasi pada CSS mobile dan input kontrol yang disetujui, joystick tetap di kiri, ukuran baru, tombol aksi pointer sentuh, Back/Home di tengah, serta seluruh bagian game lain tetap identik dengan sumber asli di luar perubahan yang disetujui.
- `scripts/admin-player-manager-cache.test.mjs`: memeriksa checklist, batas 100 peserta, pemanggilan endpoint reset terarah, pembuatan admin server-side, role admin, dan rollback Auth ketika insert profil gagal.
- `scripts/admin-player-list.test.mjs`: tetap memeriksa deduplikasi username reset dan pemisahan jalur reset terpilih vs seluruh peserta.
- CI wajib menjalankan `npm run test:games`, Content Pack tests/validation, TypeScript, dan Production build. Edge Function juga wajib lolos Deno type-check.

## Batas verifikasi
- Uji pointer simultan melalui perangkat HP fisik belum dilakukan; pengujian kode dan build tidak akan disebut sebagai pengganti uji perangkat nyata.
- Pembuatan admin dan reset PIN terpilih memerlukan sesi admin terautentikasi untuk E2E nyata. Pengujian kode tidak mengubah atau mereset akun peserta produksi.
- Tidak ada klaim visual/perangkat nyata sebelum diuji secara langsung.


## Rilis dan arsip
- PR #228 (fitur utama) merged pada commit `55add58c4e0c65e8eebf9ac084194484fe0cb28f`.
- PR #229 (penyesuaian packaging Edge Function) merged pada commit `92462a7d134a54a49c35e21e687b6fe93d261de1`.
- CI PR #228: Mini Universe CI dan Supabase Functions CI sukses. CI PR #229: Mini Universe CI dan Supabase Functions CI sukses. CI main pada commit akhir: Mini Universe CI run `53257223421` dan Supabase Functions CI run `53257223388` sukses.
- Vercel Production READY: deployment `dpl_9z1K7YWMHHFQ3cRLMcCWXsFhPhpj`, alias `https://mini-universe.vercel.app`. Runtime aplikasi menggunakan commit utama #228; follow-up #229 hanya merapikan paket Edge Function.
- Supabase `admin-player-management`: versi `28`, status ACTIVE, `verify_jwt=false` (fungsi memvalidasi bearer token dan role admin di dalam handler), bundle SHA-256 `29eeb8ee25a7a46a2cf29b6b0f0e866347c882eeafcbe6cc14018410e2902d6f`.
- Arsip kode untuk commit runtime #215: workflow `53257223344`, artifact `18449630599`, ukuran 1,411,672 byte, SHA-256 `97db67a72f81d0035e080abb2e9b83cc6eb2982e73b255ec164b09c8c6755a9f`. Arsip otomatis berikutnya akan mencakup pembaruan dokumentasi rilis ini.
- Tidak ada akun admin baru yang dibuat dan tidak ada PIN peserta produksi yang direset selama pengujian.


### Follow-up packaging adjustment
The Edge Function bundle includes a local copy of the pure TKA identity predicate at `supabase/functions/admin-player-management/tka-identity.mjs`. The provisioning module now imports this local file so the Management API bundle contains every relative dependency. The shared application helper `src/lib/auth/tka-identity.mjs` remains unchanged; behavior and identity checks are identical. No database or authentication policy change.

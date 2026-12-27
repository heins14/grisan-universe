# Batch #129 — Konsistensi state perisai Grisan Circuit

Tanggal: 27 Desember 2026  
PR: [#128](https://github.com/heins14/grisan-universe/pull/128)  
Merge commit: `b63b8817a133bea2d140e37b65f05d78ae7285d9`  
Status: merged dan dirilis ke Vercel Production.

## Temuan

Audit source menemukan state `gameOver` hanya pernah diinisialisasi `false` dan di-reset `false`; tidak ada jalur yang pernah mengaktifkannya. Namun state tersebut masih dipakai oleh beberapa guard input, timer skor, musik, kuis, scene, dan panel hasil. Panel yang tidak mungkin dicapai menyebut balapan telah selesai karena perisai habis, padahal teks panel itu sendiri menyatakan balapan tetap dapat dilanjutkan.

## Perbaikan

- Menghapus state `gameOver`, setter, guard yang selalu false, dan panel hasil yang tidak dapat dicapai.
- Mempertahankan tiga perisai sebagai indikator benturan non-terminal. Saat habis, attempt tetap berjalan sampai lima soal server selesai, sesuai perilaku collision handler yang sudah ada.
- Tidak menambah aturan game-over baru dan tidak mengubah collision, soal, scoring, reward ledger, attempt lifecycle, atau room.
- Menambahkan regression test dan memasukkannya ke `npm run test:games`.

## Pengujian kode

- Main CI #52079100119: Content Pack 4/4, game/regression 334/334, validation, TypeScript, dan Production build lulus.
- Tes baru memastikan tidak ada state/panel game-over yang tidak terjangkau, perisai tetap non-terminal, dan jalur lima soal tetap tersedia.

## Rilis Production

- Vercel Production deployment `dpl_CcFPASA5aWqkFkhpt4dU3tjmxE7E` READY untuk commit `b63b8817a133bea2d140e37b65f05d78ae7285d9`.
- Alias: `https://mini-universe.vercel.app`.
- Smoke fetch `/racing`, `/lounge`, `/games`: HTTP 200.
- Runtime error scan 15 menit untuk ketiga route: tidak ditemukan runtime errors.
- Tidak ada Preview deployment, perubahan Supabase, migration, Edge Function, atau database.

## Code Archive

- Code Archive #52079100153 SUCCESS; artifact `17963223113`, 858.580 byte, SHA-256 `11d45c21d14b79720ead6ec7845cd9195c050e4e36460db310a3ac52c81049f9`.

## Batas verifikasi

- Browser E2E nyata untuk Solo, room dua perangkat, dan visual fallback tanpa WebGL masih pending.
- Smoke HTTP 200 dan runtime scan bukan pengganti pengujian interaksi gameplay di browser.

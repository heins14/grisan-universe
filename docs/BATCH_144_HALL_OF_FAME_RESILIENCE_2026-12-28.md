# Batch #144 — Ketahanan Panel Hall of Fame (28 Desember 2026)

## Tujuan
Membuat panel Hall of Fame tetap responsif ketika koneksi leaderboard gagal atau pengguna berpindah tab/lingkup dengan cepat. Perubahan sengaja dibatasi pada lifecycle request dan aksesibilitas kontrol; kontrak backend dan aturan ranking tidak berubah.

## Temuan
- `LoungeLeaderboard.load()` sebelumnya tidak memiliki `try/catch/finally`. Promise yang reject sebelum mengembalikan hasil Supabase dapat meninggalkan `busy=true`, sehingga panel terus menampilkan status memuat.
- `createClient()` dibuat di dalam setiap pemanggilan load/refresh, bukan dipakai sebagai satu instance stabil.
- Request lama tidak memiliki identitas urutan. Ketika pengguna berpindah mode/lingkup, respons yang lebih lambat dari pilihan sebelumnya dapat datang belakangan dan menimpa tampilan terbaru.

## Perubahan
1. Supabase browser client dibuat sekali dengan `useMemo`.
2. Setiap request mendapat sequence ID dari `useRef`; hanya request terbaru boleh mengubah result, error, dan busy state.
3. Effect membatalkan request secara logis saat mode/lingkup berubah atau panel unmount.
4. Semua jalur request memakai `try/catch/finally`; error Supabase, exception jaringan, dan respons kosong menampilkan pesan yang bisa dipahami dan melepaskan loading.
5. Tombol mode/lingkup menyatakan pilihan melalui `aria-pressed`; status loading memakai `role=status` dan error memakai `role=alert`.
6. Tampilan podium, daftar tujuh besar, scope, mode, season, serta sumber data tetap mengikuti kontrak sebelumnya.

## Batas perubahan
- Tidak mengubah Edge Function `leaderboard`, payload `scope/mode`, tabel, RPC, RLS, season, poin, skor, atau peringkat.
- Tidak menambah polling, Realtime listener, library, request tambahan, atau perubahan Supabase.
- Tidak mengubah aturan solo/room, gameplay, maupun alur Lounge lainnya.

## Pengujian kode
Regression tests pada `scripts/lounge-visual-blueprint.test.mjs` memeriksa:
- satu client stabil dan request sequence guard;
- penanganan exception serta finally yang selalu melepas loading untuk request terbaru;
- invalidasi request pada pergantian pilihan/unmount;
- state aksesibilitas tab, status loading, dan error.
- CI yang mencakup seluruh `npm run test:games`, Content Pack validation, TypeScript, dan Production build menjadi gerbang sebelum merge.

## Pengujian yang belum boleh diklaim
- Browser visual E2E pada desktop/mobile.
- Simulasi jaringan lambat/putus pada browser nyata dan screenshot perangkat fisik.
- Validasi lintas akun terhadap ranking Production.
Kelulusan source-contract tests dan CI bukan pengganti pengujian browser/perangkat tersebut.

## Status rilis dan arsip
- Branch: `fix/lounge-hall-of-fame-loading-batch-144`.
- PR, merge commit, CI, Production deployment, serta Code Archive akan dicatat setelah masing-masing tahap terverifikasi.
- Tidak membuat Preview deployment.

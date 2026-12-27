# Batch #127 — Sinkronisasi nama file migrasi dengan Production

Tanggal: 27 Desember 2026  
PR: [#126](https://github.com/heins14/grisan-universe/pull/126)  
Merge commit: `bea1b71fb6398eb1ef2edc58ce33b117ce4e9d4f`  
Status: merged; CI database dan source lulus.  
Deployment: tidak ada perubahan database, Edge Function, atau Vercel.

## Temuan audit

Perbandingan 51 migration Production dengan 51 file lokal menemukan empat pasangan version/name yang tidak cocok. Penyebabnya: migrasi yang diterapkan melalui Management API mendapat timestamp version pada saat apply, sementara nama file lokal masih memakai timestamp saat coding. Ini berisiko menyebabkan migration history drift saat sinkronisasi berikutnya.

## Perbaikan

Hanya nama file yang diselaraskan dengan pasangan version dan name yang tercatat di Production; isi SQL tidak diubah:

- `20261224082329_20261224200000_seed_grisan_circuit_question_bank.sql`
- `20261226052345_allow_partial_html_game_results.sql`
- `20261226225552_fix_active_universe_season_trigger_table_guard.sql`
- `20261227020830_misi_pulau_run_lifecycle_consistency.sql`

Referensi nama migration pada tes Misi Pulau dan tes trigger/HTML Hub ikut diperbarui.

## Pencegahan regresi

- Menambah `scripts/migration-filename-integrity.test.mjs` untuk memeriksa format 14 digit, keunikan dan urutan version, serta pasangan filename Production yang telah dikoreksi.
- Database Migration CI menjalankan tes filename sebelum memulai Supabase lokal dan menerapkan semua migrasi dari database bersih.

## Pengujian

- PR #126 CI: migration filename integrity lulus.
- Main CI #52077758257: Content Pack 4/4, game/regression 328/328, validation, TypeScript, dan Production build lulus.
- Database Migration CI #52077758232: filename check, start disposable Supabase, apply semua migration dari database kosong, SQL lifecycle integration, dan teardown semuanya lulus.

## Code Archive

- Workflow Code Archive #52077844069 SUCCESS untuk main commit `bea1b71`.
- Archive Batch #127 digantikan oleh archive main berikutnya setelah Batch #128; gunakan archive paling baru pada README.

## Batas batch

- Tidak ada perubahan SQL, data, RPC, RLS, Edge Function, gameplay, atau deployment.
- Tujuannya menjaga migration history repo dan Production tetap sinkron.

# Batch #127 — Sinkronisasi nama file migrasi dengan Production

Tanggal: 27 Desember 2026  
Branch: `fix/migration-history-alignment-batch-127`  
Status: implementasi dan CI menunggu PR.  
Deployment: tidak ada perubahan database, Edge Function, atau Vercel.

## Temuan audit

Setelah Batch #124 dirilis, perbandingan `supabase migration list` Production dengan nama file lokal menemukan empat perbedaan version/name. Penyebabnya: migrasi yang diterapkan melalui Management API/MCP mendapat version timestamp pada saat apply, sementara nama file lokal masih memakai timestamp yang dibuat saat coding. Ini dapat menimbulkan migration history drift saat sinkronisasi berikutnya.

## Perbaikan

Hanya nama file yang diselaraskan dengan pasangan version dan name yang tercatat di Production; isi SQL tidak diubah:

- `20261224082329_20261224200000_seed_grisan_circuit_question_bank.sql`
- `20261226052345_allow_partial_html_game_results.sql`
- `20261226225552_fix_active_universe_season_trigger_table_guard.sql`
- `20261227020830_misi_pulau_run_lifecycle_consistency.sql`

Referensi nama migration pada `scripts/misi-pulau-lifecycle.test.mjs` ikut diperbarui.

## Pencegahan regresi

- Menambah `scripts/migration-filename-integrity.test.mjs` untuk memeriksa format 14 digit, keunikan dan urutan version, serta empat pasangan filename Production yang telah dikoreksi.
- Database Migration CI kini menjalankan tes filename sebelum memulai Supabase lokal dan menerapkan semua migrasi dari database bersih.

## Batas batch

- Tidak ada perubahan SQL, data, RPC, RLS, Edge Function, gameplay, atau deployment.
- Tujuannya hanya menjaga migration history repo dan Production tetap sinkron.
- CI reset database bersih dan regression tests akan menjadi gerbang sebelum merge.

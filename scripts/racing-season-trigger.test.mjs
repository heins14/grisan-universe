import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("active-season trigger only reads reference_key on player_point_events rows", async () => {
  const migration = await readFile(new URL("../supabase/migrations/20261226225552_fix_active_universe_season_trigger_table_guard.sql", import.meta.url), "utf8");
  assert.match(migration, /if tg_table_name = 'player_point_events' then\s+if new\.reference_key like 'racing:%'/);
  assert.doesNotMatch(migration, /tg_table_name='player_point_events'\s+and\s+new\.reference_key/);
  assert.match(migration, /create or replace function public\.assign_active_universe_season\(\)/);
});

test("migration keeps both existing season triggers attached", async () => {
  const migration = await readFile(new URL("../supabase/migrations/20261226225552_fix_active_universe_season_trigger_table_guard.sql", import.meta.url), "utf8");
  assert.match(migration, /before insert on public\.racing_attempts/);
  assert.match(migration, /before insert on public\.player_point_events/);
});

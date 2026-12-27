import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";

const directory = new URL("../supabase/migrations/", import.meta.url);
const files = readdirSync(directory).filter((name) => name.endsWith(".sql")).sort();
const versions = files.map((name) => name.slice(0, 14));

test("every migration has a 14-digit timestamp and a descriptive snake_case name", () => {
  assert.ok(files.length > 0);
  for (const name of files) {
    assert.match(name, /^\d{14}_[a-z0-9_]+\.sql$/, name);
  }
});

test("migration version prefixes are unique and chronologically ordered", () => {
  assert.equal(new Set(versions).size, versions.length, "duplicate migration version prefix");
  assert.deepEqual(versions, [...versions].sort(), "migration files must be ordered by version");
});

test("known hosted migration versions match their local filenames", () => {
  const expected = [
    "20261224082329_20261224200000_seed_grisan_circuit_question_bank.sql",
    "20261226052345_allow_partial_html_game_results.sql",
    "20261226225552_fix_active_universe_season_trigger_table_guard.sql",
    "20261227020830_misi_pulau_run_lifecycle_consistency.sql",
  ];
  for (const name of expected) assert.ok(files.includes(name), `missing production-aligned migration: ${name}`);
});

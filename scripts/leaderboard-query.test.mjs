import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chunkPlayerIds, getLeaderboardRequestError } from "../supabase/functions/leaderboard/leaderboard-query.mjs";

test("leaderboard player IDs are deduplicated and chunked without losing order", () => {
  const ids = Array.from({ length: 235 }, (_, index) => "player-" + index);
  const chunks = chunkPlayerIds([...ids, ids[2], "", null]);
  assert.deepEqual(chunks.map((chunk) => chunk.length), [100, 100, 35]);
  assert.deepEqual(chunks.flat(), ids);
});

test("leaderboard chunk size is bounded and invalid values fall back safely", () => {
  assert.deepEqual(chunkPlayerIds(["a", "b", "c"], 2), [["a", "b"], ["c"]]);
  assert.deepEqual(chunkPlayerIds(["a", "b"], 0), [["a", "b"]]);
  assert.deepEqual(chunkPlayerIds(["a", "b"], 9999), [["a", "b"]]);
  assert.deepEqual(chunkPlayerIds([], 10), []);
});

test("leaderboard rejects a missing Authorization header as unauthenticated, not server failure", async () => {
  assert.deepEqual(
    getLeaderboardRequestError({ url: "https://example.supabase.co", anon: "anon", service: "service", authHeader: null }),
    { status: 401, message: "Silakan masuk terlebih dahulu." },
  );
});

test("leaderboard keeps missing server configuration as an internal service error", async () => {
  assert.deepEqual(
    getLeaderboardRequestError({ url: "https://example.supabase.co", anon: "anon", service: "", authHeader: "Bearer token" }),
    { status: 500, message: "Konfigurasi layanan belum lengkap." },
  );
});

test("leaderboard request preflight succeeds when configuration and Authorization are present", async () => {
  assert.equal(
    getLeaderboardRequestError({ url: "https://example.supabase.co", anon: "anon", service: "service", authHeader: "Bearer token" }),
    null,
  );
});

test("leaderboard copy matches the unified native-game reward rules", async () => {
  const page = await readFile(new URL("../app/leaderboard/page.tsx", import.meta.url), "utf8");
  assert.ok(page.includes("Semua game mendapat poin partisipasi"));
  assert.ok(page.includes("+10 per jawaban benar/pasangan"));
  assert.ok(page.includes("+10 objective selesai"));
  assert.ok(page.includes("+10 rekor waktu pribadi baru"));
  assert.ok(page.includes("1 XP per 100 poin game (maksimal 50 XP per sesi)"));
  assert.ok(page.includes("Grisan Circuit tetap memakai XP BOOST dan bonus podium room: juara 1 +15, juara 2 +10, juara 3 +5;"));
  assert.ok(page.includes("Misi Pulau tetap memakai rumus hadiah khususnya."));
  assert.ok(!page.includes("Game non-kuis"));
  assert.ok(!page.includes("Game kuis mendapat"));
});

test("overall leaderboard aggregates the official point ledger for the active season", async () => {
  const edge = await readFile(new URL("../supabase/functions/leaderboard/index.ts", import.meta.url), "utf8");
  assert.match(edge, /from\("player_point_events"\)[\s\S]*?select\("id,player_id,points_delta"\)[\s\S]*?eq\("season_id",activeSeason\.id\)/);
  assert.match(edge, /totals\.set\(event\.player_id,\(totals\.get\(event\.player_id\)\?\?0\)\+event\.points_delta\)/);
  assert.match(edge, /myRank:myIndex>=0\?myIndex\+1:null/);
});


test("profile total points and overall Hall of Fame use the same active-season ledger while history stays complete", async () => {
  const profile = await readFile(new URL("../app/profile/page.tsx", import.meta.url), "utf8");
  const edge = await readFile(new URL("../supabase/functions/leaderboard/index.ts", import.meta.url), "utf8");
  assert.match(profile, /from\("universe_seasons"\)[\s\S]*?eq\("status","active"\)/);
  assert.match(profile, /select\("points_delta,activity_type,reason,created_at,season_id,id"\)/);
  assert.match(profile, /events\.filter\(event=>event\.season_id===activeSeason\.id\)/);
  assert.match(profile, /Poin musim aktif/);
  assert.match(edge, /from\("player_point_events"\)[\s\S]*?eq\("season_id",activeSeason\.id\)/);
  assert.match(edge, /totals\.set\(event\.player_id,\(totals\.get\(event\.player_id\)\?\?0\)\+event\.points_delta\)/);
  const historyQuery = profile.slice(profile.indexOf('from("player_point_events")'), profile.indexOf('if(pageError)'));
  assert.doesNotMatch(historyQuery, /eq\("season_id"/);
});

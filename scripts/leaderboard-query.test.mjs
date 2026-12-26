import test from "node:test";
import assert from "node:assert/strict";
import { chunkPlayerIds } from "../supabase/functions/leaderboard/leaderboard-query.mjs";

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
  const { getLeaderboardRequestError } = await import("../supabase/functions/leaderboard/leaderboard-query.mjs");
  assert.deepEqual(
    getLeaderboardRequestError({ url: "https://example.supabase.co", anon: "anon", service: "service", authHeader: null }),
    { status: 401, message: "Silakan masuk terlebih dahulu." },
  );
});

test("leaderboard keeps missing server configuration as an internal service error", async () => {
  const { getLeaderboardRequestError } = await import("../supabase/functions/leaderboard/leaderboard-query.mjs");
  assert.deepEqual(
    getLeaderboardRequestError({ url: "https://example.supabase.co", anon: "anon", service: "", authHeader: "Bearer token" }),
    { status: 500, message: "Konfigurasi layanan belum lengkap." },
  );
});

test("leaderboard request preflight succeeds when configuration and Authorization are present", async () => {
  const { getLeaderboardRequestError } = await import("../supabase/functions/leaderboard/leaderboard-query.mjs");
  assert.equal(
    getLeaderboardRequestError({ url: "https://example.supabase.co", anon: "anon", service: "service", authHeader: "Bearer token" }),
    null,
  );
});

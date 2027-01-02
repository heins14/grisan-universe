import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const fullPage = readFileSync(new URL("../app/leaderboard/page.tsx", import.meta.url), "utf8");
const lounge = readFileSync(new URL("../app/lounge/leaderboard.tsx", import.meta.url), "utf8");
const room = readFileSync(new URL("../app/lounge/room.tsx", import.meta.url), "utf8");
const catalog = readFileSync(new URL("../app/games/catalog.ts", import.meta.url), "utf8");
const leaderboardApi = readFileSync(new URL("../supabase/functions/leaderboard/index.ts", import.meta.url), "utf8");

test("standalone Hall of Fame offers only Universe and class scopes", () => {
  assert.ok(fullPage.includes('type Scope = "global" | "class"'));
  assert.ok(fullPage.includes('["global", "class"]'));
  assert.ok(!fullPage.includes("Sekolah saya"));
  assert.ok(!fullPage.includes("entry.schoolName"));
});

test("Lounge Hall of Fame offers only Universe and class scopes", () => {
  assert.ok(lounge.includes('type Scope = "global" | "class"'));
  assert.ok(!lounge.includes('id: "school"'));
  assert.ok(!lounge.includes('label: "🏫 Sekolah"'));
  assert.ok(!lounge.includes("entry.schoolName"));
});

test("both Hall of Fame views omit school name rows while preserving class labels", () => {
  assert.ok(fullPage.includes("<small>{entry.className}</small>"));
  assert.ok(lounge.includes("<small>{entry.className}</small>"));
  assert.ok(!fullPage.includes("schoolName"));
  assert.ok(!lounge.includes("schoolName"));
});

test("Lounge discovery follows the enabled Universe catalogue", () => {
  assert.ok(room.includes("const loungeGames = universeGames.filter((game) => game.enabled)"));
  assert.ok(room.includes("loungeGames.map((game) =>"));
  assert.ok(room.includes("href={game.href}"));
  for (const id of ["kotak-ilmu-racing-v1", "kotak-ilmu-racing-v2", "ular-pecahan-fraction-io", "monopoli-edukasi-3d", "tarik-tambang-3d-v2"]) {
    assert.ok(catalog.includes('id: "' + id + '"'), "missing catalogue entry: " + id);
  }
});

test("only games with an explicit room link advertise MAIN BERSAMA", () => {
  assert.ok(room.includes("game.roomHref ?"));
  assert.ok(room.includes("lounge-world-room-link"));
  assert.ok(room.includes("Tombol MAIN membuka permainan mandiri"));
});

test("leaderboard API accepts only Universe and class scopes and never returns school-name data", () => {
  assert.ok(leaderboardApi.includes('const scope=body.scope==="class"?"class":"global"'));
  assert.ok(!leaderboardApi.includes('body.scope==="school"'));
  assert.ok(!leaderboardApi.includes("school_name"));
  assert.ok(!leaderboardApi.includes("schoolName"));
  assert.ok(leaderboardApi.includes('scopeLabel:scope==="global"?"Global":(myClass?.name??"Kelas")'));
});

test("standalone Hall of Fame labels active-season points accurately", () => {
  assert.ok(fullPage.includes('season?: { id: string; name: string; startsAt: string }'));
  assert.ok(fullPage.includes("Musim aktif:"));
  assert.ok(fullPage.includes("TOTAL POIN MUSIM"));
  assert.ok(!fullPage.includes("TOTAL POIN AKUN"));
  assert.ok(fullPage.includes("ledger hadiah resmi seluruh permainan pada musim aktif"));
});

test("leaderboard API totals only point events assigned to the active season", () => {
  assert.ok(leaderboardApi.includes('.from("universe_seasons").select("id,name,starts_at").eq("status","active")'));
  assert.ok(leaderboardApi.includes('.from("player_point_events").select("id,player_id,points_delta").eq("season_id",activeSeason.id)'));
  assert.ok(leaderboardApi.includes("for(const event of eventResult.data??[])totals.set"));
  assert.ok(leaderboardApi.includes("season:{id:activeSeason.id,name:activeSeason.name,startsAt:activeSeason.starts_at}"));
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const fullPage = readFileSync(new URL("../app/leaderboard/page.tsx", import.meta.url), "utf8");
const lounge = readFileSync(new URL("../app/lounge/leaderboard.tsx", import.meta.url), "utf8");
const room = readFileSync(new URL("../app/lounge/room.tsx", import.meta.url), "utf8");
const catalog = readFileSync(new URL("../app/games/catalog.ts", import.meta.url), "utf8");

test("standalone Hall of Fame offers only Universe and class scopes", () => {
  assert.match(fullPage, /type Scope = "global" \\| "class"/);
  assert.match(fullPage, /\\["global", "class"\\]/);
  assert.doesNotMatch(fullPage, /Sekolah saya|entry\\.schoolName/);
});

test("Lounge Hall of Fame offers only Universe and class scopes", () => {
  assert.match(lounge, /type Scope = "global" \\| "class"/);
  assert.doesNotMatch(lounge, /id: "school"|label: "🏫 Sekolah"|entry\\.schoolName/);
});

test("both Hall of Fame views omit the school column while preserving class labels", () => {
  assert.match(fullPage, /<small>\\{entry\\.className\\}<\\/small>/);
  assert.match(lounge, /<small>\\{entry\\.className\\}<\\/small>/);
  assert.doesNotMatch(fullPage, /schoolName/);
  assert.doesNotMatch(lounge, /schoolName/);
});

test("Lounge discovery is driven by every enabled Universe catalogue entry", () => {
  assert.match(room, /const loungeGames = universeGames\\.filter\\(\\(game\\) => game\\.enabled\\)/);
  assert.match(room, /visibleGames\\.map\\(\\(game\\) =>/);
  assert.match(room, /href=\\{game\\.href\\}/);
  assert.match(catalog, /id: "kotak-ilmu-racing-v1"/);
  assert.match(catalog, /id: "ular-pecahan-fraction-io"/);
  assert.match(catalog, /id: "monopoli-edukasi-3d"/);
  assert.match(catalog, /id: "tarik-tambang-3d-v2"/);
});

test("only games with an explicit room link advertise the MAIN BERSAMA action", () => {
  assert.match(room, /\\{game\\.roomHref \\? <Link className="lounge-world-room-link"/);
  assert.match(room, /Tombol MAIN membuka permainan mandiri/);
});

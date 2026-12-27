import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../app/racing/page.tsx", import.meta.url), "utf8");
const scene = readFileSync(new URL("../app/components/three-racing-scene.tsx", import.meta.url), "utf8");

test("Circuit boost expires after five seconds instead of staying active indefinitely", () => {
  assert.match(page, /if \(!boostActive \|\| !started \|\| paused \|\| quizOpen \|\| escaped\) return/);
  assert.match(page, /setInterval\(\(\) => \{\s*setBoostMs\(current => Math\.max\(0, current - 100\)\);\s*\}, 100\)/);
  assert.match(page, /setBoostMs\(5000\)/);
  assert.match(page, /boost=\{boostActive \? 100 : 0\}/);
  assert.match(scene, /const boosting = values\.current\.boost >= 100/);
});

test("boost timer pauses during quiz, pause menu, and after finish", () => {
  const start = page.indexOf("// BOOST time advances only while the kart is actually driving.");
  const end = page.indexOf("  useEffect(", start + 15);
  const timerEffect = page.slice(start, end);
  assert.match(timerEffect, /paused/);
  assert.match(timerEffect, /quizOpen/);
  assert.match(timerEffect, /escaped/);
  assert.match(timerEffect, /clearInterval\(timer\)/);
});

test("reloading a resumed attempt does not silently restart an already-consumed boost", () => {
  assert.match(page, /const recoveredBoost = Number\(data\.boost \|\| 0\)/);
  assert.match(page, /setBoostUsed\(data\.resumed === true && recoveredBoost >= 100\)/);
  assert.match(page, /setBoostMs\(0\)/);
});

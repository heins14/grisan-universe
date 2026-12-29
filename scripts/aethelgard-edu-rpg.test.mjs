import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("Aethelgard original source is preserved and public runtime includes the core game loop", async () => {
  const original = await read("../aethelgard_edu_rpg.html");
  const published = await read("../public/games/aethelgard-edu-rpg.html");
  assert.ok(original.includes("Aethelgard Edu-RPG"));
  assert.ok(published.includes("Aethelgard Edu-RPG"));
  assert.match(published, /id="gameCanvas"/);
  assert.match(published, /id="hubExit" href="\/games" target="_top"/);
  assert.match(published, /function startGame\(\)/);
  assert.match(published, /function gameLoop\(\)/);
  assert.match(published, /function startCombat\(monster\)/);
  assert.match(published, /function checkAnswer\(/);
  assert.match(published, /function winCombat\(\)/);
});

test("Aethelgard remains a solo standalone local-result game but launches through the authenticated wrapper", async () => {
  const catalog = await read("../app/games/catalog.ts");
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?href: "\/games\/play\/aethelgard-edu-rpg\?launch=%2Fgames%2Faethelgard-edu-rpg\.html"/);
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?playMode: "solo"/);
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?launchMode: "both"/);\n  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?roomHref: "\\/lounge/);
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?resultPolicy: "local-only"/);
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?enabled: true/);
});

test("Aethelgard safely renders chat and accepts question packs only from its same-origin parent", async () => {
  const html = await read("../public/games/aethelgard-edu-rpg.html");
  assert.match(html, /senderNode\.textContent/);
  assert.match(html, /messageNode\.textContent = text/);
  assert.match(html, /event\.origin !== window\.location\.origin/);
  assert.match(html, /event\.source !== window\.parent/);
  assert.match(html, /grisan-universe:aethelgard-question-bank/);
  assert.match(html, /const nextBank = \{ \.\.\.questionBank \}/);
  assert.match(html, /activeQuestionBank = nextBank/);
  assert.match(html, /activeQuestionBank\[category\]\?\.length \? activeQuestionBank\[category\] : questionBank\[category\]/);
});

test("Aethelgard gameplay inline JavaScript parses without syntax errors", async () => {
  const html = await read("../public/games/aethelgard-edu-rpg.html");
  const match = html.match(/<script>\s*([\s\S]*?)<\/script>/);
  assert.ok(match, "inline gameplay script exists");
  assert.doesNotThrow(() => new vm.Script(match[1], { filename: "aethelgard-edu-rpg.html" }));
});

test("Aethelgard HTML stays free of direct Supabase calls and recurring database writes", async () => {
  const html = await read("../public/games/aethelgard-edu-rpg.html");
  assert.doesNotMatch(html, /supabase|universe-games|GrisanUniverseResult/);
  assert.match(html, /function update\(\)/);
  assert.match(html, /function draw\(\)/);
  assert.match(html, /function loadNewQuestion\(\)/);
  assert.match(html, /function gainReward\(/);
});

test("authenticated Hub wrapper loads the assigned question pack before opening Aethelgard iframe", async () => {
  const route = await read("../app/games/play/[slug]/page.tsx");
  assert.match(route, /"aethelgard-edu-rpg": "\/games\/aethelgard-edu-rpg\.html"/);
  assert.match(route, /action: "aethelgard-question-pack"/);
  assert.match(route, /grisan-universe:aethelgard-question-bank/);
  assert.match(route, /isAethelgard \? !starting : Boolean\(sessionId\)/);
  assert.match(route, /event\.origin !== window\.location\.origin/);
});

test("player question endpoint authenticates players and reads only Aethelgard's assigned TKA package", async () => {
  const edge = await read("../supabase/functions/universe-games/index.ts");
  assert.match(edge, /auth\.auth\.getUser\(token\)/);
  assert.match(edge, /action === "aethelgard-question-pack"/);
  assert.match(edge, /eq\("game_id", "aethelgard-edu-rpg"\)/);
  assert.match(edge, /eq\("source_key", "tka-platform"\)/);
  assert.match(edge, /buildAethelgardQuestionBank/);
});

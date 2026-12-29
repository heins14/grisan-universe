import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("Aethelgard original is preserved and served as a standalone public game", async () => {
  const original = await read("../aethelgard_edu_rpg.html");
  const published = await read("../public/games/aethelgard-edu-rpg.html");
  assert.ok(original.includes("Aethelgard Edu-RPG"));
  assert.ok(published.includes("Aethelgard Edu-RPG"));
  assert.match(published, /id="gameCanvas"/);
  assert.match(published, /function startGame\(\)/);
  assert.match(published, /function gameLoop\(\)/);
  assert.match(published, /function startCombat\(monster\)/);
  assert.match(published, /function checkAnswer\(/);
  assert.match(published, /function winCombat\(\)/);
});

test("Aethelgard is registered in the shared Hub and Lounge discovery catalogue as solo local-only", async () => {
  const catalog = await read("../app/games/catalog.ts");
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?href: "\/games\/aethelgard-edu-rpg\.html"/);
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?playMode: "solo"/);
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?launchMode: "standalone"/);
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?resultPolicy: "local-only"/);
  assert.match(catalog, /id: "aethelgard-edu-rpg"[\s\S]*?enabled: true/);
});

test("Aethelgard provides an in-game Hub exit and safely renders player-entered chat and name text", async () => {
  const html = await read("../public/games/aethelgard-edu-rpg.html");
  assert.match(html, /id="hubExit" href="\/games"/);
  assert.match(html, /senderNode\.textContent/);
  assert.match(html, /messageNode\.textContent = text/);
  assert.match(html, /text\.textContent = `Selamat datang/);
  assert.doesNotMatch(html, /div\.innerHTML = `<span class="font-bold \${colorClass}"/);
});

test("Aethelgard inline gameplay script parses without syntax errors", async () => {
  const html = await read("../public/games/aethelgard-edu-rpg.html");
  const match = html.match(/<script>\s*([\s\S]*?)<\/script>/);
  assert.ok(match, "inline gameplay script exists");
  assert.doesNotThrow(() => new vm.Script(match[1], { filename: "aethelgard-edu-rpg.html" }));
});

test("Aethelgard remains independent from session and database write loops", async () => {
  const html = await read("../public/games/aethelgard-edu-rpg.html");
  assert.doesNotMatch(html, /supabase|universe-games|GrisanUniverseResult/);\n  assert.match(html, /event\.source !== window\.parent/);\n  assert.match(html, /grisan-universe:aethelgard-question-bank/);
  assert.match(html, /function update\(\)/);
  assert.match(html, /function draw\(\)/);
  assert.match(html, /function loadNewQuestion\(\)/);
  assert.match(html, /function gainReward\(/);
});

test("Aethelgard question bridge accepts only the same-origin Hub parent and retains built-in fallback", async () => {
  const html = await read("../public/games/aethelgard-edu-rpg.html");
  assert.match(html, /event\.origin !== window\.location\.origin/);
  assert.match(html, /event\.source !== window\.parent/);
  assert.match(html, /activeQuestionBank = \{\.\.\.questionBank,?\}/);
  assert.match(html, /activeQuestionBank\[category\]\?\.length \? activeQuestionBank\[category\] : questionBank\[category\]/);
});

test("authenticated Hub wrapper loads the assigned Aethelgard pack before opening the iframe", async () => {
  const route = await read("../app/games/play/[slug]/page.tsx");
  assert.match(route, /"aethelgard-edu-rpg": "\/games\/aethelgard-edu-rpg\.html"/);
  assert.match(route, /action: "aethelgard-question-pack"/);
  assert.match(route, /grisan-universe:aethelgard-question-bank/);
  assert.match(route, /event\.origin !== window\.location\.origin/);
});

test("player question endpoint is authenticated and reads only the package assigned to Aethelgard", async () => {
  const edge = await read("../supabase/functions/universe-games/index.ts");
  assert.match(edge, /auth\.auth\.getUser\(token\)/);
  assert.match(edge, /action === "aethelgard-question-pack"/);
  assert.match(edge, /eq\("game_id", "aethelgard-edu-rpg"\)/);
  assert.match(edge, /eq\("source_key", "tka-platform"\)/);
  assert.match(edge, /buildAethelgardQuestionBank/);
});

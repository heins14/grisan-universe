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
  assert.doesNotMatch(html, /supabase|universe-games|postMessage|GrisanUniverseResult/);
  assert.match(html, /function update\(\)/);
  assert.match(html, /function draw\(\)/);
  assert.match(html, /function loadNewQuestion\(\)/);
  assert.match(html, /function gainReward\(/);
});

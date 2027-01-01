import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
test("Monopoli import preserves original game functions while allowing documented Hub adapters", async () => {
 const [source, imported] = await Promise.all([read("../UploadGame/monopoli_edukasi_3d_petualangan_ilmu_kelas_6.html"),read("../public/games/monopoli-edukasi-3d.html")]);
 const names = (value) => [...value.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g)].map(match => match[1]);
 const originalFunctions = names(source);
 const importedFunctions = new Set(names(imported));
 assert.ok(originalFunctions.length >= 20, "source contains the original game functions");
 assert.deepEqual(originalFunctions.filter(name => !importedFunctions.has(name)), []);
 assert.match(imported, /const QUIZ_DATA = \{/);
 assert.match(imported, /grisan-universe:game-question-pack/);
});
test("the missing quiz dependencies are defined and all three built-in banks are valid", async () => {
 const html=await read("../public/games/monopoli-edukasi-3d.html");
 assert.match(html,/const QUIZ_DATA = \{/); assert.match(html,/function formatMath\(value\)/);
 const match=html.match(/const QUIZ_DATA = (\{[\s\S]*?\n    \})\s*;/);
 assert.ok(match,"question bank object exists");
 const banks=vm.runInNewContext("("+match[1]+")");
 assert.equal(banks.pecahan.length,16); assert.equal(banks.bulat.length,8); assert.equal(banks.bangun.length,8);
 for(const [name,questions] of Object.entries(banks)) for(const [index,q] of questions.entries()) {
  assert.equal(q.opts.length,4,name+" question "+index+" has four options");
  assert.ok(Number.isInteger(q.ans)&&q.ans>=0&&q.ans<q.opts.length,name+" question "+index+" answer index is valid");
  assert.equal(new Set(q.opts).size,4,name+" question "+index+" choices are distinct");
  assert.ok(q.q&&q.exp,name+" question "+index+" has prompt and explanation");
 }
});
test("the full inline game script parses and the original end-to-end game flow remains present", async () => {
 const html=await read("../public/games/monopoli-edukasi-3d.html");
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.ok(scripts.length>0,"inline game script exists");
 new vm.Script(scripts[scripts.length-1][1]);
 for(const marker of ["function startRollTurn()","function movePlayerSteps(pIdx, steps, onArrive)","function handleTileLanding(pIdx, gotDoubles)","function openPropertyManager(player, pIdx)","function endGame()","function saveGame()","function initGame(loaded = null)","monopoli_edukasi_3d_save","tile.type === 'property'","tile.type === 'tax'","tile.type === 'chance' || tile.type === 'chest'","player.inJail = true"]) assert.ok(html.includes(marker),"missing game flow: "+marker);
});
test("the import preserves original modes and is discoverable but not advertised as online multiplayer; result tracking is external", async () => {
 const html=await read("../public/games/monopoli-edukasi-3d.html");
 for(const marker of ['option value="ai"','option value="pvp2"','option value="pvp3"','option value="pecahan"','option value="bulat"','option value="bangun"']) assert.ok(html.includes(marker));
 const catalog=await read("../app/games/catalog.ts");
 assert.match(catalog,/id: "monopoli-edukasi-3d"[\s\S]*?href: "\/games\/play\/monopoli-edukasi-3d\?launch=/);
 assert.match(catalog,/id: "monopoli-edukasi-3d"[\s\S]*?playMode: "turn-based"/);
 assert.match(catalog,/id: "monopoli-edukasi-3d"[\s\S]*?launchMode: "standalone"/);
 assert.match(catalog,/id: "monopoli-edukasi-3d"[\s\S]*?resultPolicy: "record-on-finish"/);
 const page=await read("../app/games/page.tsx"); assert.match(page,/universeGames\.filter\(\(game\) => game\.enabled\)/);
});
test("Monopoli accepts only a same-origin TKA snapshot and falls back to its built-in bank", async () => {
 const html=await read("../public/games/monopoli-edukasi-3d.html");
 const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)?.[1] ?? "";
 new vm.Script(script);
 assert.match(script,/function applyUniverseQuestionPack\(payload, packageTitle\)/);
 assert.match(script,/function clearUniverseQuestionPack\(\)/);
 assert.match(script,/event.source !== window.parent/);
 assert.match(script,/event.origin !== window.location.origin/);
 assert.match(script,/value.slug !== 'monopoli-edukasi-3d'/);
 assert.match(script,/QUIZ_DATA\.tka = questions/);
 assert.match(script,/selectedBank = 'tka'/);
 assert.match(script,/PAKET SOAL GRISAN/);
 assert.match(script,/selectedBank === 'tka' && !Array.isArray\(QUIZ_DATA\.tka\)/);
 const saveStart = script.indexOf("function saveGame()");
 const saveEnd = script.indexOf("function initGame", saveStart);
 assert.ok(saveStart >= 0 && saveEnd > saveStart);
 assert.doesNotMatch(script.slice(saveStart, saveEnd), /QUIZ_DATA|questions/);
 assert.match(script, /option\.textContent = 'Paket TKA: '/);

});

test("full game regression command includes the Monopoli import checks", async () => {
 const pkg=JSON.parse(await read("../package.json")); assert.match(pkg.scripts["test:games"],/scripts\/monopoli-edukasi-3d\.test\.mjs/);
});

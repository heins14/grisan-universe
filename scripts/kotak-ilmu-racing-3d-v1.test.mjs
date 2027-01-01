import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("V1 import is based on the UploadGame source and keeps the source archive unchanged", async () => {
 const [source,html]=await Promise.all([read("../UploadGame/kotak_ilmu_racing_3d.html"),read("../public/games/kotak-ilmu-racing-3d.html")]);
 assert.ok(source.includes("Kotak Ilmu Racing"));
 assert.match(html, /Kotak Ilmu Racing 3D — Versi 1/);
 assert.ok(html.includes("const QUIZ_DATA = ["));
 assert.ok(html.includes("BATCH 188: dispose detached Three.js resources"));
 assert.ok(source.length > 70000);
});

test("the complete standalone runtime parses and every referenced DOM id exists exactly once", async () => {
 const html=await read("../public/games/kotak-ilmu-racing-3d.html");
 const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!/\bsrc\s*=/.test(m[1])&&m[2].trim());
 assert.equal(scripts.length,1);
 const runtime=scripts[0][2];
 assert.doesNotThrow(()=>new vm.Script(runtime));
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 const refs=[...runtime.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map(m=>m[1]);
 for(const id of new Set(refs)) assert.ok(ids.includes(id),"missing DOM element #"+id);
});

test("the built-in multiplication question bank has valid prompts, choices, and answers", async () => {
 const html=await read("../public/games/kotak-ilmu-racing-3d.html");
 const runtime=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!/\bsrc\s*=/.test(m[1])&&m[2].trim())[0][2];
 const match=runtime.match(/const QUIZ_DATA = (\[[\s\S]*?\n    \]);/);
 assert.ok(match);
 const bank=vm.runInNewContext("("+match[1]+")");
 assert.ok(bank.length>=8);
 for(const [i,q] of bank.entries()){
  assert.ok(q.q&&q.exp,"question "+i+" has prompt and explanation");
  assert.equal(q.opts.length,4);
  assert.ok(Number.isInteger(q.a)&&q.a>=0&&q.a<q.opts.length);
  assert.equal(new Set(q.opts).size,4);
 }
});

test("race lifecycle, quiz resolution, controls, pause, finish and replay remain connected", async () => {
 const html=await read("../public/games/kotak-ilmu-racing-3d.html");
 const runtime=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>!/\bsrc\s*=/.test(m[1])&&m[2].trim())[0][2];
 for(const marker of ["function initRace()","function startCountdown()","function openQuiz(isBonus = false, titleText = '')","function togglePause()","function finishRace()","btn-start-race').addEventListener('click', initRace","btn-play-again').addEventListener('click', initRace","btn-restart-pause').addEventListener('click', initRace","appMode = 'countdown'","appMode = 'racing'","appMode = 'paused'","appMode = 'quiz'","appMode = 'finished'","totalQuizAnswered++","totalQuizCorrect++","player.nitroTimer = 3.5","coinCount += 25","touchstart","touchmove","touchend","keydown","keyup"]) assert.ok(runtime.includes(marker),"missing race flow: "+marker);
 assert.match(runtime,/clearInterval\(activeQuizTimer\)/);
 assert.match(runtime,/btn-quiz-next/);
});

test("restart and character preview dispose previous Three.js resources", async () => {
 const html=await read("../public/games/kotak-ilmu-racing-3d.html");
 assert.match(html,/function disposeObject3D\(root\)/);
 assert.match(html,/racers\.forEach\(r => \{\s*scene\.remove\(r\.mesh\);\s*disposeObject3D\(r\.mesh\);\s*\}\);/);
 assert.match(html,/prevScene\.remove\(prevKart\);\s*disposeObject3D\(prevKart\);\s*prevKart = buildRacerMesh\(c\.id\);/);
 assert.match(html,/const geometries = new Set\(\);\s*const materials = new Set\(\);/);
});

test("bot slowdown affects the selected bot only; the race no longer has an unfair random player slowdown", async () => {
 const html=await read("../public/games/kotak-ilmu-racing-3d.html");
 assert.match(html,/const b = racers\[1 \+ Math\.floor\(Math\.random\(\) \* 4\)\];\s*b\.slowTimer = 2\.0;/);
 assert.doesNotMatch(html,/player\.slowTimer = 2\.0/);
 assert.ok(html.includes("activeQuizPackTitle || 'Perkalian Dasar'"));
 assert.doesNotMatch(html,/Soal Bonus Senjata/);
});

test("Hub exposes one canonical Kotak Racing entry and keeps the V1 route only for compatibility", async () => {
 const catalog=await read("../app/games/catalog.ts");
 assert.ok(!catalog.includes('href: "/games/kotak-ilmu-racing-v1"'));
 assert.doesNotMatch(catalog,/id: "kotak-ilmu-racing-v1"/);
 assert.match(catalog,/id: "kotak-ilmu-racing-v2"[\\s\\S]*?title: "Kotak Ilmu Racing 3D"/);
 assert.match(catalog,/id: "kotak-ilmu-racing-v2"[\\s\\S]*?playMode: "solo"/);
 assert.match(catalog,/id: "kotak-ilmu-racing-v2"[\\s\\S]*?launchMode: "standalone"/);
 assert.match(catalog,/id: "kotak-ilmu-racing-v2"[\\s\\S]*?resultPolicy: "local-only"/);
 const legacyPage=await read("../app/games/kotak-ilmu-racing-v1/page.tsx");
 assert.match(legacyPage,/slug="kotak-ilmu-racing-v1"/);
 const page=await read("../app/games/page.tsx");
 assert.match(page,/universeGames\\.filter\\(\\(game\\) => game\\.enabled\\)/);
});
test("standard game regression command includes the V1 test suite", async () => {
 const pkg=JSON.parse(await read("../package.json"));
 assert.match(pkg.scripts["test:games"],/scripts\/kotak-ilmu-racing-3d-v1\.test\.mjs/);
});

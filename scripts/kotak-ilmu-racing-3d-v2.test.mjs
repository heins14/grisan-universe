import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const html = await read("../public/games/kotak-ilmu-racing-3d-v2.html");
const scripts = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)].filter((m) => !/\\bsrc\\s*=/.test(m[1]) && m[2].trim());
assert.equal(scripts.length, 1, "V2 must keep one standalone inline runtime script");
const runtime = scripts[0][2];

test("V2 preserves the UploadGame racing experience and applies lifecycle corrections", async () => {
 const source = await read("../UploadGame/kotak_ilmu_racing_3d.html");
 assert.match(html, /Kotak Ilmu Racing 3D — Versi 2/);
 assert.match(runtime, /function disposeObject3D\\(root\\)/);
 assert.match(runtime, /racers\\.forEach\\(r => \\{\\s*scene\\.remove\\(r\\.mesh\\);\\s*disposeObject3D\\(r\\.mesh\\);/);
 assert.match(runtime, /b\\.slowTimer = 2\\.0;/);
 assert.doesNotMatch(runtime, /player\\.slowTimer = 2\\.0/);
 assert.match(runtime, /if \\(r\\.slowTimer > 0\\) r\\.slowTimer = Math\\.max\\(0, r\\.slowTimer - dt\\)/);
 assert.doesNotMatch(html, /Soal Bonus Senjata/);
 assert.ok(source.includes("const QUIZ_DATA = ["));
});
test("the complete inline runtime parses and every referenced DOM id exists exactly once", () => {
 assert.doesNotThrow(() => new vm.Script(runtime));
 const ids = [...html.matchAll(/\\bid="([^"]+)"/g)].map(m => m[1]);
 assert.equal(new Set(ids).size, ids.length, "DOM ids must be unique");
 const refs = [...runtime.matchAll(/getElementById\\(['"]([^'"]+)['"]\\)/g)].map(m => m[1]);
 for (const id of new Set(refs)) assert.ok(ids.includes(id), "missing DOM element #" + id);
});
test("built-in multiplication bank has valid prompts, choices, and answer indices", () => {
 const match = runtime.match(/const QUIZ_DATA = (\\[[\\s\\S]*?\\n    \\]);/);
 assert.ok(match, "built-in question array exists");
 const bank = vm.runInNewContext("(" + match[1] + ")");
 assert.ok(bank.length >= 8);
 for (const [i,q] of bank.entries()) {
  assert.ok(q.q && q.exp, "question " + i + " has prompt and explanation");
  assert.equal(q.opts.length, 4, "question " + i + " has four choices");
  assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, "question " + i + " has a valid answer index");
  assert.equal(new Set(q.opts).size, 4, "question " + i + " has distinct options");
 }
});
test("quiz timeout resolves once and exposes the continue action instead of freezing", () => {
 assert.match(runtime, /let quizResolved = false;/);
 assert.match(runtime, /if \\(quizResolved\\) return;\\s*quizResolved = true;/);
 assert.match(runtime, /timeLeft <= 0 && !quizResolved/);
 assert.match(runtime, /totalQuizAnswered\\+\\+;[\\s\\S]*?Waktu habis/);
 assert.match(runtime, /nextBtn\\.classList\\.remove\\('hidden'\\)/);
});
test("start, countdown, quiz, pause, finish, and replay paths remain connected", () => {
 for (const marker of ["function initRace()","function startCountdown()","function openQuiz(isBonus = false, titleText = '')","function togglePause()","function finishRace()","btn-start-race').addEventListener('click', initRace)","btn-play-again').addEventListener('click', initRace)","btn-restart-pause').addEventListener('click', initRace)","appMode = 'countdown'","appMode = 'racing'","appMode = 'paused'","appMode = 'quiz'","appMode = 'finished'","totalQuizCorrect","coinCount","nitroTimer","TOTAL_LAPS"]) assert.ok(runtime.includes(marker), "missing flow: " + marker);
});
test("touch, keyboard, audio, and pause-exit controls remain wired", () => {
 for (const marker of ["bindHold('btn-left', 'left')","bindHold('btn-right', 'right')","bindHold('btn-gas', 'gas')","touchstart","touchmove","touchend","keydown","keyup","window.addEventListener('blur'","btn-mute').addEventListener('click'","btn-exit-pause').addEventListener('click'"]) assert.ok(runtime.includes(marker), "missing control: " + marker);
});
test("Hub catalogue registers V2 as solo standalone and does not claim online rooms or server scoring", async () => {
 const catalog = await read("../app/games/catalog.ts");
 assert.match(catalog, /id: "kotak-ilmu-racing-v2"[\\s\\S]*?href: "\\/games\\/kotak-ilmu-racing-3d-v2\\.html"/);
 assert.match(catalog, /id: "kotak-ilmu-racing-v2"[\\s\\S]*?playMode: "solo"/);
 assert.match(catalog, /id: "kotak-ilmu-racing-v2"[\\s\\S]*?launchMode: "standalone"/);
 assert.match(catalog, /id: "kotak-ilmu-racing-v2"[\\s\\S]*?resultPolicy: "local-only"/);
 const page = await read("../app/games/page.tsx");
 assert.match(page, /universeGames\\.filter\\(\\(game\\) => game\\.enabled\\)/);
});
test("the standard game regression command includes the V2 test suite", async () => {
 const pkg = JSON.parse(await read("../package.json"));
 assert.match(pkg.scripts["test:games"], /scripts\\/kotak-ilmu-racing-3d-v2\\.test\\.mjs/);
});

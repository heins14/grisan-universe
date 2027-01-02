import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const html = await read("../public/games/ular-pecahan-fraction-io.html");
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, "standalone canvas runtime exists");
const runtime = scriptMatch[1];

function rational(value) {
  const text = String(value).trim();
  const mixed = text.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const fraction = text.match(/^(\d+)\/(\d+)$/);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  return Number(text);
}
function arithmetic(prompt) {
  const match = prompt.match(/^(.+?)\s*([+\-×÷])\s*(.+?)\s*=\s*\?$/);
  if (!match) return null;
  const left = rational(match[1]), right = rational(match[3]);
  return ({ "+": () => left + right, "-": () => left - right, "×": () => left * right, "÷": () => left / right })[match[2]]();
}

test("Fraction.io remains a distinct canvas arcade game, separate from Serpentine 3D", async () => {
  const source = await read("../UploadGame/ular_pecahan_fraction_io.html");
  const serpentine = await read("../public/games/serpentine-3d.html");
  assert.match(source, /<title>ULAR PECAHAN — Fraction.io Kelas 6 SD<\/title>/);
  assert.match(html, /<title>Ular Pecahan — Fraction.io Kelas 6 SD<\/title>/);
  assert.match(serpentine, /<title>Serpentine 3D — Ular Matematika<\/title>/);
  assert.match(html, /<canvas id="gameCanvas"/);
});

test("Fraction.io inline runtime parses and all static DOM IDs are unique and referenced IDs exist", () => {
  assert.doesNotThrow(() => new vm.Script(runtime));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  const refs = [...runtime.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map(m => m[1]);
  for (const id of new Set(refs)) assert.ok(ids.includes(id), "missing #" + id);
});

test("all 16 fraction questions have valid arithmetic and no duplicate or answer-equivalent distractors", () => {
  const match = runtime.match(/const QUIZ_DATA = (\[[\s\S]*?\n    \]);/);
  assert.ok(match, "question bank exists");
  const bank = vm.runInNewContext("(" + match[1] + ")");
  assert.equal(bank.length, 16);
  for (const [i,q] of bank.entries()) {
    const answer = rational(q.ans);
    const choices = q.options.map(rational);
    assert.ok(Number.isFinite(answer), "valid answer at question " + i);
    assert.equal(new Set(choices).size, choices.length, "distinct distractors at question " + i);
    assert.ok(choices.every(value => Math.abs(value-answer) > 1e-9), "no distractor equals answer at question " + i);
    const computed = arithmetic(q.q);
    if (computed !== null) assert.ok(Math.abs(computed-answer) < 1e-9, "correct arithmetic at question " + i);
  }
  assert.ok(Math.abs(rational(bank[8].ans) - 2/3) < 1e-9);
  assert.ok(Math.abs(rational(bank[9].ans) - 6/8) < 1e-9);
  assert.ok(Math.abs(rational(bank[10].ans) - 9/12) < 1e-9);
  assert.ok(Math.abs(rational(bank[11].ans) - 1.5) < 1e-9);
  assert.ok(Math.abs(rational(bank[12].ans) - 2.25) < 1e-9);
});

test("math rendering escapes HTML before adding stacked fraction markup", () => {
  const helper = runtime.match(/function escapeHTML\([\s\S]*?function formatMathHTML\(text\) \{[\s\S]*?\n    \}/);
  assert.ok(helper, "escaping and math helpers exist");
  const api = vm.runInNewContext(helper[0] + "\n({ escapeHTML, formatMathHTML })");
  const output = api.formatMathHTML("<img src=x onerror=alert(1)> 1/2");
  assert.ok(output.includes("&lt;img"));
  assert.ok(!output.includes("<img"));
  assert.ok(output.includes('class="frac"'));
});

test("player name is sanitized and leaderboard uses escaped text", () => {
  assert.match(runtime, /replace\(\/\[\^A-Z0-9 _-\]\/g, ""\)\.slice\(0, 16\)/);
  assert.match(runtime, /\$\{escapeHTML\(s\.name\)\}/);
});

test("new match, game over and browser focus loss reset held input", () => {
  assert.match(runtime, /function resetControls\(\)/);
  assert.match(runtime, /Object\.keys\(keys\)\.forEach\(key => delete keys\[key\]\)/);
  assert.match(runtime, /resetJoy\(\);/);
  assert.match(runtime, /boostHeld = false;/);
  assert.match(runtime, /window.addEventListener\("blur", resetControls\)/);
  assert.match(runtime, /function initWorld\(isPlayingNow = false\)[\s\S]*?resetControls\(\)/);
  assert.match(runtime, /function killPlayer\(reason\)[\s\S]*?resetControls\(\)/);
  assert.match(runtime, /pointercancel/);
  assert.match(runtime, /lostpointercapture/);
});

test("start, game-over, replay, question progression and power-ups remain wired", () => {
  for (const marker of [
    "function initWorld(isPlayingNow = false)", "function update(dt)", "function killPlayer(reason)",
    "function updateHUD()", "function spawnFractionTilesForCurrentQuestion()", "function activate2XGrow()",
    "function activateGhost()", 'getElementById("btnStartGame").addEventListener("click"' , 'getElementById("btnPlayAgain").addEventListener("click"',
    "currentQIdx = (currentQIdx + 1) % activeQuizData.length", "correctCount++", "wrongCount++",
    "function gameLoop(ts)", "requestAnimationFrame(gameLoop)"
  ]) assert.ok(runtime.includes(marker), "missing flow: " + marker);
  assert.match(html, /id="joystickBase"/);
  assert.match(html, /id="btnBoost"/);
  assert.match(html, /id="btn2xGrow"/);
  assert.match(html, /id="btnGhost"/);
});

test("joystick, keyboard, boost, mute, and hint controls are available", () => {
  for (const marker of ["pointerdown", "pointermove", "pointerup", "pointercancel", "lostpointercapture", "setPointerCapture",
    "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Digit1", "Digit2", "Space",
    "btnMute"]) assert.ok(runtime.includes(marker), "missing control: " + marker);
});

test("Fraction.io keeps its original local runtime while the Hub wrapper records final results", async () => {
  const [catalog, html] = await Promise.all([
    read("../app/games/catalog.ts"),
    read("../public/games/ular-pecahan-fraction-io.html"),
  ]);
  assert.ok(catalog.includes('href: "/games/play/ular-pecahan-fraction-io?launch=%2Fgames%2Fular-pecahan-fraction-io.html"'));
  assert.match(catalog, /id: "ular-pecahan-fraction-io"[\s\S]*?resultPolicy: "record-on-finish"/);
  assert.doesNotMatch(html, /supabase|fetch\(|XMLHttpRequest|GrisanUniverseResult/);
  const page = await read("../app/games/page.tsx");
  assert.match(page, /universeGames\.filter\(\(game\) => game\.enabled\)/);
});

test("standard game regression command includes Fraction.io tests", async () => {
  const pkg = JSON.parse(await read("../package.json"));
  assert.match(pkg.scripts["test:games"], /scripts\/ular-pecahan-fraction-io\.test\.mjs/);
});

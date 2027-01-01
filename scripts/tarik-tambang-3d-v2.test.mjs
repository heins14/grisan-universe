import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const html = await read("../public/games/tarik-tambang-3d-v2.html");
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, "standalone runtime script exists");
const runtime = scriptMatch[1];

function parseRational(input) {
  const value = String(input).trim();
  const mixed = value.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const fraction = value.match(/^(\d+)\/(\d+)$/);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  return Number(value);
}
function evaluatePrompt(prompt) {
  const expression = prompt.replace(/=\s*\?$/, "").trim();
  const match = expression.match(/^(.+?)\s*([+\-×÷])\s*(.+)$/);
  assert.ok(match, "supported arithmetic prompt: " + prompt);
  const left = parseRational(match[1]), right = parseRational(match[3]);
  return ({ "+": () => left + right, "-": () => left - right, "×": () => left * right, "÷": () => left / right })[match[2]]();
}

test("V2 runtime parses and all referenced DOM IDs are present and unique", () => {
  assert.doesNotThrow(() => new vm.Script(runtime));
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, "DOM IDs must be unique");
  const refs = [...runtime.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map(m => m[1]);
  for (const id of new Set(refs)) assert.ok(ids.includes(id), "missing DOM element #" + id);
});

test("all default class banks have valid and mathematically correct unique answer choices", () => {
  const match = runtime.match(/const DEFAULT_QUESTION_BANKS = (\[[\s\S]*?\n    \]);/);
  assert.ok(match, "default bank data exists");
  const banks = vm.runInNewContext("(" + match[1] + ")");
  assert.ok(banks.length >= 2);
  for (const bank of banks) {
    assert.ok(bank.id && bank.name && bank.questions.length >= 2);
    for (const [i,q] of bank.questions.entries()) {
      assert.equal(q.opts.length, 4, bank.id + " question " + i + " has four choices");
      assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, "valid answer index");
      const values = q.opts.map(parseRational);
      assert.equal(new Set(values).size, 4, bank.id + " question " + i + " choices are mathematically distinct");
      assert.ok(Math.abs(evaluatePrompt(q.q) - values[q.a]) < 1e-9, bank.id + " question " + i + " answer is correct");
    }
  }
});

test("stored question banks are normalized and malformed or unsafe data falls back to defaults", () => {
  const match = runtime.match(/const DEFAULT_QUESTION_BANKS = (\[[\s\S]*?\n    \]);/);
  const helpers = runtime.match(/function cloneDefaultQuestionBanks\([\s\S]*?function loadBanks\(\)/);
  assert.ok(match && helpers);
  const helperSource = helpers[0].replace(/function loadBanks\(\)[\s\S]*$/, "");
  const api = vm.runInNewContext("const DEFAULT_QUESTION_BANKS = (" + match[1] + ");\n" + helperSource + "\n({ normalizeQuestionBanks, isValidQuestion })");
  const defaults = api.normalizeQuestionBanks(null);
  assert.ok(defaults.length >= 2);
  const invalid = [{ id: "x", name: "bad", questions: [{ q: "x", opts: ["a"], a: 8 }] }];
  assert.equal(api.normalizeQuestionBanks(invalid)[0].id, defaults[0].id);
  assert.equal(api.isValidQuestion({ q: "1+1", opts: ["2","2","3","4"], a: 0 }), false);
});

test("user-authored math text is escaped before fraction markup is generated", () => {
  const helper = runtime.match(/function escapeHTML\([\s\S]*?function formatMath\(text\) \{[\s\S]*?\n    \}/);
  assert.ok(helper, "escape and math formatting helpers exist");
  const api = vm.runInNewContext(helper[0] + "\n({ escapeHTML, formatMath })");
  const formatted = api.formatMath("<img src=x onerror=alert(1)> 1/2");
  assert.ok(formatted.includes("&lt;img"));
  assert.ok(!formatted.includes("<img"));
  assert.ok(formatted.includes('class="frac"'));
});

test("pause and resume cannot leave an answered team locked without its next question", () => {
  assert.match(runtime, /const pendingQuestionTeams = new Set\(\)/);
  assert.match(runtime, /function scheduleQuestionAdvance\(team\)/);
  assert.match(runtime, /function resumePendingQuestions\(\)/);
  assert.match(runtime, /resumePendingQuestions\(\);\s*if \(gameMode === "ai"\) scheduleAI\(\)/);
  assert.match(runtime, /pendingQuestionTeams\.clear\(\)/);
  assert.match(runtime, /scheduleQuestionAdvance\(team\)/);
});

test("AI and local two-player modes, pause, restart, and winner flow remain connected", () => {
  for (const marker of [
    "function setMode(m)", "function startGame()",
    "function openPauseModal()", "function closePauseModal()", "function resetMatch()",
    "function answerQuestion(team, idx, btnEl)", "function scheduleAI()", "function showWin(winner)",
    "function backToMenu()", "function openBankModal()", "function selectBank(id)",
    "Math.abs(targetRopePos) >= 5", 'gameMode === "ai"'
  ]) assert.ok(runtime.includes(marker), "missing game-flow marker: " + marker);
  assert.ok(html.includes("onclick=\"setMode('ai')\""));
  assert.ok(html.includes("onclick=\"setMode('2p')\""));
});

test("TKA question snapshot is accepted only from the same-origin parent and stays transient", () => {
  assert.match(runtime, /window.addEventListener\("message", event =>/);
  assert.match(runtime, /event.source !== window.parent/);
  assert.match(runtime, /event.origin !== window.location.origin/);
  assert.match(runtime, /value.type !== "grisan-universe:game-question-pack"/);
  assert.match(runtime, /applyUniverseQuestionPack\(value.questions, value.packageTitle\)/);
  assert.match(runtime, /questionBanks = \[bank\]/);
  assert.match(runtime, /questionBanks\.filter\(bank => bank.id !== "grisan-tka-snapshot"\)/);
});

test("TKA question snapshot is accepted only from the same-origin parent and stays transient", () => {
  assert.match(runtime, /window.addEventListener\("message", event =>/);
  assert.match(runtime, /event.source !== window.parent/);
  assert.match(runtime, /event.origin !== window.location.origin/);
  assert.match(runtime, /value.type !== "grisan-universe:game-question-pack"/);
  assert.match(runtime, /applyUniverseQuestionPack\(value.questions, value.packageTitle\)/);
  assert.match(runtime, /questionBanks = \[bank\]/);
  assert.match(runtime, /questionBanks\.filter\(bank => bank.id !== "grisan-tka-snapshot"\)/);
});

test("local bank editor validates input size, option uniqueness, and answer bounds", () => {
  assert.match(runtime, /getActiveBank\(\)\.questions\.length >= 200/);
  assert.match(runtime, /new Set\(opts\)\.size !== 4/);
  assert.match(runtime, /a < 0 \|\| a > 3/);
  assert.match(runtime, /questionBanks = normalizeQuestionBanks\(saved \? JSON\.parse\(saved\) : null\)/);
  assert.match(runtime, /localStorage\.setItem\("tt3d_banks_v1"/);
});

test("V2 catalogue entry is standalone/local-only and does not claim online room support", async () => {
  const catalog = await read("../app/games/catalog.ts");
  assert.match(catalog, /id: "tarik-tambang-3d-v2"[\s\S]*?href: "\/games\/tarik-tambang-3d-v2\.html"/);
  assert.match(catalog, /id: "tarik-tambang-3d-v2"[\s\S]*?launchMode: "standalone"/);
  assert.match(catalog, /id: "tarik-tambang-3d-v2"[\s\S]*?resultPolicy: "local-only"/);
  assert.match(catalog, /id: "tarik-tambang-3d-v2"[\s\S]*?playMode: "cooperative"/);
});

test("standard game regression command includes the Tarik Tambang V2 suite", async () => {
  const pkg = JSON.parse(await read("../package.json"));
  assert.match(pkg.scripts["test:games"], /scripts\/tarik-tambang-3d-v2\.test\.mjs/);
});

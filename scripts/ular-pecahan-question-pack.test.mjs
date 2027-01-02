import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL(path, import.meta.url), "utf8");
function getRuntime(html) {
  const start = html.lastIndexOf("<script>");
  const end = html.lastIndexOf("</script>");
  assert.ok(start >= 0 && end > start, "inline game runtime exists");
  return html.slice(start + "<script>".length, end);
}
function receiverFor(runtime) {
  const start = runtime.indexOf("let activeQuizData = QUIZ_DATA;");
  const end = runtime.indexOf("/* Helper: Ubah string pecahan menjadi HTML bertumpuk */", start);
  assert.ok(start >= 0 && end > start, "fraction snapshot receiver block exists");
  let listener;
  const parent = {};
  const sandbox = {
    QUIZ_DATA: [{ q: "1/2 + 1/4 = ?", ans: "3/4", options: ["3/8", "1/3", "5/4"] }],
    window: {
      parent,
      location: { origin: "https://grisan.test" },
      addEventListener: (name, callback) => { if (name === "message") listener = callback; },
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(runtime.slice(start, end) + "\nglobalThis.__state = () => ({ bank: activeQuizData, title: activeQuizPackTitle, isFractionToken });", sandbox);
  return { listener, parent, state: () => sandbox.__state() };
}

test("Ular Pecahan accepts only same-origin parent snapshots for its own slug", async () => {
  const runtime = getRuntime(await read("../public/games/ular-pecahan-fraction-io.html"));
  const { listener, parent, state } = receiverFor(runtime);
  const valid = {
    type: "grisan-universe:game-question-pack",
    slug: "ular-pecahan-fraction-io",
    packageTitle: "Pecahan Kelas 6",
    questions: [
      { q: "1/2 + 1/4 = ?", ans: "3/4", options: ["3/8", "1/3", "5/4"] },
      { q: "2/3 + 1/6 = ?", ans: "5/6", options: ["3/9", "1/2", "7/6"] },
    ],
  };
  listener({ source: {}, origin: "https://grisan.test", data: valid });
  assert.equal(state().bank.length, 1);
  listener({ source: parent, origin: "https://other.test", data: valid });
  assert.equal(state().bank.length, 1);
  listener({ source: parent, origin: "https://grisan.test", data: { ...valid, slug: "other-game" } });
  assert.equal(state().bank.length, 1);
  listener({ source: parent, origin: "https://grisan.test", data: { ...valid, questions: [valid.questions[0]] } });
  assert.equal(state().bank.length, 1);
  listener({ source: parent, origin: "https://grisan.test", data: valid });
  assert.equal(state().bank.length, 2);
  assert.equal(state().bank[0].ans, "3/4");
  assert.equal(state().bank[0].options.length, 3);
  assert.equal(state().title, "Pecahan Kelas 6");
  assert.equal(state().isFractionToken("1 1/2"), true);
  assert.equal(state().isFractionToken("7/0"), false);
  assert.equal(state().isFractionToken("jawaban"), false);
});

test("Ular Pecahan rejects non-fraction, duplicate, and malformed answer tiles", async () => {
  const runtime = getRuntime(await read("../public/games/ular-pecahan-fraction-io.html"));
  const { listener, parent, state } = receiverFor(runtime);
  const invalid = {
    type: "grisan-universe:game-question-pack",
    slug: "ular-pecahan-fraction-io",
    questions: [
      { q: "Berapakah hasilnya?", ans: "42", options: ["3/8", "1/3", "5/4"] },
      { q: "1/2 + 1/4 = ?", ans: "jawaban", options: ["3/8", "1/3", "5/4"] },
      { q: "1/2 + 1/4 = ?", ans: "3/4", options: ["3/8", "3/8", "5/4"] },
      { q: "1/2 + 1/4 = ?", ans: "3/4", options: ["3/8", "1/3", "jawaban"] },
    ],
  };
  listener({ source: parent, origin: "https://grisan.test", data: invalid });
  assert.equal(state().bank.length, 1, "the built-in bank remains when fewer than two valid rows survive");
});

test("the question HUD, tile generation, and progression use the active snapshot", async () => {
  const runtime = getRuntime(await read("../public/games/ular-pecahan-fraction-io.html"));
  assert.ok(runtime.includes("const q = activeQuizData[currentQIdx];"));
  assert.ok(runtime.includes("(currentQIdx + 1) % activeQuizData.length"));
  assert.ok(runtime.includes("Soal ${currentQIdx + 1}/${activeQuizData.length}"));
  assert.ok(runtime.includes("activeQuizPackTitle"));
  assert.ok(runtime.includes("formatMathHTML(q.q)"));
  assert.ok(runtime.includes("formatMathHTML(q.ans)"));
});

test("the wrapper makes one snapshot request, filters fraction-compatible questions, and preserves built-in fallback", async () => {
  const launcher = await read("../app/games/ular-pecahan-launch.tsx");
  assert.equal((launcher.match(/functions\.invoke\("game-question-pack"/g) ?? []).length, 1);
  assert.ok(launcher.includes('slug: "ular-pecahan-fraction-io"'));
  assert.ok(launcher.includes("isFractionToken"));
  assert.ok(launcher.includes("item.options.filter((_: string, index: number) => index !== item.answerIndex)"));
  assert.ok(launcher.includes('data.mode === "tka" && fractionPack.length >= 2'));
  assert.ok(launcher.includes("Game tetap memakai bank bawaan."));
  assert.ok(launcher.includes("window.location.origin"));
  assert.ok(!launcher.includes("localStorage"));
});

test("Hub and Lounge catalogue both open the fraction question-pack wrapper", async () => {
  const catalog = await read("../app/games/catalog.ts");
  const lounge = await read("../app/lounge/room.tsx");
  const admin = await read("../app/admin/questions/question-bank.tsx");
  const page = await read("../app/games/ular-pecahan-fraction-io/page.tsx");
  assert.ok(catalog.includes('href: "/games/play/ular-pecahan-fraction-io?launch='));
  assert.ok(lounge.includes("const loungeGames = universeGames.filter((game) => game.enabled)"));
  assert.ok(lounge.includes("href={game.href}"));
  assert.ok(admin.includes('game.id==="ular-pecahan-fraction-io"'));
  assert.ok(page.includes("UlarPecahanLaunch"));
});

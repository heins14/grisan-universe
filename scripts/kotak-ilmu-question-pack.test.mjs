import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL(path, import.meta.url), "utf8");
const cases = [
  ["kotak-ilmu-racing-v1", "../public/games/kotak-ilmu-racing-3d.html"],
  ["kotak-ilmu-racing-v2", "../public/games/kotak-ilmu-racing-3d-v2.html"],
];

function getRuntime(html) {
  const start = html.lastIndexOf("<script>");
  const end = html.lastIndexOf("</script>");
  assert.ok(start >= 0 && end > start, "inline game runtime exists");
  return html.slice(start + "<script>".length, end);
}

function receiverFor(runtime, slug) {
  const start = runtime.indexOf("let activeQuizData = QUIZ_DATA;");
  const end = runtime.indexOf("// =========================================================================\n    // 2. AUDIO", start);
  assert.ok(start >= 0 && end > start, slug + " message receiver block exists");
  let listener;
  const parent = {};
  const sandbox = {
    QUIZ_DATA: [{ q: "Soal bawaan", opts: ["A", "B", "C", "D"], a: 0, exp: "Bawaan" }],
    window: {
      parent,
      location: { origin: "https://grisan.test" },
      addEventListener: (name, callback) => { if (name === "message") listener = callback; },
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(runtime.slice(start, end) + "\nglobalThis.__state = () => ({ bank: activeQuizData, title: activeQuizPackTitle, escape: escapeQuizText });", sandbox);
  return { listener, parent, state: () => sandbox.__state() };
}

for (const [slug, path] of cases) {
  test(slug + " accepts only same-origin parent question snapshots and maps them to the game bank", async () => {
    const runtime = getRuntime(await read(path));
    const { listener, parent, state } = receiverFor(runtime, slug);
    const valid = {
      type: "grisan-universe:game-question-pack",
      slug,
      packageTitle: "Paket Matematika",
      questions: [
        { question: "Hitung <b>6 × 7</b>", options: ["36", "42", "48", "54"], answerIndex: 1, explanation: "Jawaban <img src=x> 42" },
        { question: "Hitung 8 × 5", options: ["35", "40", "45", "50"], answerIndex: 1, explanation: "8 × 5 = 40" },
      ],
    };
    listener({ source: {}, origin: "https://grisan.test", data: valid });
    assert.equal(state().bank.length, 1, "messages from another window are ignored");
    listener({ source: parent, origin: "https://other.test", data: valid });
    assert.equal(state().bank.length, 1, "messages from another origin are ignored");
    listener({ source: parent, origin: "https://grisan.test", data: { ...valid, slug: "different-game" } });
    assert.equal(state().bank.length, 1, "a snapshot for another game is ignored");
    listener({ source: parent, origin: "https://grisan.test", data: { ...valid, questions: [valid.questions[0]] } });
    assert.equal(state().bank.length, 1, "a one-question pack cannot replace the built-in bank");
    listener({ source: parent, origin: "https://grisan.test", data: valid });
    assert.equal(state().bank.length, 2);
    assert.equal(state().bank[0].q, "Hitung <b>6 × 7</b>");
    assert.equal(state().bank[0].a, 1);
    assert.equal(state().bank[0].exp, "Jawaban <img src=x> 42");
    assert.equal(state().title, "Paket Matematika");
    assert.equal(state().escape('<img src="x"> &'), "&lt;img src=&quot;x&quot;&gt; &amp;");
  });

  test(slug + " uses the snapshot for quizzes and escapes every dynamic feedback value", async () => {
    const runtime = getRuntime(await read(path));
    assert.ok(runtime.includes("const qData = activeQuizData[Math.floor(Math.random() * activeQuizData.length)];"));
    assert.ok(runtime.includes("quizBankLabel = activeQuizPackTitle || 'Perkalian Dasar'"));
    assert.ok(runtime.includes("document.getElementById('quiz-question').textContent = qData.q;"));
    assert.ok(runtime.includes("b.textContent = `${letters[idx]}. ${opt}`;"));
    assert.ok(runtime.includes("${escapeQuizText(qData.exp)}"));
    assert.ok(runtime.includes("${escapeQuizText(qData.opts[qData.a])}"));
    assert.ok(!runtime.includes("${qData.exp}"));
    assert.ok(!runtime.includes("${qData.opts[qData.a]}"));
  });
}

test("the shared launch wrapper loads one snapshot, keeps built-in fallback, and sends a same-origin message", async () => {
  const launcher = await read("../app/games/kotak-ilmu-racing-launch.tsx");
  assert.equal((launcher.match(/functions\.invoke\("game-question-pack"/g) ?? []).length, 1);
  assert.ok(launcher.includes('data.mode === "tka" && pack.length >= 2'));
  assert.ok(launcher.includes('type: "grisan-universe:game-question-pack"'));
  assert.ok(launcher.includes("window.location.origin"));
  assert.ok(launcher.includes("crypto.randomUUID()"));
  assert.ok(launcher.includes("Game tetap memakai bank bawaan."));
  assert.ok(!launcher.includes("localStorage"));
  const v1 = await read("../app/games/kotak-ilmu-racing-v1/page.tsx");
  const v2 = await read("../app/games/kotak-ilmu-racing-v2/page.tsx");
  assert.ok(v1.includes('slug="kotak-ilmu-racing-v1"'));
  assert.ok(v1.includes('gameSrc="/games/kotak-ilmu-racing-3d.html"'));
  assert.ok(v2.includes('slug="kotak-ilmu-racing-v2"'));
  assert.ok(v2.includes('gameSrc="/games/kotak-ilmu-racing-3d-v2.html"'));
});

test("Hub and Lounge catalogue links point to the question-pack launch wrappers", async () => {
  const catalog = await read("../app/games/catalog.ts");
  const lounge = await read("../app/lounge/room.tsx");
  assert.ok(!catalog.includes('href: "/games/kotak-ilmu-racing-v1"'), "legacy V1 wrapper is retained but not listed as a separate game");
  assert.ok(catalog.includes('href: "/games/kotak-ilmu-racing-v2"'));
  assert.ok(lounge.includes("const loungeGames = universeGames.filter((game) => game.enabled)"));
  assert.ok(lounge.includes("href={game.href}"));
});

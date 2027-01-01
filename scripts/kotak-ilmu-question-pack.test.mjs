import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL(path, import.meta.url), "utf8");
const cases = [
  ["kotak-ilmu-racing-v1", "../public/games/kotak-ilmu-racing-3d.html"],
  ["kotak-ilmu-racing-v2", "../public/games/kotak-ilmu-racing-3d-v2.html"],
];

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
    const html = await read(path);
    const runtime = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)].filter(m => !/\\bsrc\\s*=/.test(m[1]) && m[2].trim())[0][2];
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

  test(slug + " uses the assigned snapshot only for quiz selection and escapes feedback markup", async () => {
    const html = await read(path);
    const runtime = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)].filter(m => !/\\bsrc\\s*=/.test(m[1]) && m[2].trim())[0][2];
    assert.match(runtime, /const qData = activeQuizData\\[Math\\.floor\\(Math\\.random\\(\\) \\* activeQuizData\\.length\\)\\]/);
    assert.match(runtime, /quizBankLabel = activeQuizPackTitle \\|\\| 'Perkalian Dasar'/);
    assert.match(runtime, /quiz-question'\\)\\.textContent = qData\\.q/);
    assert.match(runtime, /b\\.textContent = `\\$\\{letters\\[idx\\]\\}\\. \\{opt\\}`/);
    assert.doesNotMatch(runtime, /\\$\\{qData\\.exp\\}/);
    assert.doesNotMatch(runtime, /\\$\\{qData\\.opts\\[qData\\.a\\]\\}/);
    assert.match(runtime, /function escapeQuizText\\(value\\)/);
  });
}

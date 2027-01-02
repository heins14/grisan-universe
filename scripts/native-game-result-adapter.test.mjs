import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

function runAdapter(slug, elements) {
  const observers = [];
  const calls = [];
  const listeners = [];
  const injectedStyles = [];
  const window = {
    addEventListener: (name, callback) => listeners.push([name, callback]),
    GrisanUniverseResult: {
      submit: (result) => { calls.push(["submit", result]); return true; },
      requestNextRound: async () => { calls.push(["next"]); return true; },
    },
  };
  const document = {
    currentScript: { src: "https://example.test/games/native-game-result-adapter.js?slug=" + slug },
    createElement: () => ({ textContent: "" }),
    head: { appendChild: (node) => injectedStyles.push(node) },
    getElementById: (id) => elements[id] ?? null,
  };
  class MutationObserver {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe() {}
  }
  vm.runInNewContext(adapterSource, { window, document, MutationObserver, URLSearchParams, Number, Promise });
  return { observers, calls, listeners, injectedStyles };
}

const adapterSource = await read("../public/games/native-game-result-adapter.js");

test("native adapter reports Aethelgard mission completion without modifying the source game", () => {
  const dialog = { textContent: "Progres misimu: 2 / 3 monster." };
  const { observers, calls } = runAdapter("aethelgard-edu-rpg-3d", {
    npcModalText: dialog,
    hudLevel: { textContent: "3" },
    hudGold: { textContent: "70" },
  });
  assert.equal(calls.length, 0);
  dialog.textContent = "Kamu sudah menyelesaikan misi utama!";
  observers[0].callback();
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "submit");
  assert.equal(calls[0][1].slug, "aethelgard-edu-rpg-3d");
  assert.equal(calls[0][1].metrics.objectiveCompleted, true);
  assert.deepEqual(Array.from(calls[0][1].answers), []);
  assert.equal(JSON.stringify(calls[0][1].metrics), JSON.stringify({
    correctCount: 0, totalQuestions: 0, objectiveCompleted: true, elapsedMs: 1,
  }));
});


test("Aethelgard 3D quiz feedback is counted by the external adapter without source changes", () => {
  const feedback = {
    textContent: "",
    classList: { contains: (name) => name === "hidden" },
  };
  const dialog = { textContent: "" };
  const { observers, calls, injectedStyles } = runAdapter("aethelgard-edu-rpg-3d", {
    npcModalText: dialog,
    quizFeedback: feedback,
    hudGold: { textContent: "20" },
  });
  assert.equal(injectedStyles.length, 0);
  feedback.classList.contains = () => false;
  feedback.textContent = "Benar! -10 HP";
  observers[0].callback();
  dialog.textContent = "Kamu sudah menyelesaikan misi utama!";
  observers[1].callback();
  assert.equal(calls[0][1].metrics.correctCount, 1);
  assert.equal(calls[0][1].metrics.totalQuestions, 1);
  assert.equal(calls[0][1].metrics.objectiveCompleted, true);
});

test("native adapter reports Legenda Pecahan match end and requests a fresh platform session on replay", async () => {
  const classes = new Set(["hidden"]);
  const modal = { classList: { contains: (name) => classes.has(name) } };
  const feedback = { textContent: "", classList: { contains: (name) => name === "hidden" } };
  const { observers, calls } = runAdapter("legenda-pecahan-3d", {
    "gameover-modal": modal,
    "mvp-score": { textContent: "240 Poin" },
    "go-title": { textContent: "KEMENANGAN TIM BIRU!" },
    "quiz-feedback": feedback,
  });
  feedback.classList.contains = () => false;
  feedback.textContent = "BENAR! Jawaban benar.";
  observers[0].callback();
  classes.delete("hidden");
  observers[1].callback();
  assert.equal(calls[0][0], "submit");
  assert.equal(calls[0][1].score, 240);
  assert.equal(calls[0][1].metrics.correctCount, 1);
  assert.equal(calls[0][1].metrics.totalQuestions, 1);
  assert.equal(calls[0][1].metrics.objectiveCompleted, true);
  classes.add("hidden");
  observers[1].callback();
  await Promise.resolve();
  await Promise.resolve();
  assert.ok(calls.some((call) => call[0] === "next"));
});

test("external adapters record final results for the remaining standalone games without changing their source files", () => {
  const cases = [
    ["tarik-tambang-3d", { finish: { classList: { contains: (name) => name === "hidden" } }, winnerText: { textContent: "Skor tarikan akhir: Merah 2 — Biru 3." } }, 5],
    ["tarik-tambang-3d-v2", { "win-screen": { classList: { contains: (name) => name === "hidden" } }, "win-score-blue": { textContent: "4" }, "win-score-red": { textContent: "3" } }, 7],
    ["kotak-ilmu-racing-v1", { "result-screen": { classList: { contains: (name) => name === "hidden" } }, "res-score": { textContent: "1.250" } }, 1250],
    ["kotak-ilmu-racing-v2", { "result-screen": { classList: { contains: (name) => name === "hidden" } }, "res-score": { textContent: "980" } }, 980],
    ["monopoli-edukasi-3d", { "end-modal": { classList: { contains: (name) => name === "hidden" } }, "winner-subtitle": { textContent: "Juara: Pemain dengan Total Kekayaan 1.200 Koin!" } }, 1200],
    ["ular-pecahan-fraction-io", { gameOverScreen: { classList: { contains: (name) => name === "hidden" } }, finalScore: { textContent: "345" } }, 345],
    ["serpentine-3d", { end: { classList: { contains: (name) => name === "hidden" } }, finalScore: { textContent: "270" } }, 270],
    ["tantangan-ingatan", { finish: { classList: { contains: (name) => name === "hidden" } }, pairs: { textContent: "6/6" } }, 6],
  ];
  for (const [slug, elements, score] of cases) {
    const { observers, calls } = runAdapter(slug, elements);
    const modal = Object.values(elements)[0];
    modal.classList.contains = (name) => false;
    observers[0].callback();
    assert.equal(calls[0][0], "submit", slug + " submits only after the final overlay appears");
    assert.equal(calls[0][1].slug, slug);
    assert.equal(calls[0][1].score, score, slug + " preserves the native score separately");
    assert.deepEqual(Array.from(calls[0][1].answers), []);
  }
});


test("Dikejar Macan and Charlie Sirkus distinguish victory from game over for objective rewards", () => {
  for (const [slug, successScore] of [["dikejar-macan", "450"], ["charlie-sirkus-3d", "620"]]) {
    const hidden = { classList: { contains: () => true } };
    const victory = { classList: { contains: (name) => name === "hidden" } };
    const { observers, calls } = runAdapter(slug, {
      "gameover-screen": hidden,
      "victory-screen": victory,
      "go-score": { textContent: "180" },
      "vic-score": { textContent: successScore },
    });
    victory.classList.contains = () => false;
    observers[0].callback();
    assert.equal(calls[0][0], "submit");
    assert.equal(calls[0][1].score, Number(successScore));
    assert.equal(calls[0][1].metrics.objectiveCompleted, true);
  }
});

test("Aethelgard 2D reports the existing mission completion text while retaining its question-bank flow", () => {
  const dialog = { textContent: "Misi belum selesai." };
  const { observers, calls } = runAdapter("aethelgard-edu-rpg", {
    npcModalText: dialog,
    hudGold: { textContent: "85" },
  });
  assert.equal(calls.length, 0);
  dialog.textContent = "Luar biasa! Kamu sangat cerdas dan pemberani! Ini hadiahmu.";
  observers[0].callback();
  assert.equal(calls[0][0], "submit");
  assert.equal(calls[0][1].score, 85);
  assert.equal(calls[0][1].metrics.objectiveCompleted, true);
});

test("catalog launches both untouched source files through the external adapter", async () => {
  const catalog = await read("../app/games/catalog.ts");
  const player = await read("../app/games/play/[slug]/page.tsx");
  assert.match(catalog, /games\/play\/aethelgard-edu-rpg-3d\?launch=/);
  assert.match(catalog, /games\/play\/legenda-pecahan-3d\?launch=/);
  assert.match(catalog, /id: "aethelgard-edu-rpg-3d"[\s\S]*?resultPolicy: "record-on-finish"/);
  assert.match(catalog, /id: "legenda-pecahan-3d"[\s\S]*?resultPolicy: "record-on-finish"/);
  assert.match(player, /native-game-result-adapter\.js\?slug=/);
  assert.match(player, /universe-result-bridge\.js/);
  assert.match(player, /action: "start", slug/);
});

test("server registry seeds one fixed completion event per native game; source remains unchanged", async () => {
  const migration = await read("../supabase/migrations/20270102010000_register_native_3d_game_result_sessions.sql");
  assert.match(migration, /aethelgard-edu-rpg-3d/);
  assert.match(migration, /legenda-pecahan-3d/);
  assert.match(migration, /points_per_correct/);
  assert.match(migration, /native_score integer/);
  assert.match(migration, /on conflict \(slug\) do update/);
  const remainingMigration = await read("../supabase/migrations/20270102020000_register_remaining_native_game_result_sessions.sql");
  for (const slug of [
    "aethelgard-edu-rpg", "tarik-tambang-3d", "tarik-tambang-3d-v2",
    "kotak-ilmu-racing-v1", "kotak-ilmu-racing-v2", "monopoli-edukasi-3d",
    "ular-pecahan-fraction-io", "serpentine-3d", "tantangan-ingatan",
  ]) assert.ok(remainingMigration.includes("'" + slug + "'"), "missing server result registry entry: " + slug);
  assert.match(remainingMigration, /points_per_correct/);
  assert.match(remainingMigration, /on conflict \(slug\) do update/);
  const parity = await read("../scripts/aethelgard-legenda-3d.test.mjs");
  assert.match(parity, /byte-for-byte/);
  const nativeRewards = await read("../supabase/migrations/20270102090000_native_game_objective_time_rewards.sql");
  assert.match(nativeRewards, /'dikejar-macan'/);
  assert.match(nativeRewards, /'charlie-sirkus-3d'/);
  assert.match(nativeRewards, /points_per_correct = 0/);
  const edge = await read("../supabase/functions/universe-games/index.ts");
  assert.ok(edge.includes("body.score"));
  assert.ok(edge.includes("native_score: nativeScore"));
  assert.match(edge, /if \(sessionInfo\.game_slug\)/);
  const adapter = await read("../public/games/native-game-result-adapter.js");
  assert.doesNotMatch(adapter, /objectiveDisabled: true/);
  assert.match(adapter, /objectiveId: "go-title"/);
  const fairRewards = await read("../supabase/migrations/20270102130000_fair_game_score_conversion.sql");
  assert.match(fairRewards, /score_bonus := least\(50, floor\(p_native_score::numeric \/ 100\)::integer\)/);
  assert.match(fairRewards, /reward_points := 10 \+ \(p_correct_count \* 10\) \+ objective_bonus \+ time_bonus \+ score_bonus/);
  assert.match(fairRewards, /scoreBonus/);
});


test("native game score conversion is consistent, additive, and softly capped", () => {
  const convert = score => Math.min(50, Math.floor(score / 100));
  assert.equal(convert(0), 0);
  assert.equal(convert(99), 0);
  assert.equal(convert(100), 1);
  assert.equal(convert(1250), 12);
  assert.equal(convert(5000), 50);
  assert.equal(convert(900000), 50);
  const total = (correct, score, objective = 0, record = 0) =>
    10 + correct * 10 + objective + record + convert(score);
  assert.equal(total(3, 1250, 10, 10), 72);
  assert.equal(total(0, 900000), 60);
  assert.equal(total(5, 0), 60);
});

test("Legenda Pecahan grants objective bonus only when the final result is a win", () => {
  for (const [title, expected] of [
    ["KEMENANGAN TIM BIRU!", true],
    ["TIM MERAH MENANG!", true],
    ["PERTANDINGAN BERAKHIR", false],
  ]) {
    const classes = new Set(["hidden"]);
    const modal = { classList: { contains: name => classes.has(name) } };
    const { observers, calls } = runAdapter("legenda-pecahan-3d", {
      "gameover-modal": modal,
      "mvp-score": { textContent: "240 Poin" },
      "go-title": { textContent: title },
    });
    classes.delete("hidden");
    observers[0].callback();
    assert.equal(calls[0][1].metrics.objectiveCompleted, expected, title);
  }
});


test("Legenda Pecahan counts the exact BENAR and KURANG TEPAT feedback rendered by the game", () => {
  const classes = new Set(["hidden"]);
  const modal = { classList: { contains: name => classes.has(name) } };
  const feedback = { textContent: "", classList: { contains: name => name === "hidden" } };
  const { observers, calls } = runAdapter("legenda-pecahan-3d", {
    "gameover-modal": modal,
    "mvp-score": { textContent: "240 Poin" },
    "go-title": { textContent: "KEMENANGAN TIM BIRU!" },
    "quiz-feedback": feedback,
  });
  feedback.classList.contains = () => false;
  feedback.textContent = "✅ BENAR! Jawaban benar.";
  observers[0].callback();
  feedback.textContent = "❌ KURANG TEPAT. Coba lagi.";
  observers[0].callback();
  feedback.textContent = "✅ BENAR! Jawaban benar berikutnya.";
  observers[0].callback();
  classes.delete("hidden");
  observers[1].callback();
  assert.equal(calls[0][1].metrics.correctCount, 2);
  assert.equal(calls[0][1].metrics.totalQuestions, 3);
  assert.equal(calls[0][1].metrics.objectiveCompleted, true);
});


test("every event-driven native adapter carries correct and wrong answer totals into its final session result", async () => {
  const cases = [
    ["aethelgard-edu-rpg", "public/games/aethelgard-edu-rpg.html", "npcModalText", "Luar biasa! Kamu sangat cerdas dan pemberani! Ini hadiahmu.", 2],
    ["tarik-tambang-3d", "public/games/tarik-tambang-3d.html", "finish", "", 2],
    ["tarik-tambang-3d-v2", "public/games/tarik-tambang-3d-v2.html", "win-screen", "", 2],
    ["kotak-ilmu-racing-v1", "public/games/kotak-ilmu-racing-3d.html", "result-screen", "", 2],
    ["kotak-ilmu-racing-v2", "public/games/kotak-ilmu-racing-3d-v2.html", "result-screen", "", 2],
    ["monopoli-edukasi-3d", "public/games/monopoli-edukasi-3d.html", "end-modal", "", 2],
    ["ular-pecahan-fraction-io", "public/games/ular-pecahan-fraction-io.html", "gameOverScreen", "", 2],
    ["serpentine-3d", "public/games/serpentine-3d.html", "end", "", 2],
    ["tantangan-ingatan", "public/games/tantangan-ingatan.html", "finish", "", 6],
  ];
  for (const [slug, sourcePath, modalId, completionText, expectedTotal] of cases) {
    const source = await read("../" + sourcePath);
    assert.match(source, /grisan-native-answer/, slug + " source emits answer outcomes");
    let visible = false;
    const modal = { classList: { contains: name => name === "hidden" ? !visible : false } };
    const elements = { [modalId]: modal, hudGold: { textContent: "40" }, winnerText: { textContent: "Skor akhir 2 - 3" }, pairs: { textContent: "6/6" }, finalScore: { textContent: "125" }, "win-score-blue": { textContent: "3" }, "win-score-red": { textContent: "2" }, "res-score": { textContent: "125" }, "winner-subtitle": { textContent: "Juara total 1.200 Koin" } };
    if (completionText) elements.npcModalText = { textContent: "Misi belum selesai." };
    const { observers, calls, listeners } = runAdapter(slug, elements);
    const answerListener = listeners.find(([name]) => name === "grisan-native-answer")?.[1];
    assert.equal(typeof answerListener, "function", slug + " registers answer telemetry");
    answerListener({ detail: { correct: true } });
    answerListener({ detail: { correct: false } });
    if (completionText) {
      elements.npcModalText.textContent = completionText;
      observers[0].callback();
    } else {
      visible = true;
      observers[0].callback();
    }
    assert.equal(calls.length, 1, slug + " submits once");
    assert.equal(calls[0][1].metrics.correctCount, 1, slug + " records correct outcomes");
    assert.equal(calls[0][1].metrics.totalQuestions, expectedTotal, slug + " records the configured question/pair total");
    assert.equal(calls[0][1].answers.length, 0, slug + " uses native aggregate telemetry rather than synthetic answer indexes");
  }
});

test("native adapter answer telemetry is bounded and a completed overlay cannot submit twice", () => {
  let visible = false;
  const modal = { classList: { contains: name => name === "hidden" ? !visible : false } };
  const { observers, calls, listeners } = runAdapter("kotak-ilmu-racing-v1", { "result-screen": modal, "res-score": { textContent: "500" } });
  const answerListener = listeners.find(([name]) => name === "grisan-native-answer")?.[1];
  for (let index = 0; index < 25; index++) answerListener({ detail: { correct: index % 2 === 0 } });
  visible = true;
  observers[0].callback();
  observers[0].callback();
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1].metrics.totalQuestions, 20);
  assert.equal(calls[0][1].metrics.correctCount, 10);
});


test("feedback-based native adapters also stop counting after the twentieth answer", () => {
  const feedback = { textContent: "", classList: { contains: name => name === "hidden" } };
  const dialog = { textContent: "Misi belum selesai." };
  const { observers, calls } = runAdapter("aethelgard-edu-rpg-3d", { quizFeedback: feedback, npcModalText: dialog, hudGold: { textContent: "80" } });
  feedback.classList.contains = () => false;
  for (let index = 0; index < 25; index++) {
    feedback.textContent = (index % 2 === 0 ? "Benar!" : "Salah!") + " Jawaban " + index;
    observers[0].callback();
  }
  dialog.textContent = "Kamu sudah menyelesaikan misi utama!";
  observers[1].callback();
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1].metrics.totalQuestions, 20);
  assert.equal(calls[0][1].metrics.correctCount, 10);
});

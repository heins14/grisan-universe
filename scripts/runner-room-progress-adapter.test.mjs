import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const context = {
  roomId: "123e4567-e89b-42d3-a456-426614174000",
  matchId: "123e4567-e89b-42d3-a456-426614174001",
  slug: "dikejar-macan",
};
function bootAdapter(slug, nodes) {
  const handlers = new Map();
  const sent = [];
  let tick = null;
  const bridge = {
    getContext: () => context,
    on: (type, callback) => handlers.set(type, callback),
    send: (type, data) => { sent.push({ type, data }); return true; },
  };
  const window = {
    GrisanUniverseRoom: bridge,
    location: { href: "https://grisan.test/games/play/" + slug },
    setInterval: (callback) => { tick = callback; return 1; },
    clearInterval: () => {},
    addEventListener: () => {},
  };
  const document = {
    currentScript: { src: "https://grisan.test/games/runner-room-progress-adapter.js?slug=" + slug },
    getElementById: (id) => nodes[id] || null,
  };
  const sourcePromise = read("../public/games/runner-room-progress-adapter.js");
  return sourcePromise.then((source) => {
    vm.runInNewContext(source, { window, document, URL, Date, JSON, Number, Math });
    return { sent, handlers, tick: () => tick?.(), adapter: window.GrisanUniverseRunnerRoomAdapter };
  });
}
const node = (textContent = "", hidden = true, querySelectorAll = () => []) => ({
  textContent,
  classList: { contains: (name) => name === "hidden" ? hidden : false },
  querySelectorAll,
});

test("Dikejar Macan adapter publishes only bounded HUD progress without touching game controls", async () => {
  const nodes = {
    "hud-score": node("000123"),
    "hud-coins": node("9"),
    "hud-quiz-progress": node("Pos Kuis: 3 / 5 Selesai"),
    "hud-lives": node("❤️❤️🖤"),
    "start-screen": node("", true),
    "pause-screen": node("", true),
    "gameover-screen": node("", true),
    "victory-screen": node("", true),
  };
  const result = await bootAdapter("dikejar-macan", nodes);
  assert.equal(result.sent.length, 1);
  assert.equal(result.sent[0].type, "player_action");
  assert.deepEqual({ ...result.sent[0].data }, {
    kind: "runner-progress", score: 123, coins: 9, progress: 3, lives: 2, status: "playing",
  });
  result.tick();
  assert.equal(result.sent.length, 1, "unchanged progress is not broadcast every second");
  result.adapter.stop();
});

test("Charlie Sirkus adapter reports ring progress, lives, and completion state", async () => {
  const active = [1, 2].map(() => ({}));
  const nodes = {
    "hud-score": node("004560"),
    "hud-coins": node("42"),
    "hud-rings": node("5"),
    "hud-lives": node("", true, () => active),
    "start-screen": node("", true),
    "pause-screen": node("", true),
    "gameover-screen": node("", true),
    "victory-screen": node("", false),
  };
  const result = await bootAdapter("charlie-sirkus-3d", nodes);
  assert.deepEqual({ ...result.sent[0].data }, {
    kind: "runner-progress", score: 4560, coins: 42, progress: 5, lives: 2, status: "finished",
  });
  result.adapter.stop();
});

test("adapter ignores unknown games and keeps its listener lifecycle bounded", async () => {
  const result = await bootAdapter("unknown-game", {});
  assert.equal(result.sent.length, 0);
  assert.equal(result.adapter, undefined);
});


test("room wrapper injects progress adapter externally and renders remote room progress", async () => {
  const page = await read("../app/games/play/[slug]/page.tsx");
  assert.ok(page.includes("/games/runner-room-progress-adapter.js?slug="));
  assert.match(page, /PROGRES PEMAIN ROOM/);
  assert.ok(page.includes('payload.data.kind === "runner-progress"'));
  assert.ok(page.includes("payload.matchId !== roomContext.matchId"));
  const dikejar = await read("../public/games/dikejar-macan.html");
  const sirkus = await read("../public/games/sirkus-3d.html");
  assert.doesNotMatch(dikejar, /runner-room-progress-adapter/);
  assert.doesNotMatch(sirkus, /runner-room-progress-adapter/);
});

test("Serpentine 3D adapter reports score, solved apples, and local game status", async () => {
  const nodes = {
    score: node("50"),
    start: node("", true),
    pause: node("Ⅱ"),
    end: node("", true),
  };
  const result = await bootAdapter("serpentine-3d", nodes);
  assert.deepEqual({ ...result.sent[0].data }, {
    kind: "runner-progress", score: 50, coins: 0, progress: 5, lives: null, status: "playing",
  });
  nodes.score.textContent = "70";
  result.tick();
  assert.equal(result.sent.length, 2);
  assert.equal(result.sent[1].data.progress, 7);
  nodes.pause.textContent = "▶";
  result.tick();
  assert.equal(result.sent[2].data.status, "paused");
  nodes.end.classList.contains = (name) => name === "hidden" ? false : false;
  result.tick();
  assert.equal(result.sent[3].data.status, "finished");
  result.adapter.stop();
});

test("Serpentine room support is external and the original 3D game remains untouched", async () => {
  const page = await read("../app/games/play/[slug]/page.tsx");
  const room = await read("../app/lounge/room.tsx");
  const lobby = await read("../supabase/functions/racing-lobby/index.ts");
  assert.ok(page.includes('"serpentine-3d"'));
  assert.ok(room.includes('"dikejar-macan", "charlie-sirkus-3d", "serpentine-3d"'));
  assert.ok(lobby.includes('"serpentine-3d"'));
  const game = await read("../public/games/serpentine-3d.html");
  assert.doesNotMatch(game, /runner-room-progress-adapter|GrisanUniverseRoom/);
});


test("Fraction.io adapter publishes score, cumulative correct-answer progress, and local lifecycle", async () => {
  const start = node("", false);
  const gameOver = node("", true);
  const question = node("• Soal 1/16");
  const nodes = {
    hudScore: node("0"),
    hudQuestionNum: question,
    finalCorrect: node("0"),
    startScreen: start,
    gameOverScreen: gameOver,
  };
  const result = await bootAdapter("ular-pecahan-fraction-io", nodes);
  assert.deepEqual({ ...result.sent[0].data }, {
    kind: "runner-progress", score: 0, coins: 0, progress: 0, lives: null, status: "ready",
  });

  start.classList.contains = (name) => name === "hidden";
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "playing");
  question.textContent = "• Soal 2/16";
  nodes.hudScore.textContent = "25";
  result.tick();
  assert.equal(result.sent.at(-1).data.progress, 1);
  assert.equal(result.sent.at(-1).data.score, 25);

  question.textContent = "• Soal 3/16";
  result.tick();
  assert.equal(result.sent.at(-1).data.progress, 2);
  question.textContent = "• Soal 16/16";
  result.tick();
  question.textContent = "• Soal 1/16";
  result.tick();
  assert.equal(result.sent.at(-1).data.progress, 16, "the natural 16-to-1 wrap counts as one new correct answer");

  nodes.finalCorrect.textContent = "16";
  gameOver.classList.contains = (name) => name !== "hidden";
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "finished");
  assert.equal(result.sent.at(-1).data.progress, 16);
  result.adapter.stop();
});

test("Fraction.io room support uses only the external adapter and preserves its original arena runtime", async () => {
  const page = await read("../app/games/play/[slug]/page.tsx");
  const room = await read("../app/lounge/room.tsx");
  const lobby = await read("../supabase/functions/racing-lobby/index.ts");
  const migration = await read("../supabase/migrations/20270102040000_enable_ular_pecahan_fraction_io_rooms.sql");
  assert.ok(page.includes('"ular-pecahan-fraction-io"'));
  assert.ok(room.includes('"serpentine-3d", "ular-pecahan-fraction-io"'));
  assert.ok(lobby.includes('"ular-pecahan-fraction-io"'));
  assert.match(migration, /active_solo_attempt/);
  assert.match(migration, /ular-pecahan-fraction-io/);
  const game = await read("../public/games/ular-pecahan-fraction-io.html");
  assert.doesNotMatch(game, /runner-room-progress-adapter|GrisanUniverseRoom/);
  assert.match(game, /id="hudScore"/);
  assert.match(game, /id="hudQuestionNum"/);
});


test("Tantangan Ingatan adapter shares matched pairs, move count, elapsed time and finish state", async () => {
  const start = node("", false);
  const finish = node("", true);
  const nodes = {
    moves: node("7"),
    timer: node("01:23"),
    pairs: node("4/6"),
    start,
    finish,
  };
  const result = await bootAdapter("tantangan-ingatan", nodes);
  assert.deepEqual({ ...result.sent[0].data }, {
    kind: "runner-progress", score: 7, coins: 83, progress: 4, lives: null, status: "ready",
  });

  start.classList.contains = (name) => name === "hidden";
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "playing");
  nodes.moves.textContent = "9";
  nodes.timer.textContent = "01:25";
  nodes.pairs.textContent = "5/6";
  result.tick();
  assert.deepEqual({
    moves: result.sent.at(-1).data.score,
    elapsed: result.sent.at(-1).data.coins,
    pairs: result.sent.at(-1).data.progress,
  }, { moves: 9, elapsed: 85, pairs: 5 });

  finish.classList.contains = (name) => name !== "hidden";
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "finished");
  result.adapter.stop();
});

test("Tantangan Ingatan room integration remains external to the original 3D memory game", async () => {
  const page = await read("../app/games/play/[slug]/page.tsx");
  const room = await read("../app/lounge/room.tsx");
  const lobby = await read("../supabase/functions/racing-lobby/index.ts");
  const migration = await read("../supabase/migrations/20270102050000_enable_tantangan_ingatan_rooms.sql");
  const game = await read("../public/games/tantangan-ingatan.html");
  assert.ok(page.includes('"tantangan-ingatan"'));
  assert.ok(room.includes('"ular-pecahan-fraction-io", "tantangan-ingatan"'));
  assert.ok(lobby.includes('"tantangan-ingatan"'));
  assert.match(migration, /active_solo_attempt/);
  assert.match(migration, /tantangan-ingatan/);
  assert.doesNotMatch(game, /runner-room-progress-adapter|GrisanUniverseRoom/);
  assert.match(game, /id="moves"/);
  assert.match(game, /id="timer"/);
  assert.match(game, /id="pairs"/);
});



test("Kotak Ilmu Racing V1 shares score, coins, quiz progress and lifecycle without changing its controls", async () => {
  const nodes = {
    "hud-score": node("000321"),
    "hud-coins": node("6"),
    "hud-quiz-pos": node("1"),
    "select-screen": node("", false),
    "pause-screen": node("", true),
    "result-screen": node("", true),
  };
  const result = await bootAdapter("kotak-ilmu-racing-v1", nodes);
  assert.deepEqual({ ...result.sent[0].data }, {
    kind: "runner-progress", score: 321, coins: 6, progress: 1, lives: null, status: "ready",
  });

  nodes["select-screen"].classList.contains = () => true;
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "playing");
  nodes["hud-score"].textContent = "000654";
  nodes["hud-coins"].textContent = "11";
  nodes["hud-quiz-pos"].textContent = "3";
  result.tick();
  assert.deepEqual({
    score: result.sent.at(-1).data.score,
    coins: result.sent.at(-1).data.coins,
    progress: result.sent.at(-1).data.progress,
  }, { score: 654, coins: 11, progress: 3 });

  nodes["pause-screen"].classList.contains = (name) => name !== "hidden";
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "paused");
  nodes["pause-screen"].classList.contains = (name) => name === "hidden";
  nodes["result-screen"].classList.contains = (name) => name !== "hidden";
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "finished");
  result.adapter.stop();
});

test("Kotak Ilmu Racing V1 room integration preserves its original game source", async () => {
  const page = await read("../app/games/play/[slug]/page.tsx");
  const room = await read("../app/lounge/room.tsx");
  const lobby = await read("../supabase/functions/racing-lobby/index.ts");
  const migration = await read("../supabase/migrations/20270102070000_enable_kotak_ilmu_racing_v1_rooms.sql");
  const game = await read("../public/games/kotak-ilmu-racing-3d.html");
  assert.ok(page.includes('"kotak-ilmu-racing-v1"'));
  assert.ok(room.includes('"tantangan-ingatan", "kotak-ilmu-racing-v1", "kotak-ilmu-racing-v2"'));
  assert.ok(lobby.includes('"tantangan-ingatan", "kotak-ilmu-racing-v1", "kotak-ilmu-racing-v2"'));
  assert.match(migration, /active_solo_attempt/);
  assert.match(migration, /kotak-ilmu-racing-v1/);
  assert.doesNotMatch(game, /runner-room-progress-adapter|GrisanUniverseRoom/);
  for (const id of ["hud-score", "hud-coins", "hud-quiz-pos", "select-screen", "pause-screen", "result-screen"]) {
    assert.ok(game.includes('id="' + id + '"'), "missing HUD id " + id);
  }
});

test("Kotak Ilmu Racing V2 shares score, coins, quiz progress and lifecycle without changing its controls", async () => {
  const nodes = {
    "hud-score": node("000123"),
    "hud-coins": node("8"),
    "hud-quiz-pos": node("2"),
    "select-screen": node("", false),
    "pause-screen": node("", true),
    "result-screen": node("", true),
  };
  const result = await bootAdapter("kotak-ilmu-racing-v2", nodes);
  assert.deepEqual({ ...result.sent[0].data }, {
    kind: "runner-progress", score: 123, coins: 8, progress: 2, lives: null, status: "ready",
  });

  nodes["select-screen"].classList.contains = () => true;
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "playing");
  nodes["hud-score"].textContent = "000245";
  nodes["hud-coins"].textContent = "12";
  nodes["hud-quiz-pos"].textContent = "4";
  result.tick();
  assert.deepEqual({
    score: result.sent.at(-1).data.score,
    coins: result.sent.at(-1).data.coins,
    progress: result.sent.at(-1).data.progress,
  }, { score: 245, coins: 12, progress: 4 });

  nodes["pause-screen"].classList.contains = (name) => name !== "hidden";
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "paused");
  nodes["pause-screen"].classList.contains = (name) => name === "hidden";
  nodes["result-screen"].classList.contains = (name) => name !== "hidden";
  result.tick();
  assert.equal(result.sent.at(-1).data.status, "finished");
  result.adapter.stop();
});

test("Kotak Ilmu Racing V2 room integration keeps the original racing HTML untouched", async () => {
  const page = await read("../app/games/play/[slug]/page.tsx");
  const room = await read("../app/lounge/room.tsx");
  const lobby = await read("../supabase/functions/racing-lobby/index.ts");
  const migration = await read("../supabase/migrations/20270102060000_enable_kotak_ilmu_racing_v2_rooms.sql");
  const game = await read("../public/games/kotak-ilmu-racing-3d-v2.html");
  assert.ok(page.includes('"kotak-ilmu-racing-v2"'));
  assert.ok(room.includes('"tantangan-ingatan", "kotak-ilmu-racing-v1", "kotak-ilmu-racing-v2"'));
  assert.ok(lobby.includes('"kotak-ilmu-racing-v2"'));
  assert.match(migration, /active_solo_attempt/);
  assert.match(migration, /kotak-ilmu-racing-v2/);
  assert.doesNotMatch(game, /runner-room-progress-adapter|GrisanUniverseRoom/);
  for (const id of ["hud-score", "hud-coins", "hud-quiz-pos", "select-screen", "pause-screen", "result-screen"]) {
    assert.ok(game.includes('id="' + id + '"'), "missing HUD id " + id);
  }
});

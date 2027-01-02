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

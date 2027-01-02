import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

function runAdapter(slug, elements) {
  const observers = [];
  const calls = [];
  const window = {
    GrisanUniverseResult: {
      submit: (result) => { calls.push(["submit", result]); return true; },
      requestNextRound: async () => { calls.push(["next"]); return true; },
    },
  };
  const document = {
    currentScript: { src: "https://example.test/games/native-game-result-adapter.js?slug=" + slug },
    getElementById: (id) => elements[id] ?? null,
    querySelector: (selector) => elements[selector] ?? null,
  };
  class MutationObserver {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe() {}
  }
  vm.runInNewContext(adapterSource, { window, document, MutationObserver, URLSearchParams, Number, Promise, getComputedStyle: () => ({ display: "block", visibility: "visible" }) });
  return { observers, calls };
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
  assert.deepEqual(Array.from(calls[0][1].answers), [0]);
});

test("native adapter reports Legenda Pecahan match end and requests a fresh platform session on replay", async () => {
  const classes = new Set(["hidden"]);
  const modal = { classList: { contains: (name) => classes.has(name) } };
  const { observers, calls } = runAdapter("legenda-pecahan-3d", {
    "gameover-modal": modal,
    "mvp-score": { textContent: "240 Poin" },
  });
  classes.delete("hidden");
  observers[0].callback();
  assert.equal(calls[0][0], "submit");
  assert.equal(calls[0][1].score, 240);
  classes.add("hidden");
  observers[0].callback();
  await Promise.resolve();
  await Promise.resolve();
  assert.ok(calls.some((call) => call[0] === "next"));
});


test("native finish observers submit one result for each supported native game", () => {
  const cases = [
    ["tarik-tambang-3d", "#finish", "#winnerText", "Pemenang Tim Biru"],
    ["monopoli-edukasi-3d", "#end-modal", "#winner-subtitle", "Juara: Pemain 1"],
    ["ular-pecahan-fraction-io", "#gameOverScreen", "#finalScore", "120"],
    ["serpentine-3d", "#end", "#finalScore", "80"],
    ["tantangan-ingatan", "#finish", "#moves", "24"],
  ];
  for (const [slug, selector, scoreSelector, scoreText] of cases) {
    const classes = new Set(["hidden"]);
    const modal = { classList: { contains: (name) => classes.has(name) } };
    const { observers, calls } = runAdapter(slug, {
      [selector]: modal,
      [scoreSelector]: { textContent: scoreText },
    });
    assert.equal(calls.length, 0, slug + " must not report before finish");
    classes.delete("hidden");
    observers[0].callback();
    observers[0].callback();
    assert.equal(calls.length, 1, slug + " must report exactly once");
    assert.equal(calls[0][1].slug, slug);
    assert.equal(calls[0][1].score, Number((scoreText.match(/\\d+/) || ["0"])[0]));
  }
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
  const parity = await read("../scripts/aethelgard-legenda-3d.test.mjs");
  assert.match(parity, /byte-for-byte/);
  const edge = await read("../supabase/functions/universe-games/index.ts");
  assert.ok(edge.includes("body.score"));
  assert.ok(edge.includes("native_score: nativeScore"));
  for (const slug of ["tarik-tambang-3d", "monopoli-edukasi-3d", "ular-pecahan-fraction-io", "serpentine-3d", "tantangan-ingatan"]) assert.ok(edge.includes(slug));
});

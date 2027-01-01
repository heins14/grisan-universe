import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("Kotak Ilmu Racing keeps one canonical catalogue entry while preserving both source files", async () => {
  const v1 = await read("../public/games/kotak-ilmu-racing-3d.html");
  const v2 = await read("../public/games/kotak-ilmu-racing-3d-v2.html");
  assert.notEqual(v1, v2);
  const catalog = await read("../app/games/catalog.ts");
  assert.equal((catalog.match(/id: "kotak-ilmu-racing-/g) || []).length, 1);
  assert.match(catalog, /id: "kotak-ilmu-racing-v2"[\s\S]*?title: "Kotak Ilmu Racing 3D"/);
  assert.match(v1, /game-question-pack[\s\S]*kotak-ilmu-racing-v1/);
  assert.match(v2, /game-question-pack[\s\S]*kotak-ilmu-racing-v2/);
  assert.match(v1, /disposeObject3D/);
  assert.match(v2, /quizResolved/);
});

test("catalogue explicitly distinguishes discoverability, room access, and result persistence", async () => {
  const catalog = await read("../app/games/catalog.ts");
  const blocks = catalog.split("\n  {\n").slice(1).map((part) => part.split("\n  },")[0]);
  const entries = blocks.filter((block) => /id: "/.test(block) && /resultPolicy: "/.test(block) && /enabled: true/.test(block));
  assert.equal(entries.length, 12, "catalogue entry count changed; update the coverage inventory");
  const slug = (block) => block.match(/id: "([^"]+)"/)?.[1];
  const persisted = entries.filter((block) => /resultPolicy: "record-on-finish"/.test(block)).map(slug);
  const localOnly = entries.filter((block) => /resultPolicy: "local-only"/.test(block)).map(slug);
  assert.deepEqual(persisted.sort(), ["charlie-sirkus-3d", "dikejar-macan", "grisan-circuit", "misi-pulau"].sort());
  assert.equal(localOnly.length, 8);
  const roomLinked = entries.filter((block) => /roomHref:/.test(block)).map(slug);
  assert.equal(roomLinked.length, 4);
});

test("UploadGame combat-oriented source files are not silently exposed as playable catalogue entries", async () => {
  const catalog = await read("../app/games/catalog.ts");
  assert.doesNotMatch(catalog, /id: "aethelgard-edu-rpg-3d"/);
  assert.doesNotMatch(catalog, /id: "legenda-pecahan-3d"/);
});

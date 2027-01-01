import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

const games = [
  {
    name: "Aethelgard Edu-RPG 3D",
    source: "../UploadGame/aethelgard_edu_rpg_3d_roblox_style_mobile.html",
    publicFile: "../public/games/aethelgard-edu-rpg-3d.html",
    sourceGitBlob: "32ee4ba573a2200c809421b00792c395763d19e5",
  },
  {
    name: "Legenda Pecahan 3D",
    source: "../UploadGame/legenda_pecahan_3d (1).html",
    publicFile: "../public/games/legenda-pecahan-3d.html",
    sourceGitBlob: "e6bd3506821dea8af08c02fbf4246ae923572be8",
  },
];

for (const game of games) {
  test(game.name + " public game is byte-for-byte the original uploaded source", async () => {
    const [original, integrated] = await Promise.all([
      read(game.source),
      read(game.publicFile),
    ]);
    assert.equal(integrated, original, "integration must not rewrite visuals, mechanics, or gameplay flow");
    assert.ok(original.length > 50000, "full original game source must be retained");
    assert.match(original, /<script/);
    assert.match(original, /three\.min\.js/);
  });
}

test("both original 3D games remain separate catalogue entries", async () => {
  const catalog = await read("../app/games/catalog.ts");
  assert.match(catalog, /id: "aethelgard-edu-rpg-3d",/);
  assert.match(catalog, /href: "\/games\/play\/aethelgard-edu-rpg-3d\?launch=/);
  assert.match(catalog, /id: "legenda-pecahan-3d",/);
  assert.match(catalog, /href: "\/games\/play\/legenda-pecahan-3d\?launch=/);
  assert.match(catalog, /id: "aethelgard-edu-rpg",/);
});

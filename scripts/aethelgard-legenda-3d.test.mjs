import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("Aethelgard and Legenda Pecahan 3D remain distinct catalogue entries", async () => {
  const catalog = await read("../app/games/catalog.ts");
  assert.match(catalog, /id: "aethelgard-edu-rpg-3d"[\s\S]*?href: "\/games\/aethelgard-edu-rpg-3d\.html"/);
  assert.match(catalog, /id: "legenda-pecahan-3d"[\s\S]*?href: "\/games\/legenda-pecahan-3d\.html"/);
  assert.match(catalog, /id: "aethelgard-edu-rpg",/);
  assert.match(catalog, /id: "aethelgard-edu-rpg-3d",/);
});

for (const [name, path, expectedQuestions] of [
  ["Aethelgard Edu-RPG 3D", "../public/games/aethelgard-edu-rpg-3d.html", 3],
  ["Legenda Pecahan 3D", "../public/games/legenda-pecahan-3d.html", 5],
]) {
  test(name + " includes a complete 3D exploration and quiz flow", async () => {
    const html = await read(path);
    assert.match(html, /three\.min\.js/);
    assert.match(html, /new THREE\.WebGLRenderer/);
    assert.match(html, /requestAnimationFrame\(animate\)/);
    assert.match(html, /pointerdown/);
    assert.match(html, /pointermove/);
    assert.match(html, /pointerup/);
    assert.match(html, /addEventListener\('keydown'/);
    assert.match(html, /function interact\(\)/);
    assert.match(html, /function answer\(i\)/);
    assert.match(html, /function nearestNpc\(\)/);
    assert.match(html, /function resize\(\)/);
    assert.match(html, /questionIndex>=QUESTIONS\.length/);
    assert.match(html, /Kembali ke Hub/);
    assert.doesNotMatch(html, /\b(?:weapon|sword|attack|damage|combat|fight|serang|pedang|musuh|monster)\b/i);
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.equal(scripts.length, 1, "one inline game script");
    assert.doesNotThrow(() => new vm.Script(scripts[0][1]), "inline JavaScript parses");
    const data = html.match(/const QUESTIONS=(\[[\s\S]*?\]);/);
    assert.ok(data, "question data exists");
    const questions = JSON.parse(data[1]);
    assert.equal(questions.length, expectedQuestions);
    for (const q of questions) {
      assert.equal(q.opts.length, 4);
      assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4);
      assert.ok(q.explain.length > 0);
    }
  });
}

test("Legenda Pecahan 3D covers fraction learning objectives", async () => {
  const html = await read("../public/games/legenda-pecahan-3d.html");
  for (const term of ["senilai", "1/4", "disederhanakan", "5/8"]) assert.ok(html.includes(term));
});

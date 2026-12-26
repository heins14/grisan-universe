import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createQuestion, createInitialSnake, isOppositeDirection, nextHeadPosition, isInsideGrid, hitsSnake, applySnakeStep, isCorrectAnswer, getBestScore, GRID_SIZE } from "../public/games/serpentine-3d-core.mjs";

test("question bank has valid arithmetic and three distinct choices", () => {
  for (let i = 0; i < 24; i++) {
    const q = createQuestion(i);
    assert.equal(q.choices.length, 3);
    assert.equal(new Set(q.choices).size, 3);
    assert.ok(q.choices.includes(q.answer));
    const [left, right] = q.prompt.replace(" = ?", "").split(/[×÷]/).map((v) => Number(v.trim()));
    assert.equal(q.prompt.includes("×") ? left * right : left / right, q.answer);
  }
});
test("question index wraps and invalid index safely selects first fact", () => {
  assert.deepEqual(createQuestion(8), createQuestion(0));
  assert.deepEqual(createQuestion(-1), createQuestion(7));
  assert.deepEqual(createQuestion(Number.NaN), createQuestion(0));
});
test("initial snake is centered, ordered head first, and has three segments", () => {
  const snake = createInitialSnake(), center = Math.floor(GRID_SIZE / 2);
  assert.equal(snake.length, 3);
  assert.deepEqual(snake[0], { x: center, z: center });
  assert.deepEqual(snake[1], { x: center - 1, z: center });
});
test("direction guard rejects only direct reversal", () => {
  assert.equal(isOppositeDirection({ x: 1, z: 0 }, { x: -1, z: 0 }), true);
  assert.equal(isOppositeDirection({ x: 1, z: 0 }, { x: 0, z: 1 }), false);
  assert.equal(isOppositeDirection(null, { x: 1, z: 0 }), false);
});
test("movement, bounds and collision handle tail movement correctly", () => {
  const snake = [{x:2,z:2},{x:1,z:2},{x:1,z:1}];
  assert.deepEqual(nextHeadPosition(snake[0], {x:0,z:1}), {x:2,z:3});
  assert.equal(isInsideGrid({x:0,z:0}), true);
  assert.equal(isInsideGrid({x:GRID_SIZE,z:0}), false);
  assert.equal(hitsSnake({x:1,z:1}, snake, false), false);
  assert.equal(hitsSnake({x:1,z:1}, snake, true), true);
  assert.deepEqual(applySnakeStep(snake,{x:2,z:3}), [{x:2,z:3},{x:2,z:2},{x:1,z:2}]);
  assert.equal(applySnakeStep(snake,{x:2,z:3},true).length, 4);
  assert.equal(applySnakeStep([], {x:1,z:1}).length, 0);
});
test("answer and local best score validation are safe", () => {
  const q = createQuestion(0);
  assert.equal(isCorrectAnswer(q, q.answer), true);
  assert.equal(isCorrectAnswer(q, "wrong"), false);
  assert.equal(getBestScore("27"), 27);
  assert.equal(getBestScore("-3"), 0);
  assert.equal(getBestScore("NaN"), 0);
});
test("3D game is registered, touch accessible, local-only and has no backend calls", async () => {
  const [catalog, html] = await Promise.all([
    readFile(new URL("../app/games/catalog.ts", import.meta.url), "utf8"),
    readFile(new URL("../public/games/serpentine-3d.html", import.meta.url), "utf8"),
  ]);
  assert.match(catalog, /id: "serpentine-3d"/);
  assert.match(catalog, /href: "\/games\/serpentine-3d\.html"/);
  assert.match(catalog, /resultPolicy: "local-only"/);
  assert.match(html, /THREE\.WebGLRenderer/);
  assert.match(html, /\.joy/);
  assert.match(html, /pointerdown/);
  assert.match(html, /ArrowUp/);
  assert.match(html, /localStorage/);
  assert.match(html, /hitsSnake\(next,snake,growNext\)/);
  assert.doesNotMatch(html, /supabase|fetch\(|XMLHttpRequest|GrisanUniverseResult/);
});

test("Serpentine 3D uses recognizable snake character parts and a clear floating apple target", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/function makeSnakeSegment/);
 assert.match(html,/SphereGeometry\(\.145/);
 assert.match(html,/SphereGeometry\(\.075/);
 assert.match(html,/MeshStandardMaterial\(\{color:0xff456b\}\)/);
 assert.match(html,/function placeApple/);
 assert.match(html,/new THREE\.Group\(\);apple\.userData\.grid=p/);
 assert.match(html,/TorusGeometry\(\.62/);
 assert.match(html,/userData\.marker/);
 assert.match(html,/mesh\.position\.y=\.55\+Math\.sin/);
 assert.doesNotMatch(html,/supabase|fetch\(|XMLHttpRequest|GrisanUniverseResult/);
});


test("Serpentine 3D has a wider playable arena with matching board and grid dimensions", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.equal(GRID_SIZE,21);
 assert.match(html,/PlaneGeometry\\(GRID_SIZE\\+\\.35,GRID_SIZE\\+\\.35\\)/);
 assert.match(html,/GridHelper\\(GRID_SIZE,GRID_SIZE/);
 assert.match(html,/const edge=half\\+\\.22/);
 assert.match(html,/camera\\.position\\.set\\(0,19,22\\)/);
 assert.match(html,/new THREE\\.PlaneGeometry\\(48,48\\)/);
});

test("Serpentine supports garden as default and snow as an optional scene theme", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/theme="garden"/);
 assert.match(html,/data-theme="garden"/);
 assert.match(html,/data-theme="snow"/);
 assert.match(html,/function applyTheme\\(next\\)/);
 assert.match(html,/function buildEnvironment\\(kind=theme\\)/);
 assert.match(html,/if\\(winter\\)/);
 assert.match(html,/addTree\\(environmentGroup,x,z,"garden"/);
 assert.match(html,/addTree\\(environmentGroup,x,z,"snow"/);
 assert.match(html,/aria-pressed/);
 assert.match(html,/Taman Ceria/);
 assert.match(html,/Dunia Salju/);
});

test("Serpentine decorative scenery stays outside the playable grid", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/const decor=\\[\\[-14,-14\\]/);
 assert.match(html,/rad=11\\.8/);
 assert.match(html,/Math\\.cos\\(i\\*2\\.4\\)\\*\\(12\\.1/);
 assert.doesNotMatch(html,/Math\\.random\\(\\)-\\.5\\)\\*GRID_SIZE/);
});

test("Serpentine disposes replaced 3D resources and reports renderer initialization failure", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/function disposeObject3D\\(root\\)/);
 assert.match(html,/disposeObject3D\\(environmentGroup\\)/);
 assert.match(html,/disposeObject3D\\(apple\\)/);
 assert.match(html,/disposeObject3D\\(m\\)/);
 assert.match(html,/Tampilan 3D tidak dapat dimuat/);
 assert.match(html,/WebGLRenderer/);
});

test("Serpentine keeps the same local-only question, score, and control flow", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/showQuiz\\(\\)/);
 assert.match(html,/isCorrectAnswer\\(q,choice\\)/);
 assert.match(html,/score\\+=10/);
 assert.match(html,/growNext=true/);
 assert.match(html,/function togglePause/);
 assert.match(html,/function startGame/);
 assert.match(html,/ArrowUp/);
 assert.match(html,/pointerdown/);
 assert.match(html,/localStorage/);
 assert.doesNotMatch(html,/supabase|fetch\\(|XMLHttpRequest|GrisanUniverseResult/);
});

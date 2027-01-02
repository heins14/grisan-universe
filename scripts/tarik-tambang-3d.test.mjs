import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createTugState, getTugQuestion, startTugRound, buzzIn, submitTugAnswer, WIN_POSITION } from "../public/games/tarik-tambang-3d-core.mjs";

test("question bank arithmetic and choices are valid", () => {
  for (let i = 0; i < 30; i++) {
    const q = getTugQuestion(i);
    assert.equal(q.choices.length, 3);
    assert.equal(new Set(q.choices).size, 3);
    assert.ok(q.choices.includes(q.answer));
    const [a,b] = q.prompt.replace(" = ?", "").split(/[×÷]/).map(x => Number(x.trim()));
    assert.equal(q.prompt.includes("×") ? a*b : a/b, q.answer);
  }
});
test("round starts cleanly and wraps question bank", () => {
  const s = startTugRound(createTugState());
  assert.equal(s.phase, "buzz");
  assert.equal(s.round, 1);
  assert.equal(s.questionIndex, 1);
  assert.equal(startTugRound(s).round, 2);
  assert.deepEqual(getTugQuestion(10), getTugQuestion(0));
});
test("only first valid team can buzz during buzz phase", () => {
  const s = startTugRound(createTugState());
  const red = buzzIn(s, "red");
  assert.equal(red.phase, "answer");
  assert.equal(red.buzzTeam, "red");
  assert.equal(buzzIn(red, "blue"), red);
  assert.equal(buzzIn(s, "green"), s);
});
test("correct answer moves rope one step for the answering team", () => {
  let s = startTugRound(createTugState());
  s = buzzIn(s, "red");
  s = submitTugAnswer(s, "red", s.question.answer);
  assert.equal(s.rope, -1);
  assert.equal(s.phase, "result");
  assert.equal(s.lastResult.correct, true);
  s = startTugRound(s);
  s = buzzIn(s, "blue");
  s = submitTugAnswer(s, "blue", s.question.answer);
  assert.equal(s.rope, 0);
});
test("wrong answer gives one steal chance to opponent; second miss ends round", () => {
  let s = startTugRound(createTugState());
  s = buzzIn(s, "red");
  s = submitTugAnswer(s, "red", -1);
  assert.equal(s.phase, "answer");
  assert.equal(s.buzzTeam, "blue");
  assert.equal(s.stealTeam, "blue");
  const unchanged = submitTugAnswer(s, "red", s.question.answer);
  assert.equal(unchanged, s);
  s = submitTugAnswer(s, "blue", -1);
  assert.equal(s.phase, "result");
  assert.equal(s.lastResult.roundMissed, true);
  assert.equal(s.rope, 0);
});
test("opponent can steal and pull rope on a correct answer", () => {
  let s = startTugRound(createTugState());
  s = buzzIn(s, "red");
  s = submitTugAnswer(s, "red", 0);
  s = submitTugAnswer(s, "blue", s.question.answer);
  assert.equal(s.rope, 1);
  assert.equal(s.lastResult.team, "blue");
});
test("win threshold is bounded and game cannot restart after finish via round helper", () => {
  let s = createTugState();
  for (let i = 0; i < WIN_POSITION; i++) {
    s = startTugRound(s);
    s = buzzIn(s, "blue");
    s = submitTugAnswer(s, "blue", s.question.answer);
  }
  assert.equal(s.phase, "finished");
  assert.equal(s.winner, "blue");
  assert.equal(startTugRound(s), s);
});
test("3D game is registered, touch-ready, and avoids backend traffic", async () => {
  const [catalog, html] = await Promise.all([
    readFile(new URL("../app/games/catalog.ts", import.meta.url), "utf8"),
    readFile(new URL("../public/games/tarik-tambang-3d.html", import.meta.url), "utf8"),
  ]);
  assert.match(catalog, /id: "tarik-tambang-3d"/);
  assert.match(catalog, /href: "\/games\/play\/tarik-tambang-3d\?launch=/);
  assert.match(catalog, /playMode: "cooperative"/);
  assert.match(html, /THREE\.WebGLRenderer/);
  assert.match(html, /pointer|click/);
  assert.match(html, /keydown/);
  assert.match(html, /buzzIn/);
  assert.doesNotMatch(html, /supabase|fetch\(|XMLHttpRequest|GrisanUniverseResult/);
});

test("3D arena is a detailed Indonesian schoolyard diorama rather than a blank white plane", async () => {
  const html = await readFile(new URL("../public/games/tarik-tambang-3d.html", import.meta.url), "utf8");
  assert.match(html, /function addSchool\(\)/);
  assert.match(html, /function addTree\(/);
  assert.ok(html.includes("new THREE.CylinderGeometry(.34,.34,.95,12)"));
  assert.ok(html.includes("new THREE.CylinderGeometry(.105,.105,.66,10)"));
  assert.doesNotMatch(html, /CapsuleGeometry/);
  assert.match(html, /const shirt=new THREE\.MeshStandardMaterial\(\{color:0xffffff/);
  assert.match(html, /const shorts=new THREE\.MeshStandardMaterial\(\{color:teamColor\.color/);
  assert.match(html, /addSchool\(\)/);
  assert.match(html, /\[\[-11,-5,1\.1\],\[-9,4,\.9\]/);
  assert.match(html, /makeSurfaceTexture\("#559b50","#b7d17b",5,4\)/);
  assert.match(html, /makeSurfaceTexture\("#d7b477","#f5e1b4",4,2\)/);
  assert.match(html, /THREE\.ACESFilmicToneMapping/);
  assert.match(html, /toneMappingExposure=1\.05/);
  assert.match(html, /new THREE\.HemisphereLight\(0xe8f7ff,0x66845a,1\.05\)/);
  assert.match(html, /shadow\.mapSize\.set\(1024,1024\)/);
  assert.match(html, /TARIK TAMBANG 3D/);
  assert.doesNotMatch(html, /background:#fff;|color:0xffffff\}\)\);const floor/);
});


test("rope body, reinforcement and winding fibers move as one assembly with the center marker", async () => {
  const html = await readFile(new URL("../public/games/tarik-tambang-3d.html", import.meta.url), "utf8");
  assert.match(html, /ropeAssembly=new THREE\.Group\(\)/);
  assert.match(html, /ropeAssembly\.add\(ropeBase\)/);
  assert.match(html, /ropeAssembly\.add\(rope\)/);
  assert.match(html, /ropeAssembly\.add\(fiber\)/);
  assert.match(html, /ropeAssembly\.position\.x=ropeX/);
  assert.match(html, /marker\.position\.x=ropeX/);
  assert.doesNotMatch(html, /rope\.position\.x=ropeX/);
});

test("schoolyard is mounted on one solid circular diorama pedestal and window frames remain visible", async () => {
  const html = await readFile(new URL("../public/games/tarik-tambang-3d.html", import.meta.url), "utf8");
  assert.match(html, /new THREE\.CylinderGeometry\(13\.5,13\.5,\.7,72\)/);
  assert.match(html, /pedestal\.position\.set\(0,-\.52,-\.1\)/);
  assert.match(html, /frame\.position\.set\(x,2\.1,-6\.94\)/);
  assert.match(html, /scene\.add\(pedestal\)/);
});


test("rope direction and winner match the physical side of each team", () => {
  let red = createTugState();
  for (let i = 0; i < WIN_POSITION; i++) { red = startTugRound(red); red = buzzIn(red, "red"); red = submitTugAnswer(red, "red", red.question.answer); }
  assert.equal(red.rope, -WIN_POSITION);
  assert.equal(red.winner, "red");
  let blue = createTugState();
  for (let i = 0; i < WIN_POSITION; i++) { blue = startTugRound(blue); blue = buzzIn(blue, "blue"); blue = submitTugAnswer(blue, "blue", blue.question.answer); }
  assert.equal(blue.rope, WIN_POSITION);
  assert.equal(blue.winner, "blue");
});

test("3D participants reach the rope with two hands and ground textures are generated locally", async () => {
  const html = await readFile(new URL("../public/games/tarik-tambang-3d.html", import.meta.url), "utf8");
  assert.match(html, /function makeSurfaceTexture\(/);
  assert.match(html, /new THREE\.CanvasTexture\(canvas\)/);
  assert.match(html, /texture\.encoding=THREE\.sRGBEncoding/);
  assert.doesNotMatch(html, /SRGBColorSpace/);
  assert.match(html, /const zCorrection=teamColor===redMat\?zOffset:-zOffset/);
  assert.match(html, /hand\.position\.set\(zCorrection\+side\*\.1,1\.16,\.78\)/);
  assert.match(html, /arm\.rotation\.x=Math\.PI\/2/);
  assert.match(html, /redTeam\.position\.x=-7\+ropeX\*\.13/);
  assert.match(html, /blueTeam\.position\.x=7\+ropeX\*\.13/);
  assert.match(html, /Math\.max\(0,-state\.rope\)/);
  assert.match(html, /Math\.max\(0,state\.rope\)/);
});


test("finish screen reports the same team score orientation as the live scoreboard", async () => {
  const html = await readFile(new URL("../public/games/tarik-tambang-3d.html", import.meta.url), "utf8");
  assert.match(html, /Skor tarikan akhir: Merah "\+Math\.max\(0,-state\.rope\)\+" — Biru "\+Math\.max\(0,state\.rope\)/);
  assert.match(html, /\$\("redScore"\)\.textContent=Math\.max\(0,-state\.rope\)/);
  assert.match(html, /\$\("blueScore"\)\.textContent=Math\.max\(0,state\.rope\)/);
});


test("Tarik Tambang inline ES module passes Node syntax validation", async () => {
  const html = await readFile(new URL("../public/games/tarik-tambang-3d.html", import.meta.url), "utf8");
  const match = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(match, "inline ES module must exist");
  const checked = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: match[1], encoding: "utf8" });
  assert.equal(checked.status, 0, checked.stderr || checked.stdout || "inline module syntax check failed");
});

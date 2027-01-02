import test from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { createQuestion, createInitialSnake, isOppositeDirection, nextHeadPosition, isInsideGrid, hitsSnake, applySnakeStep, isCorrectAnswer, getBestScore, getAvailableAppleCells, resolveSnakeStep, getNextQueuedDirection,captureWebGLRecoveryState,restoreWebGLRecoveryState, resolveAnswerOutcome, GRID_SIZE } from "../public/games/serpentine-3d-core.mjs";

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
test("3D game is registered and touch accessible; external wrapper records results without editing its source", async () => {
  const [catalog, html] = await Promise.all([
    readFile(new URL("../app/games/catalog.ts", import.meta.url), "utf8"),
    readFile(new URL("../public/games/serpentine-3d.html", import.meta.url), "utf8"),
  ]);
  assert.match(catalog, /id: "serpentine-3d"/);
  assert.match(catalog, /href: "\/games\/play\/serpentine-3d\?launch=/);
  assert.match(catalog, /resultPolicy: "record-on-finish"/);
  assert.match(html, /THREE\.WebGLRenderer/);
  assert.match(html, /\.joy/);
  assert.match(html, /pointerdown/);
  assert.match(html, /ArrowUp/);
  assert.match(html, /localStorage/);
  assert.match(html, /resolveSnakeStep\(snake,direction,growNext\)/);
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
 assert.ok(html.includes("PlaneGeometry(GRID_SIZE+.35,GRID_SIZE+.35)"));
 assert.ok(html.includes("GridHelper(GRID_SIZE,GRID_SIZE"));
 assert.ok(html.includes("edge=half+.22"));
 assert.ok(html.includes("camera.position.set(0,19,22)") || html.includes("camera.position.set(0,innerWidth<700?24:19,cameraFollowDistance+9)"));
 assert.ok(html.includes("cameraFollowDistance=innerWidth<700?18:13"));
 assert.ok(html.includes("new THREE.PlaneGeometry(52,52)"));
});

test("Serpentine supports garden as default and snow as an optional scene theme", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.ok(html.includes('theme="garden"'));
 assert.ok(html.includes('data-theme="garden"'));
 assert.ok(html.includes('data-theme="snow"'));
 assert.ok(html.includes("function applyTheme(next)"));
 assert.ok(html.includes("function buildEnvironment(kind=theme)"));
 assert.ok(html.includes('addTree(environmentGroup,x,z,"garden"'));
 assert.ok(html.includes('addTree(environmentGroup,x,z,"snow"'));
 assert.ok(html.includes("aria-pressed"));
 assert.ok(html.includes("Taman Ceria"));
 assert.ok(html.includes("Dunia Salju"));
});

test("Serpentine forest scenery stays outside the playable grid", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.ok(html.includes("const forest=[[-14,-14]"));
 assert.ok(html.includes("mushrooms=[[-12,-9]"));
 assert.ok(html.includes("Math.cos(i*2.4)*(12.1"));
 assert.ok(html.includes("Math.cos(angle)*13.15"));
 assert.ok(!html.includes("Math.random()-.5)*GRID_SIZE"));
});

test("Serpentine disposes replaced 3D resources and reports renderer initialization failure", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.ok(html.includes("function disposeObject3D(root)"));
 assert.ok(html.includes("disposeObject3D(environmentGroup)"));
 assert.ok(html.includes("disposeObject3D(apple)"));
 assert.ok(html.includes("disposeObject3D(m)"));
 assert.ok(html.includes("Tampilan 3D tidak dapat dimuat"));
 assert.ok(html.includes("WebGLRenderer"));
});

test("Serpentine keeps the same question, score, and control flow with external result tracking", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.ok(html.includes("showQuiz()"));
 assert.ok(html.includes("resolveAnswerOutcome(q,choice,score,stepDelay)"));
 assert.ok(html.includes("growNext=outcome.grow"));
 assert.ok(html.includes("function togglePause"));
 assert.ok(html.includes("function startGame"));
 assert.ok(html.includes("ArrowUp"));
 assert.ok(html.includes("pointerdown"));
 assert.ok(html.includes("localStorage"));
 assert.doesNotMatch(html,/supabase|fetch\(|XMLHttpRequest|GrisanUniverseResult/);
});

test("Serpentine inline ES module passes Node syntax validation", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 const match=html.match(/<script type="module">([\s\S]*?)<\/script>/);
 assert.ok(match,"inline ES module must exist");
 const directory=await mkdtemp(join(tmpdir(),"serpentine-syntax-"));
 const file=join(directory,"serpentine-inline.mjs");
 try {
  await writeFile(file,match[1],"utf8");
  execFileSync(process.execPath,["--check",file],{stdio:"pipe"});
 } finally {
  await rm(directory,{recursive:true,force:true});
 }
});

test("apple spawn candidates never overlap the snake and stay inside the playable margin", () => {
 const snake=createInitialSnake();
 const cells=getAvailableAppleCells(snake);
 assert.equal(cells.length,(GRID_SIZE-2)*(GRID_SIZE-2)-snake.length);
 const occupied=new Set(snake.map(({x,z})=>`${x},${z}`));
 for(const cell of cells){
  assert.ok(cell.x>=1&&cell.x<GRID_SIZE-1);
  assert.ok(cell.z>=1&&cell.z<GRID_SIZE-1);
  assert.ok(!occupied.has(`${cell.x},${cell.z}`));
 }
});

test("apple spawn handles a full board, invalid dimensions, and malformed snake input", () => {
 const full=[];
 for(let x=1;x<GRID_SIZE-1;x++)for(let z=1;z<GRID_SIZE-1;z++)full.push({x,z});
 assert.deepEqual(getAvailableAppleCells(full),[]);
 assert.deepEqual(getAvailableAppleCells([],0),[]);
 assert.deepEqual(getAvailableAppleCells([],21,-1),[]);
 assert.equal(getAvailableAppleCells(null).length,(GRID_SIZE-2)*(GRID_SIZE-2));
 assert.equal(getAvailableAppleCells([{x:1.5,z:2},{x:2,z:2}],21).length,(GRID_SIZE-2)*(GRID_SIZE-2)-1);
});


test("answer flow preserves the finished state when the board has no free apple cell", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/if\(!free\.length\)\{finish\(true\);return\}/);
 assert.match(html,/setHud\(\);drawSnake\(\);placeApple\(\);running=!ended\}/);
});

test("resize recenters camera on the active snake head in both viewport modes", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.ok(html.includes("const focus=world(snake[0]||{x:half,z:half})"));
 assert.ok(html.includes("camera.position.x=focus.x"));
 assert.ok(html.includes("camera.lookAt(focus.x,0,focus.z)"));
 assert.ok(html.includes("cameraFollowDistance=innerWidth<700?18:13"));
});


test("restart resets the camera to the new centered snake before the next movement", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/function focusCamera\(\)\{if\(!camera\)return;const focus=world\(snake\[0\]\|\|\{x:half,z:half\}\);camera\.position\.x=focus\.x;camera\.position\.z=focus\.z\+cameraFollowDistance\+9;camera\.lookAt\(focus\.x,0,focus\.z\)\}/);
 const start=html.slice(html.indexOf("function startGame()"),html.indexOf("function requestDirection"));
 assert.match(start,/clearSnake\(\);drawSnake\(\);focusCamera\(\);placeApple\(\)/);
 assert.match(html,/function resize\(\)\{[^}]*focusCamera\(\)/);
});

test("camera keeps the same rear follow offset after movement and viewport resize", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.ok(html.includes("camera.position.z=focus.z+cameraFollowDistance+9"));
 assert.ok(html.includes("world(next).z+cameraFollowDistance+9-camera.position.z"));
 assert.ok(html.includes("camera.lookAt(world(next).x,0,world(next).z)"));
});

test("integrated snake step distinguishes safe movement, wall collision, and self collision", () => {
 const snake=[{x:5,z:5},{x:4,z:5},{x:3,z:5}];
 const moved=resolveSnakeStep(snake,{x:0,z:1});
 assert.equal(moved.status,"moved");
 assert.deepEqual(moved.snake,[{x:5,z:6},{x:5,z:5},{x:4,z:5}]);
 assert.equal(resolveSnakeStep([{x:5,z:0}],{x:0,z:-1}).status,"wall");
 assert.equal(resolveSnakeStep(snake,{x:1,z:0}).status,"moved");
 const loop=[{x:5,z:5},{x:5,z:6},{x:4,z:6},{x:4,z:5}];
 assert.equal(resolveSnakeStep(loop,{x:0,z:1}).status,"self");
});

test("integrated snake step allows entering a vacating tail cell but blocks it while growing", () => {
 const snake=[{x:2,z:2},{x:2,z:3},{x:1,z:3},{x:1,z:2}];
 const direction={x:-1,z:0};
 const normal=resolveSnakeStep(snake,direction,false);
 assert.equal(normal.status,"moved");
 assert.deepEqual(normal.snake[0],{x:1,z:2});
 assert.equal(normal.snake.length,snake.length);
 const growing=resolveSnakeStep(snake,direction,true);
 assert.equal(growing.status,"self");
 assert.equal(growing.snake,snake);
});

test("integrated snake step safely rejects empty or malformed movement state", () => {
 assert.equal(resolveSnakeStep([], {x:1,z:0}).status,"invalid");
 assert.equal(resolveSnakeStep([{x:1,z:1}], null).status,"invalid");
 assert.equal(resolveSnakeStep([{x:1,z:1}], {x:1,z:1}).status,"invalid");
 assert.equal(resolveSnakeStep([{x:1,z:1}], {x:1,z:0}, false, 0).status,"wall");
});


test("direction input buffers at most one turn per movement tick", () => {
 const right={x:1,z:0}, up={x:0,z:-1}, left={x:-1,z:0}, down={x:0,z:1};
 assert.deepEqual(getNextQueuedDirection(right,right,up),up);
 assert.deepEqual(getNextQueuedDirection(right,up,left),up);
 assert.deepEqual(getNextQueuedDirection(right,up,down),up);
 assert.deepEqual(getNextQueuedDirection(right,right,left),right);
 assert.deepEqual(getNextQueuedDirection(up,up,left),left);
});

test("direction input buffer ignores malformed directions without corrupting queued state", () => {
 const right={x:1,z:0}, up={x:0,z:-1};
 assert.deepEqual(getNextQueuedDirection(right,right,{x:1,z:1}),right);
 assert.deepEqual(getNextQueuedDirection(right,up,null),up);
 assert.deepEqual(getNextQueuedDirection(right,right,{x:0,z:0}),right);
});

test("malformed queued state cannot poison the next movement direction", () => {
 const right={x:1,z:0}, up={x:0,z:-1};
 assert.deepEqual(getNextQueuedDirection(right,{x:2,z:0},up),up);
 assert.deepEqual(getNextQueuedDirection(right,{x:2,z:0},null),right);
 assert.deepEqual(getNextQueuedDirection({x:1,z:1},{x:2,z:0},up),up);
 assert.deepEqual(getNextQueuedDirection(null,{x:2,z:0},null),null);
});


test("Serpentine garden and snow scenes preserve distinct saturated ground and playfield palettes", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/color:winter\?0x9fc4d5:0x347f3d/);
 assert.match(html,/color:winter\?0x8abbd0:0x4b9b43/);
 assert.match(html,/scene\.background=new THREE\.Color\(winter\?0x78a9c8:0x68c9ed\)/);
 assert.match(html,/color:\[0x176b79,0x21899a,0x15586b\]/);
 assert.match(html,/color:0xeaf7fc/);
 assert.match(html,/new THREE\.Fog\(winter\?0x9abed2:0x8acb91,38,68\)/);
});

test("Serpentine garden trees reuse Dikejar Macan's recognizable layered cone-tree silhouette", async () => {
 const [html,macan]=await Promise.all([
  readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8"),
  readFile(new URL("../public/games/dikejar-macan.html",import.meta.url),"utf8"),
 ]);
 assert.match(macan,/function createTree\(\)/);
 assert.match(macan,/new THREE\.ConeGeometry\(1\.9 - i \* 0\.38, 2\.2 - i \* 0\.25, 7\)/);
 assert.match(html,/new THREE\.ConeGeometry\(\(1\.9-tier\*\.38\)\*scale,\(2\.2-tier\*\.25\)\*scale,7\)/);
 assert.match(html,/const leavesColors=\[0x2e8b3c,0x3da34d,0x226b2f\]/);
 assert.match(html,/function addMushroom\(group,x,z,scale=1,capColor=0xe63946\)/);
 assert.match(html,/mushrooms=\[\[-12,-9\]/);
 assert.match(html,/Jalur tanah melingkar memberi kedalaman seperti jalur hutan Dikejar Macan/);
 assert.doesNotMatch(html,/new THREE\.IcosahedronGeometry\(leaf\.r\*scale,1\)/);
});

test("Serpentine renderer controls overexposure with tone mapping and restrained light levels", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/renderer\.toneMapping=THREE\.ACESFilmicToneMapping/);
 assert.match(html,/renderer\.toneMappingExposure=1\.05/);
 assert.match(html,/new THREE\.HemisphereLight\(0xe5fff0,0x254936,\.82\)/);
 assert.match(html,/new THREE\.DirectionalLight\(0xffffff,1\.25\)/);
 assert.doesNotMatch(html,/HemisphereLight\([^;]*,1\.65\)/);
 assert.doesNotMatch(html,/DirectionalLight\(0xffffff,2\.15\)/);
});

test("Serpentine borrows only forest environment art while retaining its own grid gameplay", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/PlaneGeometry\(GRID_SIZE\+\.35,GRID_SIZE\+\.35\)/);
 assert.match(html,/GridHelper\(GRID_SIZE,GRID_SIZE/);
 assert.match(html,/resolveSnakeStep\(snake,direction,growNext\)/);
 assert.match(html,/function addTree\(group,x,z,kind="garden",scale=1\)/);
 assert.match(html,/function buildEnvironment\(kind=theme\)/);
 assert.match(html,/data-theme="garden"/);
 assert.match(html,/data-theme="snow"/);
 assert.match(html,/function addMushroom/);
 assert.doesNotMatch(html,/racing-game|racing-lobby|supabase/);
});


test("Serpentine uses a mobile-aware render budget and avoids expensive realtime shadow maps", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/function getRenderPixelRatio\(\)\{return Math\.min\(devicePixelRatio,innerWidth<700\?1\.1:1\.25\)\}/);
 assert.match(html,/new THREE\.WebGLRenderer\(\{canvas,antialias:false,alpha:false,powerPreference:"high-performance"\}\)/);
 assert.match(html,/renderer\.shadowMap\.enabled=false/);
 assert.match(html,/sun\.castShadow=false/);
 assert.match(html,/renderer\.setPixelRatio\(getRenderPixelRatio\(\)\)/);
});


test("correct Serpentine answer awards points, grows once, advances question and speeds up safely", () => {
 const outcome=resolveAnswerOutcome(createQuestion(0),42,20,.22);
 assert.deepEqual(outcome,{correct:true,score:30,stepDelay:.216,grow:true,advanceQuestion:true});
 const capped=resolveAnswerOutcome(createQuestion(0),42,30,.121);
 assert.equal(capped.stepDelay,.12);
});

test("incorrect Serpentine answer preserves score, pace, length and question index", () => {
 const outcome=resolveAnswerOutcome(createQuestion(0),36,20,.18);
 assert.deepEqual(outcome,{correct:false,score:20,stepDelay:.18,grow:false,advanceQuestion:false});
});

test("Serpentine answer outcome normalizes malformed score and delay without awarding free points", () => {
 const wrong=resolveAnswerOutcome(createQuestion(0),"not-an-answer",Number.NaN,Number.NaN);
 assert.deepEqual(wrong,{correct:false,score:0,stepDelay:.22,grow:false,advanceQuestion:false});
 const right=resolveAnswerOutcome(createQuestion(0),42,-5,0);
 assert.deepEqual(right,{correct:true,score:10,stepDelay:.216,grow:true,advanceQuestion:true});
});

test("HTML quiz answer path consumes the shared tested outcome instead of duplicating scoring rules", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/import \{[^}]*resolveAnswerOutcome[^}]*\} from "\.\/serpentine-3d-core\.mjs"/);
 assert.match(html,/const outcome=resolveAnswerOutcome\(q,choice,score,stepDelay\);score=outcome\.score/);
 assert.match(html,/if\(outcome\.correct\)\{if\(outcome\.advanceQuestion\)questionIndex\+\+;stepDelay=outcome\.stepDelay;growNext=outcome\.grow/);
 assert.doesNotMatch(html,/function answer\([^]*?isCorrectAnswer\(q,choice\)/);
});


test("Serpentine reports missing Three.js CDN inside the guarded renderer initialization path", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.match(html,/let materials;/);
 assert.doesNotMatch(html,/const materials=\{body:new THREE\.MeshStandardMaterial/);
 assert.match(html,/function init3D\(\)\{materials=\{body:new THREE\.MeshStandardMaterial/);
 assert.match(html,/try\{init3D\(\)\}catch\(error\)\{[^}]*Tampilan 3D tidak dapat dimuat/);
});

test("Serpentine preserves active, paused, quiz, and ended state across WebGL context recovery", async () => {
 const html=await readFile(new URL("../public/games/serpentine-3d.html",import.meta.url),"utf8");
 assert.ok(html.includes("contextLost=false,contextRecoveryState=null"));
 assert.ok(html.includes("function handleWebGLContextLost(event)"));
 assert.ok(html.includes("event.preventDefault();contextLost=true"));
 assert.ok(html.includes("contextRecoveryState=captureWebGLRecoveryState({running,paused,quizOpen,ended})"));
 assert.ok(html.includes("function handleWebGLContextRestored()"));
 assert.ok(html.includes("const restored=restoreWebGLRecoveryState(contextRecoveryState,{quizOpen,ended})"));
 assert.ok(html.includes("canvas.addEventListener(\"webglcontextlost\",handleWebGLContextLost,false)"));
 assert.ok(html.includes("canvas.addEventListener(\"webglcontextrestored\",handleWebGLContextRestored,false)"));
 assert.ok(html.includes("if(!contextLost)renderer.render(scene,camera)"));
});

test("WebGL recovery state machine restores active, paused, quiz, start, and ended states", () => {
 const active=captureWebGLRecoveryState({running:true,paused:false,quizOpen:false,ended:false});
 assert.deepEqual(active,{wasRunning:true,wasPaused:false});
 assert.deepEqual(restoreWebGLRecoveryState(active,{quizOpen:false,ended:false}),{running:true,paused:false});
 const paused=captureWebGLRecoveryState({running:false,paused:true,quizOpen:false,ended:false});
 assert.deepEqual(restoreWebGLRecoveryState(paused,{quizOpen:false,ended:false}),{running:false,paused:true});
 const quiz=captureWebGLRecoveryState({running:false,paused:false,quizOpen:true,ended:false});
 assert.deepEqual(restoreWebGLRecoveryState(quiz,{quizOpen:true,ended:false}),{running:false,paused:false});
 const start=captureWebGLRecoveryState({running:false,paused:false,quizOpen:false,ended:false});
 assert.deepEqual(restoreWebGLRecoveryState(start,{quizOpen:false,ended:false}),{running:false,paused:false});
 assert.deepEqual(restoreWebGLRecoveryState(active,{quizOpen:false,ended:true}),{running:false,paused:false});
});

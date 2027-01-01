import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const getRuntime = (html) => {
 const scripts=[...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)].filter(m=>!/\\bsrc\\s*=/.test(m[1])&&m[2].trim());
 assert.equal(scripts.length,1,"game should have one inline runtime");
 return scripts[0][2];
};
function fractionValue(value){
 const mixed=value.match(/^(\\d+)\\s+(\\d+)\\/(\\d+)$/);
 if(mixed)return (Number(mixed[1])*Number(mixed[3])+Number(mixed[2]))/Number(mixed[3]);
 const simple=value.match(/^(\\d+)\\/(\\d+)$/);
 if(simple)return Number(simple[1])/Number(simple[2]);
 if(/^\\d+$/.test(value))return Number(value);
 throw new Error("Unsupported fraction token: "+value);
}

test("Fraction.io import keeps the UploadGame source and remains a separate 2D game from Serpentine 3D", async()=>{
 const [source,html,serpentine]=await Promise.all([read("../UploadGame/ular_pecahan_fraction_io.html"),read("../public/games/ular-pecahan-fraction-io.html"),read("../public/games/serpentine-3d.html")]);
 assert.match(source,/<title>ULAR PECAHAN — Fraction.io Kelas 6 SD<\\/title>/);
 assert.match(html,/<title>Ular Pecahan — Fraction.io Kelas 6 SD<\\/title>/);
 assert.match(serpentine,/<title>Serpentine 3D — Ular Matematika<\\/title>/);
 assert.ok(source.includes("const QUIZ_DATA = ["));
 assert.ok(html.includes("touchcancel"));
 assert.ok(html.includes("window.addEventListener(\"blur\""));
});

test("complete inline runtime parses and all referenced DOM IDs are unique and present",async()=>{
 const html=await read("../public/games/ular-pecahan-fraction-io.html");
 const runtime=getRuntime(html);
 assert.doesNotThrow(()=>new vm.Script(runtime));
 const ids=[...html.matchAll(/\\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 const refs=[...runtime.matchAll(/getElementById\\(['"]([^'"]+)['"]\\)/g)].map(m=>m[1]);
 for(const id of new Set(refs))assert.ok(ids.includes(id),"missing #"+id);
});

test("all 16 fraction questions have mathematically correct, unique choices and one answer",async()=>{
 const runtime=getRuntime(await read("../public/games/ular-pecahan-fraction-io.html"));
 const match=runtime.match(/const QUIZ_DATA = (\\[[\\s\\S]*?\\n    \\]);/);
 assert.ok(match,"question bank exists");
 const bank=vm.runInNewContext("("+match[1]+")");
 assert.equal(bank.length,16);
 for(const [i,q] of bank.entries()){
  assert.ok(q.q&&q.ans,"question "+i+" has prompt and answer");
  assert.equal(q.options.length,4);
  const values=q.options.map(fractionValue);
  assert.equal(new Set(values).size,4,"question "+i+" has mathematically distinct options");
  assert.equal(values.filter(v=>v===fractionValue(q.ans)).length,1,"question "+i+" has exactly one correct option");
 }
});

test("fraction-tile progression awards correct answers and gives bounded feedback for wrong answers",async()=>{
 const runtime=getRuntime(await read("../public/games/ular-pecahan-fraction-io.html"));
 for(const marker of ["function spawnFractionTilesForCurrentQuestion()","function updateQuestionHUD()","if (ft.isCorrect)","correctCount++","currentQIdx = (currentQIdx + 1) % QUIZ_DATA.length","player.score += gain","player.length = Math.min(260, player.length + 12 * mult)","wrongCount++","player.score = Math.max(0, player.score - 5)","showFeedback","formatMathHTML(q.ans)"])assert.ok(runtime.includes(marker),"missing question flow: "+marker);
});

test("solo arena lifecycle, bots, game-over and replay paths are connected",async()=>{
 const runtime=getRuntime(await read("../public/games/ular-pecahan-fraction-io.html"));
 for(const marker of ["function initWorld(isPlayingNow = false)","function update(dt)","function killBot(bot)","function killPlayer(reason)","function gameLoop(ts)","function render()","btnStartGame').addEventListener('click'","btnPlayAgain').addEventListener('click'","gameState = \"playing\"","gameState = \"gameover\"","BOT_CONFIGS.forEach","snakes.push(player)","document.getElementById(\"finalScore\")"])assert.ok(runtime.includes(marker),"missing game lifecycle: "+marker);
 assert.doesNotMatch(runtime,/WebSocket|localStorage|supabase/i);
});

test("joystick, boost, keyboard and focus-loss recovery are wired",async()=>{
 const runtime=getRuntime(await read("../public/games/ular-pecahan-fraction-io.html"));
 for(const marker of ["function handleJoyMove(clientX, clientY)","function resetJoy()","joyBase.addEventListener(\"touchstart\"","joyBase.addEventListener(\"touchmove\"","joyBase.addEventListener(\"touchend\"","joyBase.addEventListener(\"touchcancel\"","btnBoost.addEventListener(\"touchstart\"","btnBoost.addEventListener(\"touchend\"","btnBoost.addEventListener(\"touchcancel\"","window.addEventListener(\"keydown\"","window.addEventListener(\"keyup\"","window.addEventListener(\"blur\"","Object.keys(keys).forEach"])assert.ok(runtime.includes(marker),"missing control: "+marker);
});

test("catalogue registers Fraction.io as solo standalone and local-only",async()=>{
 const catalog=await read("../app/games/catalog.ts");
 assert.match(catalog,/id: "ular-pecahan-fraction-io"[\\s\\S]*?href: "\\/games\\/ular-pecahan-fraction-io\\.html"/);
 assert.match(catalog,/id: "ular-pecahan-fraction-io"[\\s\\S]*?playMode: "solo"/);
 assert.match(catalog,/id: "ular-pecahan-fraction-io"[\\s\\S]*?launchMode: "standalone"/);
 assert.match(catalog,/id: "ular-pecahan-fraction-io"[\\s\\S]*?resultPolicy: "local-only"/);
 const page=await read("../app/games/page.tsx");
 assert.match(page,/universeGames\\.filter\\(\\(game\\) => game\\.enabled\\)/);
});

test("standard game regression command includes Fraction.io checks",async()=>{
 const pkg=JSON.parse(await read("../package.json"));
 assert.match(pkg.scripts["test:games"],/scripts\\/ular-pecahan-fraction-io\\.test\\.mjs/);
});

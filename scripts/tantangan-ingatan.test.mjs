import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createMemoryDeck, formatElapsed, isMatchingPair } from "../public/games/tantangan-ingatan-core.mjs";
test("easy memory deck contains six simple multiplication/division equation-answer pairs",()=>{const deck=createMemoryDeck(12345);assert.equal(deck.length,12);assert.equal(new Set(deck.map(card=>card.id)).size,12);assert.equal(new Set(deck.map(card=>card.pairId)).size,6);for(const pairId of new Set(deck.map(card=>card.pairId))){const pair=deck.filter(card=>card.pairId===pairId);assert.equal(pair.length,2);assert.deepEqual(pair.map(card=>card.kind).sort(),["answer","equation"]);const equation=pair.find(card=>card.kind==="equation"),answer=pair.find(card=>card.kind==="answer");const [left,right]=equation.text.split(/[×÷]/).map(value=>Number(value.trim()));const expected=equation.text.includes("×")?left*right:left/right;assert.equal(Number(answer.text),expected);assert.ok(expected>=1&&expected<=10);if(equation.text.includes("×")){assert.ok(left>=1&&left<=4&&right>=1&&right<=4);}else{assert.ok(left>=1&&left<=20&&right>=1&&right<=5&&expected>=1&&expected<=10);assert.equal(left,right*expected);}}});
test("memory deck shuffle is deterministic for a seed and changes with another seed",()=>{assert.deepEqual(createMemoryDeck(77),createMemoryDeck(77));assert.notDeepEqual(createMemoryDeck(77).map(card=>card.id),createMemoryDeck(78).map(card=>card.id));});
test("only distinct equation and answer cards from the same fact form a match",()=>{const deck=createMemoryDeck(1),equation=deck.find(card=>card.kind==="equation"),answer=deck.find(card=>card.pairId===equation.pairId&&card.kind==="answer"),otherAnswer=deck.find(card=>card.kind==="answer"&&card.pairId!==equation.pairId);assert.equal(isMatchingPair(equation,answer),true);assert.equal(isMatchingPair(equation,equation),false);assert.equal(isMatchingPair(equation,otherAnswer),false);assert.equal(isMatchingPair(null,answer),false);});
test("elapsed time is formatted safely",()=>{assert.equal(formatElapsed(0),"00:00");assert.equal(formatElapsed(59999),"00:59");assert.equal(formatElapsed(61000),"01:01");assert.equal(formatElapsed(-10),"00:00");assert.equal(formatElapsed(Number.NaN),"00:00");});
test("memory game is launched through the Hub wrapper while its original runtime stays backend-free",async()=>{const [catalog,html]=await Promise.all([readFile(new URL("../app/games/catalog.ts",import.meta.url),"utf8"),readFile(new URL("../public/games/tantangan-ingatan.html",import.meta.url),"utf8")]);assert.match(catalog,/id: "tantangan-ingatan"/);assert.match(catalog,/href: "\/games\/play\/tantangan-ingatan\?launch=/);assert.match(catalog,/resultPolicy: "record-on-finish"/);assert.match(html,/import \{ createMemoryDeck, isMatchingPair, formatElapsed \}/);assert.doesNotMatch(html,/supabase|fetch\(|XMLHttpRequest|GrisanUniverseResult/);assert.match(html,/Tantangan Ingatan/);});
test("restarting during a mismatch clears the pending reveal timer", async () => {
  const html = await readFile(new URL("../public/games/tantangan-ingatan.html", import.meta.url), "utf8");
  assert.match(html, /mismatchTimer=null/);
  assert.match(html, /if\(mismatchTimer!==null\)\{clearTimeout\(mismatchTimer\);mismatchTimer=null;\}/);
  assert.match(html, /mismatchTimer=setTimeout\(\(\)=>\{mismatchTimer=null;/);
});
test("3D memory board renders readable tiles with controlled lighting and raycast interaction", async () => {
 const html=await readFile(new URL("../public/games/tantangan-ingatan.html", import.meta.url), "utf8");
 assert.match(html,/THREE\.WebGLRenderer/);
 assert.match(html,/new THREE\.BoxGeometry/);
 assert.match(html,/new THREE\.CanvasTexture/);
 assert.match(html,/new THREE\.Raycaster/);
 assert.match(html,/canvas\.addEventListener\("pointerdown",onPointer\)/);
 assert.match(html,/renderer\.toneMapping=THREE\.ACESFilmicToneMapping/);
 assert.match(html,/toneMappingExposure=\.9/);
 assert.match(html,/new THREE\.HemisphereLight\(0xeaffff,0x427b65,\.9\)/);
 assert.match(html,/new THREE\.DirectionalLight\(0xffffff,1\.05\)/);
 assert.match(html,/#15566b/);
 assert.match(html,/tile\.scale\.y=\.18\+Math\.sin\(d\.flip\*Math\.PI\)\*\.82/);
 assert.match(html,/d\.face\.visible=d\.flip>\.5/);
 assert.match(html,/mismatchTimer=setTimeout/);
 assert.doesNotMatch(html,/supabase|fetch\(|XMLHttpRequest|GrisanUniverseResult/);
});
test("easy 12-card board centers its rows and reports renderer failures instead of leaving a black screen", async () => {
 const html=await readFile(new URL("../public/games/tantangan-ingatan.html", import.meta.url), "utf8");
 assert.match(html,/pairs">0\/6/);
 assert.match(html,/const totalPairs=\(\)=>deck\.length\/2/);
 assert.ok(html.includes("const columns=3,rowCount=Math.ceil(deck.length/columns),row=Math.floor(index/columns)"));
 assert.match(html,/if\(matched\.size===totalPairs\(\)\)finish\(\)/);
 assert.match(html,/function init\(\)\{if\(!window\.THREE\)throw new Error/);
 assert.match(html,/try\{init\(\);reset\(\)\}catch\(error\)/);
 assert.match(html,/id="renderError"/);
 assert.match(html,/new THREE\.WebGLRenderer\(\{canvas,antialias:true,alpha:false\}\)/);
 assert.match(html,/function animate\(\)\{requestAnimationFrame\(animate\)/);
 assert.doesNotMatch(html,/for\(let i=0;i<16;i\+\+\)\{const card=deck\[i\];makeTile\(card,i\)\}function init/);
});

test("portrait viewport fits the full board and resize recalculates camera framing", async () => {
 const html=await readFile(new URL("../public/games/tantangan-ingatan.html",import.meta.url),"utf8");
 assert.ok(html.includes("function fitCamera(){if(!camera)return;const aspect=Math.max(camera.aspect,.45);const fit=Math.max(1,Math.min(1.5,Math.sqrt(1.55/aspect)))"));
 assert.ok(html.includes("camera.position.set(0,9.5*fit,11.5*fit)"));
 assert.match(html,/camera\.aspect=innerWidth\/innerHeight;camera\.updateProjectionMatrix\(\);fitCamera\(\)/);
});
test("restarting the memory board disposes old tile geometries, materials and textures", async () => {
 const html=await readFile(new URL("../public/games/tantangan-ingatan.html",import.meta.url),"utf8");
 assert.match(html,/function disposeTile\(tile\)\{scene\.remove\(tile\);for\(const child of tile\.children\)\{child\.geometry\?\.dispose\(\)/);
 assert.match(html,/child\.material;.*item\.map\?\.dispose\(\).*item\.dispose\(\)/);
 assert.match(html,/tiles\.forEach\(disposeTile\);tiles=\[\]/);
});


test("3D memory cards use a larger three-column layout and substantially larger readable labels", async () => {
 const html=await readFile(new URL("../public/games/tantangan-ingatan.html",import.meta.url),"utf8");
 assert.ok(html.includes("new THREE.BoxGeometry(2.2,.24,1.62)"));
 assert.ok(html.includes("new THREE.PlaneGeometry(2.04,1.46)"));
 assert.ok(html.includes('x.font=kind==="equation"?"900 104px Trebuchet MS":"900 150px Trebuchet MS"'));
 assert.ok(html.includes("const columns=3,rowCount=Math.ceil(deck.length/columns),row=Math.floor(index/columns)"));
 assert.ok(!html.includes("index%4-1.5"));
});

test("WebGL context loss pauses the round, clears delayed mismatch work, and restores a fresh playable board", async () => {
 const html=await readFile(new URL("../public/games/tantangan-ingatan.html",import.meta.url),"utf8");
 assert.match(html,/canvas\.addEventListener\("webglcontextlost",onContextLost,false\)/);
 assert.match(html,/canvas\.addEventListener\("webglcontextrestored",onContextRestored,false\)/);
 assert.match(html,/function onContextLost\(event\)\{event\.preventDefault\(\);active=false;locked=true;stopClock\(\)/);
 assert.match(html,/if\(mismatchTimer!==null\)\{clearTimeout\(mismatchTimer\);mismatchTimer=null\}opened=\[\]/);
 assert.match(html,/function onContextRestored\(\)\{\$\("renderError"\)\.classList\.add\("hidden"\);reset\(\)/);
});


test("memory game inline module parses as JavaScript after lifecycle changes", async () => {
 const html=await readFile(new URL("../public/games/tantangan-ingatan.html",import.meta.url),"utf8");
 const moduleSource=html.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];
 assert.ok(moduleSource,"module script must exist");
 const checked=spawnSync(process.execPath,["--input-type=module","--check"],{input:moduleSource,encoding:"utf8"});
 assert.equal(checked.status,0,checked.stderr||checked.stdout||"inline module syntax check failed");
});

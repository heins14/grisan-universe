import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("Kotak Ilmu Racing V1 and V2 use a dedicated mobile steering joystick", async () => {
  for (const path of ["../public/games/kotak-ilmu-racing-3d.html", "../public/games/kotak-ilmu-racing-3d-v2.html"]) {
    const html = await read(path);
    assert.match(html, /id="racing-steer-joystick"/);
    assert.match(html, /class="racing-steer-thumb"/);
    assert.match(html, /setPointerCapture\(e\.pointerId\)/);
    assert.match(html, /pointercancel/);
    assert.match(html, /lostpointercapture/);
    assert.match(html, /bindSteeringJoystick\(\)/);
    assert.doesNotMatch(html, /id="btn-left"/);
    assert.doesNotMatch(html, /id="btn-right"/);
  }
});

test("Kotak racing joystick does not conflict with canvas swipe or simultaneous gas touch", async () => {
  for (const path of ["../public/games/kotak-ilmu-racing-3d.html", "../public/games/kotak-ilmu-racing-3d-v2.html"]) {
    const html = await read(path);
    assert.match(html, /closest\('#racing-steer-joystick, #btn-gas, #btn-autogas, #btn-pause'\)/);
    assert.match(html, /if \(!touchSteerActive\) return;[\s\S]*?touchSteerActive = false/);
    assert.match(html, /activePointers = new Set\(\)/);
    assert.match(html, /el\.setPointerCapture\(e\.pointerId\)/);
  }
});

test("Charlie Sirkus replaces lane buttons with a multi-touch joystick while preserving jump action", async () => {
  const html = await read("../public/games/sirkus-3d.html");
  assert.match(html, /id="circus-steer-joystick"/);
  assert.match(html, /bindCircusSteeringJoystick\(\)/);
  assert.match(html, /zone\.setPointerCapture\(e\.pointerId\)/);
  assert.match(html, /pointercancel/);
  assert.match(html, /lostpointercapture/);
  assert.match(html, /function triggerJump\(\)/);
  assert.match(html, /ontouchstart="handleTouchControl\(event, 'jump'\)"/);
  assert.doesNotMatch(html, /handleTouchControl\(event, 'left'\)/);
  assert.doesNotMatch(html, /handleTouchControl\(event, 'right'\)/);
});

test("game catalog retains every enabled game and room discovery stays tied to the shared catalogue", async () => {
  const catalog = await read("../app/games/catalog.ts");
  const lounge = await read("../app/lounge/room.tsx");
  for (const slug of ["dikejar-macan", "charlie-sirkus-3d", "grisan-circuit", "misi-pulau", "aethelgard-edu-rpg", "aethelgard-edu-rpg-3d", "legenda-pecahan-3d", "tarik-tambang-3d", "kotak-ilmu-racing-v1", "kotak-ilmu-racing-v2", "tarik-tambang-3d-v2", "monopoli-edukasi-3d", "ular-pecahan-fraction-io", "serpentine-3d", "tantangan-ingatan"]) {
    assert.ok(catalog.includes('id: "' + slug + '"'), "catalog game missing: " + slug);
  }
  assert.match(lounge, /loungeGames\.map\(\(game\)/);
  assert.match(lounge, /data-game=\{game\.id\}/);
});

test("turn-based and memory games are not assigned movement joysticks by default", async () => {
  const monopoli = await read("../public/games/monopoli-edukasi-3d.html");
  const memory = await read("../public/games/tantangan-ingatan.html");
  assert.match(monopoli, /btn-roll/);
  assert.match(monopoli, /quiz-close-btn/);
  assert.match(memory, /pointerdown/);
  assert.doesNotMatch(memory, /id="joystick|id="runner-joystick/);
});

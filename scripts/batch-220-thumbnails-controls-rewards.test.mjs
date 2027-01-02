import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const slugs = [
  "dikejar-macan", "charlie-sirkus-3d", "grisan-circuit", "misi-pulau",
  "aethelgard-edu-rpg", "aethelgard-edu-rpg-3d", "legenda-pecahan-3d",
  "tarik-tambang-3d", "kotak-ilmu-racing-v1", "kotak-ilmu-racing-v2",
  "tarik-tambang-3d-v2", "monopoli-edukasi-3d", "ular-pecahan-fraction-io",
  "serpentine-3d", "tantangan-ingatan",
];

test("every enabled Lounge game has a dedicated, non-empty scene thumbnail", async () => {
  const catalog = await read("../app/games/catalog.ts");
  for (const slug of slugs) {
    assert.ok(catalog.includes('id: "' + slug + '"'), "missing game " + slug);
    assert.ok(catalog.includes('thumbnail: "/game-thumbnails/' + slug + '.svg"'), "missing thumbnail mapping " + slug);
    const svg = await read("../public/game-thumbnails/" + slug + ".svg");
    assert.match(svg, /^<svg\s/);
    assert.match(svg, /<title>[^<]+<\/title>/);
    assert.match(svg, /<\/svg>\s*$/);
    assert.ok(svg.length > 900, "thumbnail should contain scene artwork: " + slug);
  }
});

test("Legenda Pecahan 3D and Tarik Tambang 3D V2 thumbnails depict their own game objectives", async () => {
  const legenda = await read("../public/game-thumbnails/legenda-pecahan-3d.svg");
  const tug = await read("../public/game-thumbnails/tarik-tambang-3d-v2.svg");
  assert.match(legenda, /LEGENDA PECAHAN 3D/);
  assert.match(legenda, /3\/4/);
  assert.match(legenda, /#d75c45|#3972c9/);
  assert.match(tug, /TARIK TAMBANG 3D V2/);
  assert.match(tug, /3 × 8 = \?/);
  assert.match(tug, /#347bd0/);
  assert.match(tug, /#e34c4c/);
});

test("Lounge cards render the per-game artwork instead of emoji-only placeholders", async () => {
  const room = await read("../app/lounge/room.tsx");
  const css = await read("../app/globals.css");
  assert.match(room, /import Image from "next\/image"/);
  assert.match(room, /<Image src=\{game\.thumbnail\}/);
  assert.match(room, /sizes="\(max-width: 600px\) 50px/);
  assert.match(css, /lounge-world-art img \{ object-fit:cover/);
  assert.match(css, /safe-area/);
});

test("Aethelgard 2D retains its original D-pad and independent interaction button", async () => {
  const html = await read("../public/games/aethelgard-edu-rpg.html");
  assert.match(html, /data-dir="up"/);
  assert.match(html, /class="dpad-btn/);
  assert.match(html, /onclick="handleInteract\(\)"/);
  assert.doesNotMatch(html, /id="mobileJoystick"/);
});

test("Fraction.io joystick and boost support independent multi-touch pointer lifecycles", async () => {
  const html = await read("../public/games/ular-pecahan-fraction-io.html");
  assert.match(html, /joyBase\.addEventListener\("pointerdown"/);
  assert.match(html, /joyBase\.setPointerCapture\(event\.pointerId\)/);
  assert.match(html, /btnBoost\.setPointerCapture\(event\.pointerId\)/);
  assert.match(html, /pointercancel/);
  assert.match(html, /lostpointercapture/);
  assert.match(html, /fraction-joystick-wrap/);
  assert.match(html, /fraction-actions-wrap/);
  assert.match(html, /@media\(max-width:380px\)/);
  assert.doesNotMatch(html, /joyBase\.addEventListener\("touchstart"/);
  assert.doesNotMatch(html, /btnBoost\.addEventListener\("touchstart"/);
});

test("Aethelgard 3D keeps its original controls while Monopoli drag isolates pointers", async () => {
  const aethelgard = await read("../public/games/aethelgard-edu-rpg-3d.html");
  const adapter = await read("../public/games/native-game-result-adapter.js");
  const monopoli = await read("../public/games/monopoli-edukasi-3d.html");
  assert.match(aethelgard, /joyZone\.addEventListener\('pointerdown'/);
  assert.match(aethelgard, /setPointerCapture\(e\.pointerId\)/);
  assert.match(adapter, /feedbackId: "quizFeedback"/);
  assert.match(monopoli, /e\.pointerId !== dragPointerId/);
  assert.match(monopoli, /renderer\.domElement\.setPointerCapture\(e\.pointerId\)/);
  assert.match(monopoli, /pointercancel/);
  assert.match(monopoli, /lostpointercapture/);
});

test("mobile safe-area spacing is present on compact game HUDs and control clusters", async () => {
  for (const path of [
    "../public/games/dikejar-macan.html",
    "../public/games/sirkus-3d.html",
    "../public/games/kotak-ilmu-racing-3d.html",
    "../public/games/kotak-ilmu-racing-3d-v2.html",
    "../public/games/tarik-tambang-3d.html",
    "../public/games/tarik-tambang-3d-v2.html",
    "../public/games/serpentine-3d.html",
    "../public/games/tantangan-ingatan.html",
  ]) {
    const html = await read(path);
    assert.match(html, /safe-area-inset/, "safe-area inset missing in " + path);
  }
});


test("Grisan Circuit steering uses pointer ownership so BOOST can be used with another finger", async () => {
  const page = await read("../app/racing/page.tsx");
  const css = await read("../app/globals.css");
  assert.match(page, /onPointerDown=\{event =>/);
  assert.match(page, /steeringPointerId\.current = event\.pointerId/);
  assert.match(page, /setPointerCapture\(event\.pointerId\)/);
  assert.match(page, /onPointerUp=\{handlePointerEnd\}/);
  assert.match(page, /onPointerCancel=\{resetSteeringPointer\}/);
  assert.match(page, /onLostPointerCapture=\{resetSteeringPointer\}/);
  assert.doesNotMatch(page, /onTouchStart=/);
  assert.match(css, /\.buto-scene-touch\{touch-action:pan-y\}/);
  assert.match(css, /\.buto-playing \.buto-boost-button\{left:max\(10px,env\(safe-area-inset-left\)\)/);
});

test("Misi Pulau keeps its joystick and camera controls independent and inside narrow safe areas", async () => {
  const world = await read("../app/games/misi-pulau/world.tsx");
  const css = await read("../app/globals.css");
  assert.match(world, /joystickPointerId/);
  assert.match(world, /setPointerCapture/);
  assert.match(world, /addEventListener\("pointercancel",joystickEnd\)/);
  assert.match(world, /addEventListener\("lostpointercapture",joystickEnd\)/);
  assert.match(world, /addEventListener\("pointercancel",cameraPointerEnd\)/);
  assert.match(world, /cameraPointers/);
  assert.match(css, /\.misi-pulau-joystick\{left:max\(18px,env\(safe-area-inset-left\)\)/);
  assert.match(css, /@media\(max-width:360px\)/);
  assert.match(css, /\.misi-pulau-hud-challenge\{right:max\(8px,env\(safe-area-inset-right\)\);width:calc\(100% - 112px\)/);
});

test("all native game adapters emit answer outcome telemetry for correct-answer rewards", async () => {
  const sources = [
    ["../public/games/dikejar-macan.html", /grisan-native-answer/],
    ["../public/games/sirkus-3d.html", /grisan-native-answer/],
    ["../public/games/aethelgard-edu-rpg.html", /grisan-native-answer/],
    ["../public/games/aethelgard-edu-rpg-3d.html", /quizFeedback/],
    ["../public/games/legenda-pecahan-3d.html", /quiz-feedback/],
    ["../public/games/tarik-tambang-3d.html", /grisan-native-answer/],
    ["../public/games/tarik-tambang-3d-v2.html", /grisan-native-answer/],
    ["../public/games/kotak-ilmu-racing-3d.html", /grisan-native-answer/],
    ["../public/games/kotak-ilmu-racing-3d-v2.html", /grisan-native-answer/],
    ["../public/games/monopoli-edukasi-3d.html", /grisan-native-answer/],
    ["../public/games/ular-pecahan-fraction-io.html", /grisan-native-answer/],
    ["../public/games/serpentine-3d.html", /grisan-native-answer/],
    ["../public/games/tantangan-ingatan.html", /grisan-native-answer/],
  ];
  for (const [path, pattern] of sources) assert.match(await read(path), pattern, "telemetry missing " + path);
  const adapter = await read("../public/games/native-game-result-adapter.js");
  assert.match(adapter, /correctCount/);
  assert.match(adapter, /totalQuestions/);
  assert.match(adapter, /objectiveCompleted/);
  assert.match(adapter, /elapsedMs/);
  assert.match(adapter, /fixedTotalQuestions: 6/);
  assert.match(adapter, /"dikejar-macan": \{ kind: "multi-overlay"/);
  assert.match(adapter, /"charlie-sirkus-3d": \{ kind: "multi-overlay"/);
  assert.match(adapter, /successScoreId: "vic-score"/);
});

test("native result metrics are validated, persisted, and routed to the dedicated server reward RPC", async () => {
  const bridge = await read("../public/games/universe-result-bridge.js");
  const page = await read("../app/games/play/[slug]/page.tsx");
  const edge = await read("../supabase/functions/universe-games/index.ts");
  const migration = await read("../supabase/migrations/20270102090000_native_game_objective_time_rewards.sql");
  assert.match(bridge, /metrics\.correctCount/);
  assert.match(bridge, /metrics\.elapsedMs/);
  assert.match(bridge, /metrics: \{ \.\.\.metrics \}/);
  assert.match(page, /result\.metrics/);
  assert.match(page, /metrics\.objectiveCompleted/);
  assert.match(edge, /complete_native_universe_game_session/);
  assert.match(edge, /"dikejar-macan", "charlie-sirkus-3d"/);
  assert.match(migration, /'dikejar-macan', 'charlie-sirkus-3d'/);
  assert.match(migration, /10 \+ \(p_correct_count \* 10\) \+ objective_bonus \+ time_bonus/);
  assert.match(migration, /previous_best is null or p_elapsed_ms < previous_best/);
  assert.match(migration, /universe-game-native:/);
});

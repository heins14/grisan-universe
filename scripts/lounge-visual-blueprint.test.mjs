import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const room = readFileSync(new URL("../app/lounge/room.tsx", import.meta.url), "utf8");
const scene = readFileSync(new URL("../app/components/lounge-clubhouse-scene.tsx", import.meta.url), "utf8");
const world = readFileSync(new URL("../app/components/three-world-scene.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const catalogue = readFileSync(new URL("../app/games/catalog.ts", import.meta.url), "utf8");

test("room discovery mounts one dedicated clubhouse scene behind the existing UI", () => {
  assert.match(room, /import LoungeClubhouseScene from "\.\.\/components\/lounge-clubhouse-scene"/);
  assert.match(room, /<main className="online-lounge room-browser lounge-clubhouse-layout">\s*<LoungeClubhouseScene \/>/);
  assert.equal((room.match(/<LoungeClubhouseScene \/>/g) || []).length, 1);
});

test("clubhouse scene contains the named spatial anchors from the visual blueprint", () => {
  for (const marker of ["Physical game portals", "Central social seating", "Trophy wall", "Room Board", "Welcome arch", "Garden depth"]) {
    assert.ok(scene.includes(marker), "missing scene section: " + marker);
  }
  assert.match(scene, /data-scene="sunny-garden-clubhouse"/);
  assert.match(scene, /Welcome arch shifted to the outer-right edge/);
  assert.match(scene, /cylinder\(17\.2, 17\.8, 1\.15/);
});

test("scene keeps text and controls in React and applies a mobile render budget", () => {
  assert.match(scene, /UI and all text remain in React/);
  assert.match(scene, /mobile \? 1\.1 : 1\.25/);
  assert.match(scene, /shadowMap\.enabled = false/);
  assert.match(scene, /prefers-reduced-motion/);
});

test("scene pauses when the document is hidden and releases renderer resources", () => {
  assert.match(scene, /visibilitychange/);
  assert.match(scene, /cancelAnimationFrame\(raf\)/);
  assert.match(scene, /observer\.disconnect\(\)/);
  assert.match(scene, /renderer\.dispose\(\)/);
  assert.match(scene, /Object\.values\(materials\)\.forEach/);
});

test("clubhouse UI overlays remain readable and collapse to one column on narrow screens", () => {
  assert.match(css, /\.lounge-clubhouse-layout \.room-browser-main\s*\{[^}]*background:[^}]*#fffdf7/s);
  assert.match(css, /\.lounge-clubhouse-layout \.room-browser-hall\s*\{[^}]*backdrop-filter:blur\(12px\)/s);
  assert.match(css, /@media \(max-width: 980px\)\s*\{[\s\S]*?\.lounge-clubhouse-layout \.room-browser-content\s*\{[^}]*grid-template-columns:minmax\(0,1fr\)/s);
  assert.match(css, /@media \(max-width: 700px\)\s*\{[\s\S]*?\.lounge-clubhouse-layout > \.lounge-clubhouse-scene\s*\{[^}]*inset:52px 0 0/s);
});

test("active room scene shares the clubhouse facade and social landmarks", () => {
  for (const marker of ["const facade =", "const trophyFrame =", "const boardFrame =", "const kioskTop =", "sideSofa("]) {
    assert.ok(world.includes(marker), "missing active-room landmark: " + marker);
  }
  assert.match(world, /scene\.background = new THREE\.Color\("#8ccfe8"\)/);
  assert.match(world, /portalB = portal\(6\.5, -6\.2, blue, "#8ce7df"\)/);
  assert.match(room, /DEKATI PORTAL TURQUOISE/);
});

test("active room renderer follows the mobile budget and handles hidden tabs", () => {
  assert.match(world, /antialias: false/);
  assert.match(world, /mobile \? 1\.1 : 1\.25/);
  assert.match(world, /document\.addEventListener\("visibilitychange", onVisibilityChange\)/);
  assert.match(world, /document\.removeEventListener\("visibilitychange", onVisibilityChange\)/);
  assert.match(world, /renderer\.dispose\(\)/);
  assert.match(world, /observer\.disconnect\(\)/);
  assert.match(world, /initialWidth = Math\.max\(1, mount\.clientWidth \|\| window\.innerWidth\)/);
});

test("active room keeps avatar movement, portal entry, and participant sync intact", () => {
  assert.match(world, /heldKeys\.has\("arrowup"\)/);
  assert.match(world, /heldKeys\.has\("arrowleft"\)/);
  assert.match(world, /joystick\.current\.x/);
  assert.match(world, /joystick\.current\.z/);
  assert.match(world, /lounge-virtual-joystick/);
  assert.match(world, /setPointerCapture\(event\.pointerId\)/);
  assert.match(world, /onLostPointerCapture/);
  assert.match(css, /\.lounge-virtual-joystick\{[^}]*width:128px[^}]*touch-action:none/);
  assert.match(world, /CircleGeometry\(42, 64\)/);
  assert.match(world, /CylinderGeometry\(16\.2, 17, 1\.4, 64\)/);
  assert.match(world, /CylinderGeometry\(16, 16, 0\.65, 64\)/);
  assert.match(world, /PerspectiveCamera\(48, initialWidth/);
  assert.match(world, /windowPane\.position\.set\(x, 3\.85, -7\.91\)/);
  assert.match(world, /boardFrame\.position\.set\(5\.2, 3\.15, -7\.95\)/);
  assert.match(world, /portalEntry = \{ x: 6\.5, z: -6\.2 \}/);
  assert.match(world, /localAvatar\.position\.set\(0, 1\.22, 7\)/);
  assert.match(world, /clamp\(localAvatar\.position\.x, -14\.5, 14\.5\)/);
  assert.match(world, /clamp\(localAvatar\.position\.z, -14\.5, 14\.5\)/);
  assert.doesNotMatch(world, /archTop/);
  assert.match(world, /onEnter\?\.\(\)/);
  assert.match(world, /localAvatar\.position\.x = THREE\.MathUtils\.clamp/);
  assert.match(world, /current\.slice\(0, 14\)/);
  assert.match(world, /syncLoungeAvatars\(\)/);
});


test("game catalogue cards expose real game descriptions, play mode, and result policy", () => {
  assert.match(room, /lounge-world-description/);
  assert.match(room, /game\.description/);
  assert.match(room, /getGameModeLabel\(game\.playMode\)/);
  assert.match(room, /game\.resultPolicy === "record-on-finish"/);
  assert.match(room, /MAIN BERSAMA/);
  assert.match(catalogue, /export const universeGames/);
  for (const slug of ["dikejar-macan", "charlie-sirkus-3d", "grisan-circuit", "misi-pulau", "tarik-tambang-3d", "serpentine-3d", "tantangan-ingatan"]) {
    assert.ok(catalogue.includes('id: "' + slug + '"'), "missing catalogue game: " + slug);
    assert.ok(room.includes('data-game={game.id}'), "missing game-specific art binding");
    assert.ok(css.includes('data-game="' + slug + '"'), "missing art direction for " + slug);
  }
});

test("room cards reuse game catalogue details instead of showing only a title and code", () => {
  assert.match(room, /getGameDetails\(item\.gameSlug\)\?\.theme/);
  assert.match(room, /getGameDetails\(item\.gameSlug\)\?\.subtitle/);
  assert.match(room, /getGameDetails\(item\.gameSlug\)\?\.description/);
  assert.match(room, /room-game-ident/);
  assert.match(room, /room-game-description/);
});

test("catalogue artwork is lightweight CSS geometry without per-card image downloads", () => {
  const art = css.slice(css.indexOf("Batch #143 — game catalogue uses lightweight"));
  assert.ok(art.length > 1000);
  assert.match(art, /\.lounge-world-art::before/);
  assert.match(art, /\.lounge-world-art::after/);
  assert.match(art, /@media\(max-width:700px\)/);
  assert.doesNotMatch(art, /url\(/i);
  assert.match(art, /backdrop-filter:blur\(5px\)/);
  assert.ok(art.includes(".room-browser-main { backdrop-filter:blur(5px); }"));
});


const leaderboard = readFileSync(new URL("../app/lounge/leaderboard.tsx", import.meta.url), "utf8");

test("Hall of Fame uses one client and never leaves failed or stale requests loading", () => {
  assert.match(leaderboard, /useMemo\(\(\) => createClient\(\), \[\]\)/);
  assert.match(leaderboard, /const requestSequence = useRef\(0\)/);
  assert.match(leaderboard, /requestId !== requestSequence\.current/);
  assert.match(leaderboard, /catch \{/);
  assert.match(leaderboard, /finally \{/);
  assert.match(leaderboard, /requestId === requestSequence\.current\) setBusy\(false\)/);
  assert.match(leaderboard, /requestSequence\.current \+= 1/);
});

test("Hall of Fame tabs expose selected state and accessible loading/error feedback", () => {
  assert.match(leaderboard, /aria-pressed=\{mode === "overall"\}/);
  assert.match(leaderboard, /aria-pressed=\{scope === item\.id\}/);
  assert.match(leaderboard, /role="status">Memuat klasemen/);
  assert.match(leaderboard, /role="alert"/);
  assert.match(leaderboard, /aria-label="Hall of Fame Grisan Universe"/);
});

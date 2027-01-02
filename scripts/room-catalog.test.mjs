import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ROOM_GAME_OPTIONS, getRoomGame, isSelectableRoomGame } from "../lib/games/room-catalog.mjs";

test("only games that have a working room launch are selectable", () => {
  assert.equal(isSelectableRoomGame("grisan-circuit"), true);
  assert.equal(isSelectableRoomGame("misi-pulau"), true);
  assert.equal(isSelectableRoomGame("dikejar-macan"), true);
  assert.equal(isSelectableRoomGame("charlie-sirkus-3d"), true);
  assert.equal(isSelectableRoomGame("serpentine-3d"), true);
  assert.equal(isSelectableRoomGame("ular-pecahan-fraction-io"), true);
  assert.equal(isSelectableRoomGame("tantangan-ingatan"), true);
  assert.equal(isSelectableRoomGame("kotak-ilmu-racing-v1"), true);
  assert.equal(isSelectableRoomGame("kotak-ilmu-racing-v2"), true);
  assert.equal(isSelectableRoomGame("unknown-game"), false);
});

test("catalog exposes the implemented cooperative room game", () => {
  assert.equal(getRoomGame("grisan-circuit")?.title, "Grisan Circuit");
  assert.equal(getRoomGame("misi-pulau")?.title, "Misi Pulau");
  assert.equal(getRoomGame("dikejar-macan")?.title, "Dikejar Macan");
  assert.equal(getRoomGame("charlie-sirkus-3d")?.title, "Charlie Sirkus 3D");
  assert.equal(getRoomGame("serpentine-3d")?.title, "Serpentine 3D");
  assert.equal(getRoomGame("ular-pecahan-fraction-io")?.title, "Ular Pecahan — Fraction.io");
  assert.equal(getRoomGame("tantangan-ingatan")?.title, "Tantangan Ingatan 3D");
  assert.equal(getRoomGame("kotak-ilmu-racing-v1")?.title, "Kotak Ilmu Racing 3D — Versi 1");
  assert.equal(getRoomGame("kotak-ilmu-racing-v2")?.title, "Kotak Ilmu Racing 3D — Versi 2");
  assert.equal(getRoomGame("unknown-game"), null);
  assert.equal(ROOM_GAME_OPTIONS.filter((game) => game.enabled).length, 9);
});

test("Lounge room catalogue exactly matches enabled games with explicit room links in the Universe catalogue", () => {
  const universe = readFileSync(new URL("../app/games/catalog.ts", import.meta.url), "utf8");
  const roomLinkedGames = [...universe.matchAll(/\{\s*id: "([^"]+)",\s*href: "[^"]+",\s*roomHref: "[^"]+",[\s\S]*?enabled: true,\s*\}/g)].map(match => match[1]).sort();
  const roomOptions = ROOM_GAME_OPTIONS.filter(game => game.enabled).map(game => game.slug).sort();
  assert.deepEqual(roomOptions, roomLinkedGames, "room picker and game discovery must share the same explicit room-capable set");
});

test("catalog uses unique stable slugs", () => {
  const slugs = ROOM_GAME_OPTIONS.map((game) => game.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
});

test("Edge lobby allowlist stays synchronized with enabled room catalog entries", () => {
  const lobby = readFileSync(new URL("../supabase/functions/racing-lobby/index.ts", import.meta.url), "utf8");
  const match = lobby.match(/SELECTABLE_ROOM_GAME_SLUGS = new Set\(\[([^\]]+)\]\)/);
  assert.ok(match, "lobby allowlist must be declared");
  const slugs = [...match[1].matchAll(/"([a-z0-9-]+)"/g)].map((entry) => entry[1]).sort();
  const enabled = ROOM_GAME_OPTIONS.filter((game) => game.enabled).map((game) => game.slug).sort();
  assert.deepEqual(slugs, enabled);
});

test("lobby returns up to 15 waiting rooms from supported games only", () => {
  const lobby = readFileSync(new URL("../supabase/functions/racing-lobby/index.ts", import.meta.url), "utf8");
  assert.match(lobby, /\.in\("game_slug", \[\.\.\.SELECTABLE_ROOM_GAME_SLUGS\]\)[\s\S]*?\.limit\(15\)/);
  assert.doesNotMatch(lobby, /\.limit\(12\)/);
});

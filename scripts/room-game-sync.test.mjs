import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { validateRoomGameEvent, ROOM_GAME_EVENT_MAX_BYTES } from "../supabase/functions/_shared/room-game-protocol.mjs";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const roomId = "123e4567-e89b-42d3-a456-426614174000";
const matchId = "123e4567-e89b-42d3-a456-426614174001";
const playerId = "123e4567-e89b-42d3-a456-426614174002";
const eventId = "123e4567-e89b-42d3-a456-426614174003";
const valid = (overrides = {}) => ({
  roomId, matchId, gameSlug: "dikejar-macan", playerId, eventId,
  eventType: "player_action", seq: 1, data: { action: "jump" }, isHost: false,
  ...overrides,
});

test("room game protocol accepts a valid player action and host snapshot", () => {
  assert.equal(validateRoomGameEvent(valid()), null);
  assert.equal(validateRoomGameEvent(valid({ eventType: "state_snapshot", isHost: true })), null);
});

test("room game protocol rejects wrong identities, event types, and non-host snapshots", () => {
  for (const input of [
    valid({ roomId: "bad" }), valid({ matchId: "bad" }), valid({ playerId: "bad" }),
    valid({ eventId: "bad" }), valid({ eventType: "unknown" }), valid({ seq: 0 }),
    valid({ eventType: "state_snapshot", isHost: false }),
  ]) assert.notEqual(validateRoomGameEvent(input), null);
});

test("room game protocol bounds payload size and requires a plain object payload", () => {
  assert.equal(validateRoomGameEvent(valid({ data: { text: "x".repeat(ROOM_GAME_EVENT_MAX_BYTES + 1) } })), "payload_too_large");
  assert.equal(validateRoomGameEvent(valid({ data: [] })), "invalid_payload");
  assert.equal(validateRoomGameEvent(valid({ data: null })), "invalid_payload");
});

test("iframe sync bridge accepts parent context and emits bounded sequenced messages", async () => {
  const source = await read("../public/games/room-game-sync-bridge.js");
  const handlers = new Map();
  const sent = [];
  const parent = { postMessage: (value, origin) => sent.push({ value, origin }) };
  const window = {
    parent, location: { origin: "https://grisan.test" },
    crypto: { randomUUID: () => eventId },
    addEventListener: (name, callback) => handlers.set(name, callback),
    postMessage: () => {},
  };
  const context = { window, Set, Map, Object, JSON, String };
  vm.runInNewContext(source, context);
  const receive = handlers.get("message");
  receive({ source: {}, origin: "https://grisan.test", data: { type: "grisan-universe:room-context", roomId, matchId, slug: "dikejar-macan" } });
  assert.equal(window.GrisanUniverseRoom.getContext(), null);
  receive({ source: window.parent, origin: "https://evil.test", data: { type: "grisan-universe:room-context", roomId, matchId, slug: "dikejar-macan" } });
  assert.equal(window.GrisanUniverseRoom.getContext(), null);
  receive({ source: window.parent, origin: "https://grisan.test", data: { type: "grisan-universe:room-context", roomId, matchId, slug: "dikejar-macan" } });
  assert.deepEqual({ ...window.GrisanUniverseRoom.getContext() }, { roomId, matchId, slug: "dikejar-macan" });
  assert.equal(window.GrisanUniverseRoom.send("player_action", { action: "jump" }), true);
  assert.equal(sent.length, 2);
  assert.equal(sent[0].value.eventType, "player_ready");
  assert.equal(sent[1].value.seq, 2);
  assert.equal(sent[1].value.eventType, "player_action");
  assert.equal(sent[1].value.roomId, roomId);
  assert.equal(sent[1].origin, "https://grisan.test");
  assert.equal(window.GrisanUniverseRoom.send("unknown", { action: "jump" }), false);
  assert.equal(window.GrisanUniverseRoom.send("player_action", { text: "x".repeat(5000) }), false);
});

test("iframe sync bridge dispatches only events for the active room and match", async () => {
  const source = await read("../public/games/room-game-sync-bridge.js");
  const handlers = new Map();
  const parent = { postMessage() {} };
  const window = {
    parent, location: { origin: "https://grisan.test" }, crypto: { randomUUID: () => eventId },
    addEventListener: (name, callback) => handlers.set(name, callback), postMessage() {},
  };
  vm.runInNewContext(source, { window, Set, Map, Object, JSON, String });
  const received = [];
  window.GrisanUniverseRoom.on("player_action", (value) => received.push(value));
  const receive = handlers.get("message");
  receive({ source: parent, origin: "https://grisan.test", data: { type: "grisan-universe:room-context", roomId, matchId, slug: "dikejar-macan" } });
  receive({ source: parent, origin: "https://grisan.test", data: { type: "grisan-universe:room-event", roomId, matchId: "123e4567-e89b-42d3-a456-426614174099", gameSlug: "dikejar-macan", eventType: "player_action" } });
  assert.equal(received.length, 0);
  receive({ source: parent, origin: "https://grisan.test", data: { type: "grisan-universe:room-event", roomId, matchId, gameSlug: "dikejar-macan", eventType: "player_action", data: { action: "jump" } } });
  assert.equal(received.length, 1);
});

test("game wrapper relays room events only from its iframe and exact room match", async () => {
  const page = await read("../app/games/play/[slug]/page.tsx");
  assert.match(page, /params\.get\("roomId"\)/);
  assert.match(page, /params\.get\("matchId"\)/);
  assert.match(page, /event\.source !== iframeRef\.current\?\.contentWindow/);
  assert.match(page, /action: "broadcast_game_event"/);
  assert.match(page, /channel\.on\("broadcast", \{ event: "room_game_event" \}/);
  assert.match(page, /payload\.matchId !== roomContext\.matchId/);
  assert.match(page, /room-game-sync-bridge\.js/);
});

test("lobby relay requires room membership, active match, allowlisted game, bounded event, and server broadcast", async () => {
  const edge = await read("../supabase/functions/racing-lobby/index.ts");
  assert.match(edge, /action === "broadcast_game_event"/);
  assert.match(edge, /from\("racing_room_players"\)[\s\S]*?\.eq\("player_id", userId\)/);
  assert.match(edge, /room\.active_match_id !== matchId/);
  assert.match(edge, /isSelectableRoomGame\(room\.game_slug\)/);
  assert.match(edge, /validateRoomGameEvent\(event\)/);
  assert.match(edge, /channel\.httpSend\("room_game_event", payload\)/);
  assert.match(edge, /recent\.length >= 12/);
});

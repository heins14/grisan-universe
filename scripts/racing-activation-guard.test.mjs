import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const racingGame = readFileSync(new URL("../supabase/functions/racing-game/index.ts", import.meta.url), "utf8");
const racingLobby = readFileSync(new URL("../supabase/functions/racing-lobby/index.ts", import.meta.url), "utf8");
const roomPage = readFileSync(new URL("../app/lounge/room.tsx", import.meta.url), "utf8");
const roomCatalog = JSON.parse(readFileSync(new URL("../lib/games/room-catalog.json", import.meta.url), "utf8"));

function actionSection(source, action, nextAction) {
  const start = source.indexOf(`if(body.action==="${action}")`);
  assert.notEqual(start, -1, `missing action ${action}`);
  const end = nextAction ? source.indexOf(`if(body.action==="${nextAction}")`, start + 1) : source.length;
  return source.slice(start, end < 0 ? source.length : end);
}


function lobbyActionSection(source, action, nextAction) {
  const start = source.indexOf(`if (action === "${action}")`);
  assert.notEqual(start, -1, `missing lobby action ${action}`);
  const end = nextAction ? source.indexOf(`if (action === "${nextAction}")`, start + 1) : source.length;
  return source.slice(start, end < 0 ? source.length : end);
}

test("Circuit solo and room starts fail closed while inactive", () => {
  assert.match(racingGame, /async function requireActiveCircuit\(admin: any\)/);
  assert.match(racingGame, /eq\("slug","grisan-circuit"\)\.eq\("is_active",true\)/);
  assert.match(actionSection(racingGame, "start", "fail"), /requireActiveCircuit\(admin\)/);
  const startRoom = actionSection(racingGame, "start_room", "start");
  assert.match(startRoom, /if\(room\.status==="waiting"\)\{\s*const inactive=await requireActiveCircuit\(admin\);if\(inactive\)return inactive;\s*\}/);
  assert.doesNotMatch(startRoom.slice(0, startRoom.indexOf('if(room.status==="waiting"){')), /requireActiveCircuit\(admin\)/);
  assert.doesNotMatch(actionSection(racingGame, "activate_room", "start_room"), /requireActiveCircuit\(admin\)/);
});

test("an already-started Circuit countdown and attempt can continue after deactivation", () => {
  assert.doesNotMatch(actionSection(racingGame, "activate_room", "start_room"), /requireActiveCircuit\(admin\)/);
  assert.doesNotMatch(actionSection(racingGame, "answer", null), /requireActiveCircuit\(admin\)/);
  assert.match(actionSection(racingGame, "answer", null), /complete_racing_attempt/);
});

test("lobby create, join, and Misi Pulau start check the active game row", () => {
  assert.match(racingLobby, /async function requireActiveRoomGame\(admin: any, slug: string\)/);
  assert.match(racingLobby, /eq\("slug", slug\)\.eq\("is_active", true\)/);
  assert.match(lobbyActionSection(racingLobby, "create", "join"), /requireActiveRoomGame\(admin, gameSlug\)/);
  assert.match(lobbyActionSection(racingLobby, "join", "start_misi_pulau"), /requireActiveRoomGame\(admin, room\.game_slug\)/);
  assert.match(lobbyActionSection(racingLobby, "start_misi_pulau", "finish_misi_pulau"), /requireActiveRoomGame\(admin, "misi-pulau"\)/);
});

test("inactive room games are hidden from room lists without blocking leave", () => {
  assert.match(racingLobby, /visibleRooms = \(rooms \|\| \[\]\)\.filter\(\(room: RoomRow\) => isSelectableRoomGame\(room\.game_slug\)\)/);
  assert.doesNotMatch(lobbyActionSection(racingLobby, "leave", "ready"), /requireActiveRoomGame/);
});

test("Circuit remains selectable for rooms and its Solo/Room launch choices share one game card", () => {
  assert.equal(roomCatalog.find((game) => game.slug === "grisan-circuit")?.enabled, true);
  assert.equal(roomCatalog.find((game) => game.slug === "misi-pulau")?.enabled, true);
  assert.match(roomPage, /useState\(\(\) => ROOM_GAME_OPTIONS\.find\(\(game\) => game\.enabled\)\?\.slug \?\? ""\)/);
  assert.match(roomPage, /game\.id === "grisan-circuit" \? "BALAPAN SOLO" : "MAIN"/);
  assert.match(roomPage, /className="lounge-world-room-link" href=\{game\.roomHref\}>MAIN BERSAMA/);
  assert.doesNotMatch(roomPage, /className="room-solo-button"/);
});


test("room create and join reject active Solo attempts before the room can start", () => {
  const migration = readFileSync(new URL("../supabase/migrations/20261226233627_20261227010000_serialize_circuit_solo_and_room_lifecycle.sql", import.meta.url), "utf8");
  const lobbyCreate = lobbyActionSection(racingLobby, "create", "join");
  const lobbyJoin = lobbyActionSection(racingLobby, "join", "start_misi_pulau");
  assert.match(lobbyCreate, /active_solo_attempt/);
  assert.match(lobbyJoin, /active_solo_attempt/);

  const joinStart = migration.indexOf("create or replace function public.join_racing_room");
  const joinEnd = migration.indexOf("-- Match the room-first lock order", joinStart);
  const join = migration.slice(joinStart, joinEnd);
  assert.ok(join.indexOf("for update") < join.indexOf("pg_advisory_xact_lock"));
  assert.match(join, /attempt_type = 'practice'/);
  assert.match(join, /room_id is null and attempt_type = 'practice'/);
  assert.match(join, /return 'active_solo_attempt'/);

  const createStart = migration.indexOf("create or replace function public.create_racing_room");
  const createEnd = migration.indexOf("create or replace function public.create_racing_room", createStart + 1);
  const create = migration.slice(createStart, createEnd);
  assert.match(create, /pg_advisory_xact_lock/);
  assert.match(create, /active_solo_attempt/);
});

test("room join and leave use a consistent room-first lock order", () => {
  const migration = readFileSync(new URL("../supabase/migrations/20261226233627_20261227010000_serialize_circuit_solo_and_room_lifecycle.sql", import.meta.url), "utf8");
  const leaveStart = migration.indexOf("create or replace function public.leave_racing_room");
  const leaveEnd = migration.indexOf("revoke all on function public.join_racing_room", leaveStart);
  const leave = migration.slice(leaveStart, leaveEnd);
  assert.ok(leave.indexOf("for update") < leave.indexOf("pg_advisory_xact_lock"));
});

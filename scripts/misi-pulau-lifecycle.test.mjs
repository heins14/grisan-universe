import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { shouldQueueMissionResultSave } from "../lib/games/misi-pulau-result-save.mjs";

const migration = readFileSync(new URL("../supabase/migrations/20261227020830_misi_pulau_run_lifecycle_consistency.sql", import.meta.url), "utf8");
const universeGames = readFileSync(new URL("../supabase/functions/universe-games/index.ts", import.meta.url), "utf8");
const soloClient = readFileSync(new URL("../app/games/misi-pulau/solo-client.tsx", import.meta.url), "utf8");
const roomClient = readFileSync(new URL("../app/games/misi-pulau/client.tsx", import.meta.url), "utf8");
const lobby = readFileSync(new URL("../supabase/functions/racing-lobby/index.ts", import.meta.url), "utf8");

test("Misi Pulau result save remains available to an already-started run after deactivation", () => {
  const start = migration.indexOf("create or replace function public.record_misi_pulau_result");
  const end = migration.indexOf("create or replace function public.save_misi_pulau_checkpoint", start);
  const resultFunction = migration.slice(start, end);
  assert.match(resultFunction, /pg_advisory_xact_lock\(hashtextextended\(caller_id::text, 2\)\)/);
  assert.doesNotMatch(resultFunction, /game_not_available|universe_games/);
  assert.match(resultFunction, /delete from public\.misi_pulau_progress\s+where player_id=caller_id and match_id=p_run_id/);
});

test("completed Misi Pulau runs cannot recreate their checkpoint", () => {
  const start = migration.indexOf("create or replace function public.save_misi_pulau_checkpoint");
  const end = migration.indexOf("-- Remove stale checkpoints", start);
  const checkpointFunction = migration.slice(start, end);
  assert.match(checkpointFunction, /pg_advisory_xact_lock\(hashtextextended\(caller_id::text, 2\)\)/);
  assert.match(checkpointFunction, /where player_id=caller_id and run_id=match_value/);
  assert.match(checkpointFunction, /misi_pulau_run_already_completed/);
});

test("question pack blocks new runs after deactivation but permits a saved Solo or room session", () => {
  const start = universeGames.indexOf('if (action === "misi-pulau-question-pack")');
  const end = universeGames.indexOf('if (action === "start")', start);
  const action = universeGames.slice(start, end);
  assert.match(action, /universe_games/);
  assert.match(action, /misi_pulau_progress/);
  assert.match(action, /active_match_id/);
  assert.match(action, /racing_room_players/);
  assert.match(action, /mode: "unavailable"/);
  assert.match(soloClient, /data\?\.mode==="unavailable"/);
  assert.match(roomClient, /data\?\.mode==="unavailable"/);
});

test("room API returns durable finished players from result records", () => {
  assert.match(lobby, /from\("misi_pulau_records"\)/);
  assert.match(lobby, /eq\("run_id", room\.active_match_id\)/);
  assert.match(lobby, /finishedPlayerIds/);
});

test("Misi Pulau room closes only when all current members are finished", () => {
  assert.match(roomClient, /areAllCurrentPlayersFinished\(room\.players\.map\(p=>p\.playerId\),finishedIds\)/);
  assert.match(roomClient, /pruneFinishedPlayerIds/);
  assert.doesNotMatch(roomClient, /finishedIds\.length>=room\.players\.length/);
  assert.doesNotMatch(roomClient, /getFinishedRoomPlayerIds/);
});


test("Misi Pulau finish broadcasts require acknowledgement and retry after reconnect", () => {
  assert.match(roomClient, /broadcast:\{self:false,ack:true\}/);
  assert.match(roomClient, /const sendFinishSignal=useCallback\(async\(userId:string,force=false\)/);
  assert.match(roomClient, /if\(status==="ok"\)\{finishSent\.current=true/);
  assert.match(roomClient, /sendFinishSignal\(userId,true\)/);
  assert.match(roomClient, /void refreshRoomSnapshot\(\)/);
  assert.match(roomClient, /void sendFinishSignal\(current\.playerId,true\)/);
  assert.doesNotMatch(roomClient, /finishSent\.current=true;void channel\.send/);
});

test("Misi Pulau host room close resets its lock after thrown request failures", () => {
  const start = roomClient.indexOf("const finishRoom=useCallback");
  const end = roomClient.indexOf("const refreshRoomSnapshot", start);
  const finishRoom = roomClient.slice(start, end);
  assert.match(finishRoom, /try\{/);
  assert.match(finishRoom, /catch\(e\)/);
  assert.match(finishRoom, /finishRoomStarted\.current=false/);
  assert.match(finishRoom, /setFinishRoomError/);
});


test("a newer completed solo run waits for the in-flight result write, but saved or same-run results do not queue", () => {
  const completed = { matchId: "new-run", status: "won" };
  assert.equal(shouldQueueMissionResultSave(completed, "old-run", ""), true);
  assert.equal(shouldQueueMissionResultSave(completed, "new-run", ""), false);
  assert.equal(shouldQueueMissionResultSave(completed, "old-run", "new-run"), false);
  assert.equal(shouldQueueMissionResultSave({ ...completed, status: "playing" }, "old-run", ""), false);
  assert.equal(shouldQueueMissionResultSave(null, "old-run", ""), false);
});

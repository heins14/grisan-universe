import test from "node:test";
import assert from "node:assert/strict";
import { areAllCurrentPlayersFinished, pruneFinishedPlayerIds } from "../lib/games/misi-pulau-room-roster.mjs";

test("removed room members are pruned from finished state", () => {
  assert.deepEqual(
    pruneFinishedPlayerIds(["player-a", "player-b"], ["player-a", "player-c"]),
    ["player-a"],
  );
});

test("stale finished IDs cannot close a room for a player who has not finished", () => {
  const currentPlayers = ["player-a", "player-c"];
  const staleFinished = ["player-a", "player-b"];
  assert.equal(areAllCurrentPlayersFinished(currentPlayers, staleFinished), false);
});

test("room closes only when every current member is finished", () => {
  const currentPlayers = ["player-a", "player-c"];
  assert.equal(areAllCurrentPlayersFinished(currentPlayers, ["player-a", "player-c"]), true);
  assert.equal(areAllCurrentPlayersFinished(currentPlayers, ["player-a"]), false);
  assert.equal(areAllCurrentPlayersFinished([], ["player-a"]), false);
});

test("duplicate finished events do not create duplicate roster entries", () => {
  assert.deepEqual(
    pruneFinishedPlayerIds(["player-a", "player-a", "player-c"], ["player-a", "player-c"]),
    ["player-a", "player-c"],
  );
});

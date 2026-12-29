import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../kotak_ilmu_racing_3d.html", import.meta.url), "utf8");
const inlineScripts = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)]
  .filter((match) => !/\\bsrc\\s*=/.test(match[1]) && match[2].trim());
assert.equal(inlineScripts.length, 1, "standalone game must keep one inline runtime script");
const runtime = inlineScripts[0][2];

test("standalone racing runtime parses as valid JavaScript", () => {
  assert.doesNotThrow(() => new vm.Script(runtime));
});

test("bot Jam Waktu slows the selected bot, not the player", () => {
  assert.match(runtime, /const b = racers\\[1 \\+ Math\\.floor\\(Math\\.random\\(\\) \\* 4\\)\\];\\s*b\\.slowTimer = 2\\.0;/);
  assert.doesNotMatch(runtime, /player\\.slowTimer = 2\\.0/);
  assert.match(runtime, /b\\.name} terkena Jam Waktu! Kecepatannya turun sementara/);
});

test("bot slow effect is applied to bot speed and timer recovers without going negative", () => {
  assert.match(runtime, /if \\(!r\\.isPlayer\\) \\{\\s*if \\(r\\.slowTimer > 0\\) r\\.slowTimer = Math\\.max\\(0, r\\.slowTimer - dt\\);\\s*const s = r\\.slowTimer > 0 \\? r\\.baseSpeed \\* 0\\.45 : r\\.baseSpeed;/);
});

test("replay disposes previous racer geometry and materials before rebuilding", () => {
  assert.match(runtime, /function disposeObject3D\\(root\\)/);
  assert.match(runtime, /racers\\.forEach\\(r => \\{\\s*scene\\.remove\\(r\\.mesh\\);\\s*disposeObject3D\\(r\\.mesh\\);\\s*\\}\\);/);
  assert.match(runtime, /btn-play-again'\\)\\.addEventListener\\('click', initRace/);
  assert.match(runtime, /btn-restart-pause'\\)\\.addEventListener\\('click', initRace/);
});

test("character preview replacement disposes the previous 3D model", () => {
  assert.match(runtime, /prevScene\\.remove\\(prevKart\\);\\s*disposeObject3D\\(prevKart\\);\\s*prevKart = buildRacerMesh\\(c\\.id\\);/);
});

test("resource cleanup deduplicates shared geometry and material references", () => {
  assert.match(runtime, /const geometries = new Set\\(\\);\\s*const materials = new Set\\(\\);/);
  assert.match(runtime, /geometries\\.forEach\\(geometry => geometry\\.dispose\\(\\)\\);/);
  assert.match(runtime, /materials\\.forEach\\(material => material\\.dispose\\(\\)\\);/);
});

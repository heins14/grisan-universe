import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../app/racing/page.tsx", import.meta.url), "utf8");
const scene = readFileSync(new URL("../app/components/three-racing-scene.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("Circuit keeps a playable route when WebGL renderer creation fails", () => {
  assert.match(scene, /catch \{\s*setSupported\(false\);\s*return;/);
  assert.match(scene, /\{!supported && \(/);
  assert.match(scene, /MODE LINTASAN SEDERHANA/);
  assert.match(scene, /Balapan dan soal tetap bisa diselesaikan/);
  assert.match(css, /\.circuit-2d-fallback\s*\{/);
});

test("fallback quiz gates use the active server question round and preserve pause controls", () => {
  assert.match(scene, /questionRound\?: number/);
  assert.match(scene, /setFallbackRound\(Math\.max\(1, Math\.min\(5, questionRound\)\)\)/);
  assert.match(scene, /onClick=\{\(\) => onQuizGate\?\.\(fallbackRound\)\}/);
  assert.match(scene, /disabled=\{paused \|\| stopped\}/);
  assert.match(page, /questionRound=\{question\?\.round \?\? 1\}/);
});

test("fallback exposes the finish action only after the gameplay finish gate is reached", () => {
  assert.match(scene, /\{finishGate \? \([\s\S]*?onClick=\{\(\) => onFinish\?\.\(\)\}/);
  assert.match(scene, /LEWATI GERBANG FINISH/);
  assert.match(scene, /disabled=\{stopped\}/);
});

test("fallback displays the selected lane and current room participants without extra network writes", () => {
  assert.match(scene, /style=\{\{ left: `\$\{\(\(lane \+ 0\.5\) \/ 3\) \* 100\}%` \}\}/);
  assert.match(scene, /remotePlayers\.slice\(0, 5\)\.map/);
  assert.doesNotMatch(scene, /supabase|fetch\(/);
});

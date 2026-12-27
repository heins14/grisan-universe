import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../app/racing/page.tsx", import.meta.url), "utf8");

test("Circuit does not keep an unreachable game-over state or panel", () => {
  assert.doesNotMatch(page, /gameOver|setGameOver/);
  assert.doesNotMatch(page, /Pelindung habis karena rintangan/);
});

test("three shields are a non-terminal collision indicator and never block the five-question attempt", () => {
  const loseLife = page.match(/const loseLife = useCallback\(\(\) => \{([\s\S]*?)\}, \[audio\]\);/);
  assert.ok(loseLife, "collision handler must remain");
  assert.match(loseLife[1], /if \(livesRef\.current <= 0\) return/);
  assert.match(loseLife[1], /const next = Math\.max\(0, livesRef\.current - 1\)/);
  assert.match(loseLife[1], /setLives\(next\)/);
  assert.match(page, /action: "answer", attemptId, choice: value, round: question\.round/);
  assert.match(page, /finished && !quizOpen && !finishRun \? <div className="race-finish-panel"/);
});

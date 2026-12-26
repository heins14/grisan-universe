import assert from "node:assert/strict";
import test from "node:test";
import { buildAttemptRecovery } from "../supabase/functions/racing-game/attempt-recovery.mjs";
import { readFileSync } from "node:fs";

const activeAttempt = (overrides = {}) => ({
  status: "active",
  current_round: 3,
  correct_count: 2,
  boost: 48,
  attempt_type: "race",
  question: {
    prompt: "7 × 8 = ?",
    answer: 56,
    choices: [56, 54, 58, 49],
    hint: "Kunci dan pembahasan tidak boleh dikirim kembali.",
    remainingQuestions: [{ prompt: "rahasia", answer: 1 }],
  },
  ...overrides,
});

test("active recovery returns only the current public question and progress", () => {
  const result = buildAttemptRecovery(activeAttempt());
  assert.deepEqual(result, {
    status: "active",
    currentRound: 3,
    correctCount: 2,
    boost: 48,
    finished: false,
    points: null,
    question: { prompt: "7 × 8 = ?", choices: [56, 54, 58, 49], round: 3, total: 5 },
  });
  assert.equal(JSON.stringify(result).includes('"answer"'), false);
  assert.equal(JSON.stringify(result).includes('"hint"'), false);
  assert.equal(JSON.stringify(result).includes("remainingQuestions"), false);
});

test("completed recovery restores the exact account points without re-awarding them", () => {
  const result = buildAttemptRecovery(activeAttempt({
    status: "completed", current_round: 5, correct_count: 4, boost: 87,
  }));
  assert.equal(result.finished, true);
  assert.equal(result.points, 48);
  assert.equal(result.question, null);
});

test("qualification completion does not award regular Circuit points", () => {
  const result = buildAttemptRecovery(activeAttempt({
    status: "completed", current_round: 5, attempt_type: "qualification",
  }));
  assert.equal(result.points, 0);
});

test("failed and malformed attempts do not expose a resumable question", () => {
  assert.equal(buildAttemptRecovery(activeAttempt({ status: "failed" })).question, null);
  assert.equal(buildAttemptRecovery(activeAttempt({ current_round: 6 })), null);
  assert.equal(buildAttemptRecovery(activeAttempt({ boost: 101 })), null);
  assert.equal(buildAttemptRecovery(activeAttempt({ question: { prompt: "bad", choices: [1, 2] } })), null);
  assert.equal(buildAttemptRecovery(null), null);
});

test("the authenticated resume action is owner-scoped and does not block in-flight Circuit attempts", () => {
  const handler = readFileSync(new URL("../supabase/functions/racing-game/index.ts", import.meta.url), "utf8");
  const resumeStart = handler.indexOf('if(body.action==="resume")');
  const answerStart = handler.indexOf('if(body.action==="answer")', resumeStart);
  assert.notEqual(resumeStart, -1);
  assert.ok(answerStart > resumeStart);
  const resumeAction = handler.slice(resumeStart, answerStart);
  assert.match(resumeAction, /eq\("id",attemptId\)\.eq\("player_id",userData\.user\.id\)/);
  assert.match(resumeAction, /buildAttemptRecovery\(attempt\)/);
  assert.doesNotMatch(resumeAction, /requireActiveCircuit/);
});

test("the racing page reconciles uncertain answer responses before showing a retry", () => {
  const page = readFileSync(new URL("../app/racing/page.tsx", import.meta.url), "utf8");
  assert.match(page, /action: "resume", attemptId/);
  assert.match(page, /recovered\.status === "active" && recovered\.currentRound > question\.round/);
  assert.match(page, /recovered\.status === "completed"/);
  assert.match(page, /Jawaban sebelumnya sudah tersimpan/);
});


test("Solo start recovers an existing active practice attempt before checking game availability", () => {
  const handler = readFileSync(new URL("../supabase/functions/racing-game/index.ts", import.meta.url), "utf8");
  const startStart = handler.indexOf('if(body.action==="start")');
  const failStart = handler.indexOf('if(body.action==="fail")', startStart);
  const startAction = handler.slice(startStart, failStart);
  const activeLookup = startAction.indexOf('.select("id,player_id,room_id,attempt_type,current_round,correct_count,boost,question,status")');
  const recovery = startAction.indexOf("buildAttemptRecovery(activeAttempt)");
  const activeGate = startAction.indexOf("requireActiveCircuit(admin)");
  assert.ok(activeLookup >= 0);
  assert.ok(recovery > activeLookup);
  assert.ok(activeGate > recovery);
  assert.match(startAction, /activeAttempt\.room_id\|\|activeAttempt\.attempt_type!=="practice"/);
  assert.match(startAction, /start_racing_practice_attempt/);
  assert.doesNotMatch(startAction, /\.insert\(attemptRow\)/);
});

test("a retried Solo start is serialized and returns the existing active attempt", () => {
  const migration = readFileSync(new URL("../supabase/migrations/20261226233627_20261227010000_serialize_circuit_solo_and_room_lifecycle.sql", import.meta.url), "utf8");
  const rpcStart = migration.indexOf("create or replace function public.start_racing_practice_attempt");
  const rpcEnd = migration.indexOf("revoke all on function public.start_racing_practice_attempt", rpcStart);
  const rpc = migration.slice(rpcStart, rpcEnd);
  assert.match(rpc, /pg_advisory_xact_lock\(hashtextextended\(p_player_id::text, 0\)\)/);
  assert.match(rpc, /where player_id = p_player_id and status = 'active'/);
  assert.match(rpc, /return jsonb_build_object\('created', false, 'attempt', to_jsonb\(existing_attempt\)\)/);
  assert.match(rpc, /insert into public\.racing_attempts/);
  assert.match(rpc, /return jsonb_build_object\('created', true, 'attempt', to_jsonb\(created_attempt\)\)/);
});

test("the UI restores the saved question checkpoint and discloses the visual track reset", () => {
  const page = readFileSync(new URL("../app/racing/page.tsx", import.meta.url), "utf8");
  assert.match(page, /setRecoveredSession\(data\.resumed === true\)/);
  assert.ok(page.includes("setRaceProgress(Math.max(0, (Number(data.question.round || 1) - 1) * 20))"));
  assert.match(page, /Tampilan lintasan dimulai ulang, tetapi progres soal dan BOOST tetap dilanjutkan/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { normalizeAssignedQuestion, selectAssignedQuestionPack } from "../supabase/functions/game-question-pack/question-pack.mjs";

const uuid = (n) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const row = (n, optionCount = 4, extra = {}) => ({
  payload: {
    id: uuid(n),
    question_type: "multiple_choice",
    question_text: "Pertanyaan " + n,
    options: Array.from({ length: optionCount }, (_, i) => ({ key: "ABCD"[i], text: "Pilihan " + (i + 1) })),
    correct_option: "B",
    explanation: "Pembahasan " + n,
    ...extra,
  },
});

test("normalizer accepts only valid four-option TKA multiple-choice questions", () => {
  const valid = normalizeAssignedQuestion(row(1).payload);
  assert.equal(valid.sourceQuestionId, uuid(1));
  assert.equal(valid.options.length, 4);
  assert.equal(valid.answerIndex, 1);
  assert.equal(normalizeAssignedQuestion(row(2, 3).payload), null);
  assert.equal(normalizeAssignedQuestion(row(3, 4, { question_type: "essay" }).payload), null);
  assert.equal(normalizeAssignedQuestion(row(4, 4, { correct_option: "Z" }).payload), null);
  assert.equal(normalizeAssignedQuestion(row(5, 4, { id: "bad-id" }).payload), null);
  assert.equal(normalizeAssignedQuestion(row(6, 4, { options: [{ key: "A", text: "A" }, { key: "A", text: "duplikat" }, { key: "C", text: "C" }, { key: "D", text: "D" }] }).payload), null);
  assert.equal(normalizeAssignedQuestion(row(7, 4, { question_text: "<p>Soal &amp; pilihan</p>" }).payload).question, "Soal & pilihan");
  assert.equal(normalizeAssignedQuestion(row(8, 4, { question_text: "<img src=hidden>" }).payload), null);
  assert.equal(normalizeAssignedQuestion(row(9, 4, { options: [{ key: "A", text: "A", image_url: "https://example.invalid/a.png" }, { key: "B", text: "B" }, { key: "C", text: "C" }, { key: "D", text: "D" }] }).payload), null);
  assert.equal(normalizeAssignedQuestion(row(7, 4, { question_text: "<img src=hidden>" }).payload), null);
  assert.equal(normalizeAssignedQuestion(row(8, 4, { options: [{ key: "A", text: "<p>A</p>" }, { key: "B", text: "B" }, { key: "C", text: "C" }, { key: "D", text: "D" }] }).payload).options[0], "A");
});

test("question-pack selection is deterministic, capped at twenty, and excludes incompatible rows", () => {
  const rows = Array.from({ length: 30 }, (_, i) => row(i + 1));
  rows.push(row(40, 3));
  const a = selectAssignedQuestionPack(rows, uuid(90));
  const b = selectAssignedQuestionPack(rows, uuid(90));
  assert.equal(a.length, 20);
  assert.deepEqual(a, b);
  assert.equal(new Set(a.map(item => item.sourceQuestionId)).size, 20);
  assert.deepEqual(selectAssignedQuestionPack(rows, "bad-run-id"), []);
});

test("Edge Function reads the assignment and package with no per-question writes", async () => {
  const source = await readFile(new URL("../supabase/functions/game-question-pack/index.ts", import.meta.url), "utf8");
  assert.match(source, /action !== "question-pack"/);
  assert.match(source, /supportedGameSlugs\.has\(slug\)/);
  assert.match(source, /"monopoli-edukasi-3d"/);
  assert.ok(source.includes('"kotak-ilmu-racing-v1"'));
  assert.ok(source.includes('"kotak-ilmu-racing-v2"'));
  assert.match(source, /\.from\("universe_game_question_assignments"\)/);
  assert.match(source, /\.from\("universe_question_packages"\)/);
  assert.match(source, /\.from\("universe_questions"\)/);
  assert.match(source, /selectAssignedQuestionPack/);
  assert.match(source, /mode: "builtin"/);
  assert.ok(!source.includes(".insert(") && !source.includes(".update(") && !source.includes(".upsert("));
});

test("dedicated Tarik Tambang launch page loads one question snapshot and sends it to the iframe", async () => {
  const launchPage = await readFile(new URL("../app/games/tarik-tambang-v2/page.tsx", import.meta.url), "utf8");
  assert.equal((launchPage.match(/functions\.invoke\("game-question-pack"/g) ?? []).length, 1);
  assert.match(launchPage, /action: "question-pack"/);
  assert.match(launchPage, /grisan-universe:game-question-pack/);
  assert.match(launchPage, /postMessage/);
  assert.match(launchPage, /tarik-tambang-3d-v2/);
  assert.doesNotMatch(launchPage, /universe-games|sessionId|complete/);
});

test("dedicated Monopoli launch page loads one question snapshot and sends it to the iframe", async () => {
  const launchPage = await readFile(new URL("../app/games/monopoli-edukasi-3d/page.tsx", import.meta.url), "utf8");
  assert.equal((launchPage.match(/functions\.invoke\("game-question-pack"/g) ?? []).length, 1);
  assert.match(launchPage, /action: "question-pack"/);
  assert.match(launchPage, /grisan-universe:game-question-pack/);
  assert.match(launchPage, /postMessage/);
  assert.match(launchPage, /monopoli-edukasi-3d/);
  assert.doesNotMatch(launchPage, /universe-games|sessionId|complete/);
});

test("admin assignment explains the four-option requirement and catalogue launches through the wrapper", async () => {
  const admin = await readFile(new URL("../app/admin/questions/question-bank.tsx", import.meta.url), "utf8");
  const catalog = await readFile(new URL("../app/games/catalog.ts", import.meta.url), "utf8");
  assert.match(admin, /tarik-tambang-3d-v2.*Didukung saat ini: pilihan ganda dengan tepat 4 opsi teks tanpa gambar/s);
  assert.match(admin, /monopoli-edukasi-3d.*Didukung saat ini: pilihan ganda dengan tepat 4 opsi teks tanpa gambar/s);
  assert.match(catalog, /id: "tarik-tambang-3d-v2"[\s\S]*?href: "\/games\/play\/tarik-tambang-3d-v2\?launch=/);
  assert.match(catalog, /id: "monopoli-edukasi-3d"[\s\S]*?href: "\/games\/play\/monopoli-edukasi-3d\?launch=/);
});

test("Kotak Racing V1 and V2 are supported by the same read-only game question-pack endpoint", async () => {
  const source = await readFile(new URL("../supabase/functions/game-question-pack/index.ts", import.meta.url), "utf8");
  assert.ok(source.includes('"kotak-ilmu-racing-v1"'));
  assert.ok(source.includes('"kotak-ilmu-racing-v2"'));
  assert.ok(!source.includes(".insert(") && !source.includes(".update(") && !source.includes(".upsert("));
  const admin = await readFile(new URL("../app/admin/questions/question-bank.tsx", import.meta.url), "utf8");
  assert.ok(admin.includes('game.id==="kotak-ilmu-racing-v1"||game.id==="kotak-ilmu-racing-v2"'));
  const catalog = await readFile(new URL("../app/games/catalog.ts", import.meta.url), "utf8");
  assert.ok(catalog.includes('href: "/games/play/kotak-ilmu-racing-v1?launch='));
  assert.ok(catalog.includes('href: "/games/play/kotak-ilmu-racing-v2?launch='));
});

test("Ular Pecahan is supported by the read-only question-pack endpoint and admin assignment UI", async () => {
  const source = await readFile(new URL("../supabase/functions/game-question-pack/index.ts", import.meta.url), "utf8");
  assert.ok(source.includes('"ular-pecahan-fraction-io"'));
  assert.ok(!source.includes(".insert(") && !source.includes(".update(") && !source.includes(".upsert("));
  const admin = await readFile(new URL("../app/admin/questions/question-bank.tsx", import.meta.url), "utf8");
  assert.ok(admin.includes('game.id==="ular-pecahan-fraction-io"'));
  const catalog = await readFile(new URL("../app/games/catalog.ts", import.meta.url), "utf8");
  assert.ok(catalog.includes('href: "/games/play/ular-pecahan-fraction-io?launch='));
});

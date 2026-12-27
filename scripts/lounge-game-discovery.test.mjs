import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../app/lounge/room.tsx", import.meta.url), "utf8");

test("Lounge presents the game catalogue before room creation tools", () => {
  const gameSection = source.indexOf('<section className="lounge-world-dropdown"');
  const roomTools = source.indexOf('<div className="room-browser-actions">');
  assert.notEqual(gameSection, -1);
  assert.notEqual(roomTools, -1);
  assert.ok(gameSection < roomTools, "game discovery must appear before room actions");
  assert.match(source, /<h1>Pilih Permainan<\/h1>/);
});

test("game discovery is visible without opening a collapsed details panel", () => {
  const start = source.indexOf('<section className="lounge-world-dropdown"');
  const end = source.indexOf('<div className="room-list-heading">', start);
  const section = source.slice(start, end);
  assert.match(section, /className="lounge-world-grid"/);
  assert.doesNotMatch(section, /<details|<\/details>/);
});

test("Grisan Circuit Solo and room are presented as two launch choices on its game card", () => {
  assert.match(source, /game\.id === "grisan-circuit" \? "BALAPAN SOLO" : "MAIN"/);
  assert.match(source, /className="lounge-world-room-link" href=\{game\.roomHref\}>MAIN BERSAMA/);
  assert.doesNotMatch(source, /className="room-solo-button"/);
});

test("room toolbar is clearly labeled as optional multiplayer entry", () => {
  assert.match(source, /BERMAIN BERSAMA TEMAN/);
  assert.match(source, /GAME UNTUK ROOM/);
  assert.match(source, /BUAT ROOM/);
  assert.match(source, /placeholder="KODE ROOM"/);
});

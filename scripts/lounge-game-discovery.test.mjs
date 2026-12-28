import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../app/lounge/room.tsx", import.meta.url), "utf8");
const main = source.slice(source.indexOf('if (!room) return <main className="online-lounge room-browser'), source.indexOf('const myRoomPlayer ='));

test("Lounge puts room discovery and creation before the game catalogue", () => {
  const roomTools = main.indexOf('<div className="room-browser-actions">');
  const roomList = main.indexOf('<div className="room-list-heading"><strong>ROOM TERSEDIA</strong>');
  const gameSection = main.indexOf('<details className="lounge-world-dropdown"');
  assert.notEqual(roomTools, -1);
  assert.notEqual(roomList, -1);
  assert.notEqual(gameSection, -1);
  assert.ok(roomTools < roomList, "room actions must precede the room list");
  assert.ok(roomList < gameSection, "room list must precede game discovery");
  assert.match(main, /<h1>Room Lounge<\/h1>/);
});

test("game catalogue is a native collapsed disclosure and shows the current room count", () => {
  const start = main.indexOf('<details className="lounge-world-dropdown"');
  const end = main.indexOf('</details>', start);
  const section = main.slice(start, end);
  assert.match(section, /<summary className="lounge-world-summary">/);
  assert.match(section, /\{rooms\.length\} ROOM TERSEDIA/);
  assert.match(section, /className="lounge-world-grid"/);
  assert.doesNotMatch(section, /open=/);
});

test("Grisan Circuit Solo and room are presented as two launch choices on its game card", () => {
  assert.match(main, /game\.id === "grisan-circuit" \? "BALAPAN SOLO" : "MAIN"/);
  assert.match(main, /className="lounge-world-room-link" href=\{game\.roomHref\}>MAIN BERSAMA/);
  assert.doesNotMatch(main, /className="room-solo-button"/);
});

test("room toolbar keeps the existing game selection, create, refresh and join-by-code actions", () => {
  assert.match(main, /BERMAIN BERSAMA TEMAN/);
  assert.match(main, /GAME UNTUK ROOM/);
  assert.match(main, /BUAT ROOM/);
  assert.match(main, /SEGARKAN/);
  assert.match(main, /placeholder="KODE ROOM"/);
  assert.match(main, /void joinRoom\(item\.roomCode\)/);
});

test("room count remains visible in the room list heading and the game disclosure summary", () => {
  assert.match(main, /<strong>ROOM TERSEDIA<\/strong><span>\{rooms\.length\} ROOM<\/span>/);
  assert.match(main, /<summary className="lounge-world-summary">[\s\S]*?\{rooms\.length\} ROOM TERSEDIA/);
});

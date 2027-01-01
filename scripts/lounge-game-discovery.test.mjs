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
  assert.match(main, /<h1>Room Lounge<\\/h1>/);
});

test("Lounge game discovery renders every enabled catalogue entry without pagination", () => {
  assert.match(main, /\\{loungeGames\\.map\\(\\(game\\) =>/);
  assert.doesNotMatch(main, /visibleGames|gamePageCount|setGamePage|lounge-game-pagination/);
  assert.match(main, /\\{loungeGames\\.length\\} GAME/);
});

test("game catalogue remains a native collapsed disclosure", () => {
  const start = main.indexOf('<details className="lounge-world-dropdown"');
  const end = main.indexOf('</details>', start);
  const section = main.slice(start, end);
  assert.match(section, /<summary className="lounge-world-summary">/);
  assert.match(section, /className="lounge-world-grid"/);
  assert.doesNotMatch(section, /open=/);
});

test("room-capable games retain an explicit MAIN BERSAMA action", () => {
  assert.match(main, /game\\.roomHref \\? <Link className="lounge-world-room-link" href=\\{game\\.roomHref\\}>MAIN BERSAMA/);
});

test("room toolbar keeps game selection, create, refresh and join-by-code actions", () => {
  assert.match(main, /BERMAIN BERSAMA TEMAN/);
  assert.match(main, /GAME UNTUK ROOM/);
  assert.match(main, /BUAT ROOM/);
  assert.match(main, /SEGARKAN/);
  assert.match(main, /placeholder="KODE ROOM"/);
  assert.match(main, /void joinRoom\\(item\\.roomCode\\)/);
});

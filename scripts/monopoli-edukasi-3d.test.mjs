import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
test("Monopoli source is imported unchanged and served from the public games route", async () => {
 const [source, imported] = await Promise.all([read("../UploadGame/monopoli_edukasi_3d_petualangan_ilmu_kelas_6.html"),read("../public/games/monopoli-edukasi-3d.html")]);
 assert.equal(imported,source); assert.match(imported,/MONOPOLI EDUKASI 3D/); assert.match(imported,/THREE\.WebGLRenderer/); assert.match(imported,/BOARD_TILES/);
});
test("the import preserves original modes, built-in banks, quiz, end-game, and local save/load", async () => {
 const html=await read("../public/games/monopoli-edukasi-3d.html");
 for(const marker of ['option value="ai"','option value="pvp2"','option value="pvp3"','option value="pecahan"','option value="bulat"','option value="bangun"',"function getRandomQuestion()","function endGame()","function saveGame()","function initGame(loaded = null)","monopoli_edukasi_3d_save"]) assert.ok(html.includes(marker),"missing original game flow: "+marker);
});
test("Monopoli is discoverable but not advertised as online multiplayer or server-scored yet", async () => {
 const catalog=await read("../app/games/catalog.ts");
 assert.match(catalog,/id:"monopoli-edukasi-3d"[\s\S]*?href:"\/games\/monopoli-edukasi-3d\.html"/);
 assert.match(catalog,/id:"monopoli-edukasi-3d"[\s\S]*?playMode:"turn-based"/);
 assert.match(catalog,/id:"monopoli-edukasi-3d"[\s\S]*?launchMode:"standalone"/);
 assert.match(catalog,/id:"monopoli-edukasi-3d"[\s\S]*?resultPolicy:"local-only"/);
 const page=await read("../app/games/page.tsx"); assert.match(page,/universeGames\.filter\(\(game\) => game\.enabled\)/);
});
test("full game regression command includes the Monopoli import checks", async () => {
 const pkg=JSON.parse(await read("../package.json")); assert.match(pkg.scripts["test:games"],/scripts\/monopoli-edukasi-3d\.test\.mjs/);
});

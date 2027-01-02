import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("Hub Game and Jelajah Universe consume the same static game catalogue", async () => {
  const hub = await read("../app/games/page.tsx");
  const lounge = await read("../app/lounge/room.tsx");
  assert.match(hub, /import \{ universeGames \} from "\.\/catalog"/);
  assert.match(lounge, /import \{ universeGames \} from "\.\.\/games\/catalog"/);
  assert.doesNotMatch(hub, /functions\.invoke|universe-games/);
  assert.match(lounge, /const loungeGames = universeGames\.filter\(\(game\) => game\.enabled\)/);
});

test("all existing standalone and mixed-mode games are discoverable in the shared catalogue", async () => {
  const catalog = await read("../app/games/catalog.ts");
  for (const slug of ["dikejar-macan", "charlie-sirkus-3d", "grisan-circuit", "misi-pulau", "tarik-tambang-3d", "serpentine-3d", "ular-pecahan-fraction-io", "tantangan-ingatan", "aethelgard-edu-rpg"]) {
    assert.ok(catalog.includes(`id: "${slug}"`), `missing ${slug}`);
  }
  assert.match(catalog, /id: "grisan-circuit"[\s\S]*?href: "\/racing"[\s\S]*?roomHref: "\/lounge\?game=grisan-circuit"/);
  assert.match(catalog, /id: "misi-pulau"[\s\S]*?href: "\/games\/misi-pulau\?solo=1"[\s\S]*?roomHref: "\/lounge\?game=misi-pulau"/);
});

test("native-result standalone games use the Hub session wrapper and remain solo/local where originally designed", async () => {
  const catalog = await read("../app/games/catalog.ts");
  const player = await read("../app/games/play/[slug]/page.tsx");
  const slugs = [
    "aethelgard-edu-rpg",
    "tarik-tambang-3d",
    "kotak-ilmu-racing-v1",
    "kotak-ilmu-racing-v2",
    "tarik-tambang-3d-v2",
    "monopoli-edukasi-3d",
    "ular-pecahan-fraction-io",
    "serpentine-3d",
    "tantangan-ingatan",
  ];
  for (const slug of slugs) {
    assert.match(catalog, new RegExp('id: "' + slug + '"[\\s\\S]*?href: "/games/play/' + slug + '\\?launch='));
    assert.match(catalog, new RegExp('id: "' + slug + '"[\\s\\S]*?resultPolicy: "record-on-finish"'));
    assert.match(player, new RegExp('"' + slug + '": "/games/'));
  }
  assert.match(player, /const isAdapterGame = isNative3DGame/);
  assert.match(player, /native-game-result-adapter\.js\?slug=/);
  assert.match(player, /body: \{ action: "start", slug \}/);
});

test("overall Hall of Fame aggregates result events from every existing game lifecycle", async () => {
  const leaderboard = await read("../supabase/functions/leaderboard/index.ts");
  const racing = await read("../supabase/migrations/20261224015819_add_universe_seasons_and_season_scoped_points.sql");
  const mission = await read("../supabase/migrations/20261227020830_misi_pulau_run_lifecycle_consistency.sql");
  const native = await read("../supabase/functions/universe-games/index.ts");
  assert.match(leaderboard, /mode=body\.mode==="racing"\?"racing":body\.mode==="mission"\?"mission":"overall"/);
  assert.match(leaderboard, /admin\.from\("player_point_events"\)/);
  assert.match(racing, /complete_racing_attempt[\s\S]*?insert into public\.player_point_events/i);
  assert.match(mission, /record_misi_pulau_result[\s\S]*?insert into public\.player_point_events/i);
  assert.match(native, /complete_universe_game_session|complete_universe_game/i);
});

test("every shared catalogue room shortcut exists in the room game picker", async () => {
  const catalog = await read("../app/games/catalog.ts");
  const rooms = JSON.parse(await read("../lib/games/room-catalog.json"));
  const roomSlugs = new Set(rooms.filter((game) => game.enabled).map((game) => game.slug));
  const shortcuts = [...catalog.matchAll(/roomHref: "\/lounge\?game=([a-z0-9-]+)"/g)].map((match) => match[1]);
  assert.ok(shortcuts.length >= 4);
  for (const slug of shortcuts) assert.ok(roomSlugs.has(slug), `room shortcut has no enabled room game: ${slug}`);
});

test("record-on-finish HTML games launch through the session wrapper, not raw HTML", async () => {
  const catalog = await read("../app/games/catalog.ts");
  assert.match(catalog, /id: "dikejar-macan"[\s\S]*?href: "\/games\/play\/dikejar-macan\?launch=/);
  assert.match(catalog, /id: "charlie-sirkus-3d"[\s\S]*?href: "\/games\/play\/charlie-sirkus-3d\?launch=/);
});

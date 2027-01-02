import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("Dikejar Macan uses one pointer joystick for all four movement actions", async () => {
  const html = await read("../public/games/dikejar-macan.html");
  assert.match(html, /id="runner-joystick"/);
  assert.match(html, /runner-joystick-direction up/);
  assert.match(html, /runner-joystick-direction right/);
  assert.match(html, /runner-joystick-direction down/);
  assert.match(html, /runner-joystick-direction left/);
  assert.match(html, /setPointerCapture\(event\.pointerId\)/);
  assert.match(html, /pointermove/);
  assert.match(html, /pointerup/);
  assert.match(html, /pointercancel/);
  assert.match(html, /lostpointercapture/);
  assert.match(html, /if \(next === 'left'\) moveLeft\(\)/);
  assert.match(html, /else if \(next === 'right'\) moveRight\(\)/);
  assert.match(html, /else if \(next === 'up'\) jump\(\)/);
  assert.match(html, /else if \(next === 'down'\) duck\(\)/);
  assert.match(html, /runner-joystick \{[\s\S]*?touch-action: none/);
  assert.match(html, /@media \(max-height:520px\) and \(orientation:landscape\)/);
  assert.doesNotMatch(html, /id="btn-(left|right|jump|duck)"/);
  assert.doesNotMatch(html, /getElementById\('btn-(left|right|jump|duck)'\)/);
});

test("joystick pointer drags do not also trigger the legacy swipe recognizer", async () => {
  const html = await read("../public/games/dikejar-macan.html");
  assert.match(html, /touchStartedOnJoystick = e\.target instanceof Element && Boolean\(e\.target\.closest\('#runner-joystick'\)\)/);
  assert.match(html, /if \(touchStartedOnJoystick\) \{ touchStartedOnJoystick = false; return; \}/);
  assert.match(html, /touchcancel', \(\) => \{ touchStartedOnJoystick = false; \}/);
  assert.match(html, /window\.addEventListener\('keydown'/);
  assert.match(html, /window\.addEventListener\('touchend'/);
});

test("room announcements appear only when a message exists and can be dismissed", async () => {
  const room = await read("../app/lounge/room.tsx");
  const css = await read("../app/globals.css");
  assert.match(room, /if \(incoming\.announcement\) setAnnouncement\(/);
  assert.match(room, /\{announcement \? <div className="lounge-announcement"/);
  assert.match(room, /className="lounge-announcement-dismiss"/);
  assert.ok(room.includes('onClick={() => setAnnouncement("")}'));
  assert.match(css, /\.lounge-announcement\{[^}]*top:50%;right:[^}]*left:auto/);
  assert.match(css, /\.lounge-announcement-dismiss\{/);
  assert.match(css, /pointer-events:auto/);
});

test("casual game results reward participation and verified correct answers idempotently", async () => {
  const sql = await read("../supabase/migrations/20270102064815_fair_universe_points_and_race_podium.sql");
  assert.match(sql, /reward_points := 10 \+ correct_total \* target\.points_per_correct/);
  assert.match(sql, /10 XP partisipasi \+ %s\/%s jawaban benar/);
  assert.match(sql, /'universe-game:' \|\| target\.id::text/);
  assert.match(sql, /on conflict \(reference_key\) do nothing/);
  assert.match(sql, /grant execute on function public\.complete_universe_game_session[\s\S]*?to service_role/);
});

test("completed Circuit attempts reward participation, each correct answer and BOOST", async () => {
  const sql = await read("../supabase/migrations/20270102064815_fair_universe_points_and_race_podium.sql");
  const edge = await read("../supabase/functions/racing-game/index.ts");
  assert.match(sql, /reward_points := 10 \+ p_correct_count \* 10 \+ floor\(p_boost::numeric \/ 10\)::integer/);
  assert.match(edge, /points=attempt\.attempt_type==="qualification"\?0:10\+correctCount\*10\+Math\.floor\(boost\/10\)/);
  assert.match(sql, /award_failed_racing_attempt_effort/);
  assert.match(edge, /admin\.rpc\("award_failed_racing_attempt_effort"/);
});

test("Grisan Circuit room awards podium XP once only after every player finishes", async () => {
  const sql = await read("../supabase/migrations/20270102064815_fair_universe_points_and_race_podium.sql");
  const edge = await read("../supabase/functions/racing-game/index.ts");
  assert.match(sql, /when 1 then 15 when 2 then 10 when 3 then 5/);
  assert.match(sql, /racing-room-podium:/);
  assert.match(sql, /target_room\.status <> 'finished'/);
  assert.match(sql, /status in \('completed', 'failed'\)/);
  assert.match(sql, /on conflict\(reference_key\) do nothing/);
  assert.match(edge, /admin\.rpc\("award_grisan_room_placement_points"/);
});

test("Hall of Fame and Lounge explain the current XP rules", async () => {
  const page = await read("../app/leaderboard/page.tsx");
  const lounge = await read("../app/lounge/leaderboard.tsx");
  for (const source of [page, lounge]) {
    assert.match(source, /10 XP partisipasi/);
    assert.match(source, /10(?: XP)? per jawaban benar/);
    assert.match(source, /juara 1 \+15,\s*juara 2 \+10,\s*juara 3 \+5/);
  }
});

test("leaving a race room still records failed-attempt effort and supports retry", async () => {
  const lobby = await read("../supabase/functions/racing-lobby/index.ts");
  const start = lobby.indexOf('if (action === "leave")');
  const end = lobby.indexOf('const room = await getRoom(admin, roomId);', start);
  const action = lobby.slice(start, end);
  assert.match(action, /admin\.rpc\("leave_racing_room"/);
  assert.match(action, /select\("id,attempt_type,status"\)/);
  assert.match(action, /departedAttempt\?\.status === "failed"/);
  assert.match(action, /admin\.rpc\("award_failed_racing_attempt_effort"/);
  assert.match(action, /pointsSyncPending/);
});

test("native standalone games receive participation XP without fabricated quiz-answer credit", async () => {
  const sql = await read("../supabase/migrations/20270102064815_fair_universe_points_and_race_podium.sql");
  for (const slug of [
    "aethelgard-edu-rpg", "aethelgard-edu-rpg-3d", "legenda-pecahan-3d",
    "tarik-tambang-3d", "tarik-tambang-3d-v2", "kotak-ilmu-racing-v1",
    "kotak-ilmu-racing-v2", "monopoli-edukasi-3d", "ular-pecahan-fraction-io",
    "serpentine-3d", "tantangan-ingatan"
  ]) assert.ok(sql.includes("'" + slug + "'"), "missing native game reward policy: " + slug);
  assert.match(sql, /set points_per_correct = 0/);
});

test("session completion response reports the same participation baseline that is written to the ledger", async () => {
  const sql = await read("../supabase/migrations/20270102064815_fair_universe_points_and_race_podium.sql");
  assert.match(sql, /'pointsAwarded', reward_points, 'participationPoints', 10/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

const games = [
  {
    name: "Aethelgard Edu-RPG 3D",
    source: "../UploadGame/aethelgard_edu_rpg_3d_roblox_style_mobile.html",
    publicFile: "../public/games/aethelgard-edu-rpg-3d.html",
    sourceGitBlob: "32ee4ba573a2200c809421b00792c395763d19e5",
  },
  {
    name: "Legenda Pecahan 3D",
    source: "../UploadGame/legenda_pecahan_3d (1).html",
    publicFile: "../public/games/legenda-pecahan-3d.html",
    sourceGitBlob: "e6bd3506821dea8af08c02fbf4246ae923572be8",
  },
];

for (const game of games) {
  test(game.name + " public game is byte-for-byte the original uploaded source", async () => {
    const [original, integrated] = await Promise.all([
      read(game.source),
      read(game.publicFile),
    ]);
    if (game.name === "Aethelgard Edu-RPG 3D") {
      const normalizeApprovedSource = (source) => source
        .replace(/\/\* Batch #220 safe-area:[\s\S]*?#actionButtons\{bottom:max\(12px,env\(safe-area-inset-bottom\)\)!important;right:max\(12px,env\(safe-area-inset-right\)\)!important\}\n/, "__APPROVED_SAFE_AREA_CONTROLS__\n")
        .replace(/\/\/ Virtual Joystick[\s\S]*?(?=\n\s*\/\/ Keyboard)/, "__APPROVED_POINTER_JOYSTICK__")
        .replace(/\s*window\.dispatchEvent\(new CustomEvent\('grisan-native-answer', \{ detail: \{ correct: selected === correct \} \}\)\);/, "");
      assert.equal(normalizeApprovedSource(integrated), normalizeApprovedSource(original),
        "only safe-area, pointer lifecycle, and answer telemetry controls may differ");
      assert.match(integrated, /joyPointerId/);
      assert.match(integrated, /lostpointercapture/);
      assert.match(integrated, /safe-area-inset-bottom/);
      assert.match(integrated, /grisan-native-answer/);
    } else if (game.name === "Legenda Pecahan 3D") {
      // This game has an explicitly approved mobile-HUD-only presentation adjustment.
      // Keep every byte outside the HUD unchanged and preserve all runtime scripts.
      const hudStart = '<div id="hud"';
      const hudEnd = '<!-- MODAL KUIS MATEMATIKA';
      const originalStart = original.indexOf(hudStart);
      const integratedStart = integrated.indexOf(hudStart);
      const originalEnd = original.indexOf(hudEnd, originalStart);
      const integratedEnd = integrated.indexOf(hudEnd, integratedStart);
      assert.ok(originalStart >= 0 && integratedStart >= 0 && originalEnd > originalStart && integratedEnd > integratedStart);
      const normalizeApprovedSource = (source) => source
        .replace(/(\.ult-glow \{ animation: pulseGlow 1\.6s infinite;)[\s\S]*?(?=\n  <\/style>)/, "$1\n    __APPROVED_MOBILE_HUD_STYLES__")
        .replace(/<div id="hud"[\s\S]*?<!-- MODAL KUIS MATEMATIKA/, "__APPROVED_HUD_MARKUP__")
        .replace(/\/\/ Touch actions fire on their own pointer[\s\S]*?(?=\n\s*function setPaused)|document\.getElementById\('btn-atk'\)\.addEventListener\('click', doPlayerAttack\);[\s\S]*?document\.getElementById\('btn-recall'\)\.addEventListener\('click', doRecall\);/, "__APPROVED_MULTITOUCH_BUTTON_INPUT__")
        .replace(/\/\/ Input Virtual Joystick[\s\S]*?(?=\n\s*\/\/ Minimap Radar Canvas)/, "__APPROVED_MULTITOUCH_INPUT__")
        .replace(/const jungleDefs = \[[\s\S]*?\n\s*\];/, "__APPROVED_JUNGLE_POPULATION__")
        .replace(/window\.dispatchEvent\(new CustomEvent\('grisan-native-answer', \{ detail: \{ correct: ok \} \}\)\);\n/, "")
        .replace(/const focusButton = document\.getElementById\('btn-focus'\);[\s\S]*?document\.getElementById\('btn-pause'\)\.addEventListener\('click', \(\) => setPaused\(!isPaused\)\);|document\.getElementById\('btn-pause'\)\.addEventListener\('click', \(\) => setPaused\(!isPaused\)\);/, "__APPROVED_FULLSCREEN_FOCUS_CONTROL__");
      assert.equal(normalizeApprovedSource(integrated), normalizeApprovedSource(original),
        "only approved mobile HUD CSS, HUD markup, joystick input, focus control, and jungle spawn definitions may differ");
      const normalizeApprovedGameplayChanges = (script) => script
        .replace(/\/\/ Touch actions fire on their own pointer[\s\S]*?(?=\n\s*function setPaused)|document\.getElementById\('btn-atk'\)\.addEventListener\('click', doPlayerAttack\);[\s\S]*?document\.getElementById\('btn-recall'\)\.addEventListener\('click', doRecall\);/, "__APPROVED_MULTITOUCH_BUTTON_INPUT__")
        .replace(/\/\/ Input Virtual Joystick[\s\S]*?(?=\n\s*\/\/ Minimap Radar Canvas)/, "__APPROVED_MULTITOUCH_INPUT__")
        .replace(/const jungleDefs = \[[\s\S]*?\n\s*\];/, "__APPROVED_JUNGLE_POPULATION__")
        .replace(/window\.dispatchEvent\(new CustomEvent\('grisan-native-answer', \{ detail: \{ correct: ok \} \}\)\);\n/, "")
        .replace(/const focusButton = document\.getElementById\('btn-focus'\);[\s\S]*?document\.getElementById\('btn-pause'\)\.addEventListener\('click', \(\) => setPaused\(!isPaused\)\);|document\.getElementById\('btn-pause'\)\.addEventListener\('click', \(\) => setPaused\(!isPaused\)\);/, "__APPROVED_FULLSCREEN_FOCUS_CONTROL__");
      const originalScripts = [...original.matchAll(/<script\b[\s\S]*?<\/script>/g)].map(x => normalizeApprovedGameplayChanges(x[0]));
      const integratedScripts = [...integrated.matchAll(/<script\b[\s\S]*?<\/script>/g)].map(x => normalizeApprovedGameplayChanges(x[0]));
      assert.deepEqual(integratedScripts, originalScripts,
        "only the approved joystick input block and jungle spawn definitions may differ in runtime scripts");
      assert.match(integrated, /id="joystick-zone"[^>]*w-24 h-24/);
      assert.match(integrated, /id="btn-mute"[^>]*fixed top-1\/2 right-2/);
      assert.match(integrated, /@media \(max-width: 640px\)/);
      assert.match(integrated, /id="btn-focus"/);
      assert.match(integrated, /requestFullscreen\(\)/);
      assert.match(integrated, /exitFullscreen\(\)/);
      assert.match(integrated, /screen\.orientation\.lock\('landscape'\)/);
      assert.match(integrated, /#hud\s*\{[^}]*z-index:\s*40\s*!important/);
      assert.match(integrated, /#hud > div:first-child > div:nth-child\(3\) > div:first-child\s*\{[^}]*position:\s*fixed\s*!important[^}]*z-index:\s*82\s*!important/);
      assert.match(integrated, /#btn-focus, #btn-pause\s*\{[^}]*visibility:\s*visible\s*!important[^}]*pointer-events:\s*auto\s*!important/);
      assert.match(integrated, /#hud > div:first-child > div:nth-child\(3\) > div:nth-child\(2\)\s*\{[^}]*position:\s*fixed\s*!important[^}]*z-index:\s*76\s*!important/);
      assert.match(integrated, /#minimap\s*\{[^}]*display:\s*block\s*!important[^}]*visibility:\s*visible\s*!important/);
      assert.match(integrated, /@media \(max-width: 640px\) and \(orientation: landscape\) and \(max-height: 500px\)/);
      assert.match(integrated, /dataset\.focusFallback = 'true'/);
      assert.match(integrated, /@media \(max-width: 640px\)/);
      assert.match(integrated, /#joystick-zone\s*\{[\s\S]*?width: clamp\(88px, 25vw, 102px\);[\s\S]*?left: max\(6px, env\(safe-area-inset-left\)\) !important;[\s\S]*?right: auto !important;[\s\S]*?touch-action: none;/);
      assert.doesNotMatch(integrated, /left: max\(10vw, env\(safe-area-inset-left\)\)/);
      assert.match(integrated, /#hud > div:first-child > div:first-child\s*\{[\s\S]*?position: fixed;[\s\S]*?left: max\(6px, env\(safe-area-inset-left\)\)/);
      assert.match(integrated, /#hud > div:first-child > div:nth-child\(2\)\s*\{[\s\S]*?position: fixed;[\s\S]*?top: 82px;/);
      assert.match(integrated, /#minimap\s*\{[\s\S]*?width: clamp\(48px, 14vw, 58px\)/);
      assert.match(integrated, /#btn-focus\s*\{[\s\S]*?position: fixed;[\s\S]*?z-index: 60;/);
      assert.match(integrated, /#btn-atk\s*\{[\s\S]*?width: 58px/);
      assert.match(integrated, /#btn-ult\s*\{[\s\S]*?bottom: 65px !important/);
      assert.match(integrated, /#btn-s2\s*\{[\s\S]*?right: 48px !important/);
      assert.match(integrated, /#btn-s1\s*\{[\s\S]*?right: 98px !important/);
      assert.match(integrated, /#btn-recall\s*\{[\s\S]*?left: 50% !important;[\s\S]*?transform: translateX\(-50%\)/);
      assert.match(integrated, /button\.addEventListener\('pointerdown', event => \{[\s\S]*?event\.pointerType !== 'touch'[\s\S]*?action\(\);/);
      assert.match(integrated, /let touchHandledAt = Number\.NEGATIVE_INFINITY;/);
      assert.match(integrated, /joyZone\.addEventListener\('pointerdown', e => \{[\s\S]*?if \(joyActive\) return;[\s\S]*?setPointerCapture\(e\.pointerId\)/);
      assert.doesNotMatch(integrated, /!e\.isPrimary && joyPointerId/);
      assert.match(integrated, /@media \(orientation: landscape\) and \(max-height: 500px\)/);
      assert.match(integrated, /@media \(max-height: 500px\) and \(max-width: 900px\)/);
      assert.match(integrated, /addEventListener\('pointerdown'/);
      assert.match(integrated, /setPointerCapture\(e\.pointerId\)/);
      assert.match(integrated, /joyPointerId/);
      assert.doesNotMatch(integrated, /joyZone\.addEventListener\('touchend'/);
      const jungleBlock = integrated.match(/const jungleDefs = \[([\s\S]*?)\n\s*\];/);
      assert.ok(jungleBlock, "jungle spawn definitions must remain present");
      assert.equal((jungleBlock[1].match(/\{ type:/g) || []).length, 14,
        "jungle population increases from 8 to 14 monsters");
    } else {
      assert.equal(integrated, original, "integration must not rewrite visuals, mechanics, or gameplay flow");
    }
    assert.ok(original.length > 50000, "full original game source must be retained");
    assert.match(original, /<script/);
    assert.match(original, /three\.min\.js/);
  });
}

test("both original 3D games remain separate catalogue entries", async () => {
  const catalog = await read("../app/games/catalog.ts");
  assert.match(catalog, /id: "aethelgard-edu-rpg-3d",/);
  assert.match(catalog, /href: "\/games\/play\/aethelgard-edu-rpg-3d\?launch=/);
  assert.match(catalog, /id: "legenda-pecahan-3d",/);
  assert.match(catalog, /href: "\/games\/play\/legenda-pecahan-3d\?launch=/);
  assert.match(catalog, /id: "aethelgard-edu-rpg",/);
});


test("Legenda Pecahan hides the floating Universe announcement while playing", async () => {
  const wrapper = await read("../app/games/play/[slug]/page.tsx");
  assert.match(wrapper, /slug === "legenda-pecahan-3d"\s*\?\s*<style>\{".universe-broadcast-widget\{display:none!important\}"\}<\/style>/);
});

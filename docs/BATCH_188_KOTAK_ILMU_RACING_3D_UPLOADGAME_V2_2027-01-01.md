# Batch #188 — Kotak Ilmu Racing 3D UploadGame Version 2

Date: 2027-01-01

## Scope
- Imported `UploadGame/kotak_ilmu_racing_3d.html` as `public/games/kotak-ilmu-racing-3d-v2.html` and registered it in the shared Hub Game / Jelajah Universe catalogue.
- Kept the existing root-level `kotak_ilmu_racing_3d.html` edition untouched. The two sources are not identical, so the UploadGame edition is explicitly presented as Version 2.
- Preserved the 3D desert circuit, eight selectable characters, four AI racers, two laps, five quiz checkpoints, bonus question boxes, coins, nitro, minimap, pause/replay, and touch/keyboard controls.
- Added deduplicated geometry/material disposal before replacing preview and race models.
- Corrected the Jam Waktu bot effect so the bot identified in the event is the one affected, and clamped the effect timer at zero.
- Fixed the quiz timeout dead-end: timeout now resolves once, increments answered count, reveals the correct answer, and enables the continue action. Repeated taps cannot score twice.
- Updated bonus-question wording to avoid implying combat gameplay.

## Deliberate boundaries
- This edition is solo versus local AI. It is not an online multiplayer room game.
- The eight built-in multiplication questions remain the fallback. Dynamic bank-package selection and the end-of-round Universe result bridge are not enabled in this batch; both need a question snapshot adapter and bounded result lifecycle before being advertised.
- No per-question Supabase writes were introduced.
- The root-level original and UploadGame source remain unchanged.

## Regression coverage
New file: `scripts/kotak-ilmu-racing-3d-v2.test.mjs`.

The suite checks:
- one parseable inline runtime script;
- unique DOM IDs and all referenced DOM elements present;
- built-in question prompt/options/answer-index validity;
- quiz timeout and one-time resolution;
- start, countdown, checkpoint quiz, pause, finish and replay paths;
- touch, keyboard, audio and pause-exit controls;
- catalogue discovery and explicit standalone/local-only capability flags.

The test is included in `npm run test:games`.

## CI and archive
- Pull request #189 merged into main.
- PR CI run #1410: 439 tests passed, 0 failed; Content Pack tests, validation, TypeScript and production build passed.
- Main CI run #1411 is the required post-merge verification gate.
- Code Archive run #1982 created artifact `18392112674`, 1,226,864 bytes, SHA-256 `7b448318303bac095dd300e89dd857498df08f233dfa997d946bcaab04549e16`.

## Remaining device QA
External CDN availability, real touch ergonomics, WebGL frame rate and physical-device play-through are not proven by CI and remain pending device QA.

# Batch #194 — Kotak Ilmu Racing V1/V2 optional question-pack bridge

Date: 2027-01-01

## Goal
Extend the existing read-only TKA question snapshot flow to both Kotak Ilmu Racing versions while keeping the game-first experience and original built-in question banks as the default fallback.

## Changes
- Added `kotak-ilmu-racing-v1` and `kotak-ilmu-racing-v2` to the supported game slugs of the existing `game-question-pack` Edge Function.
- Added a shared lightweight launch wrapper and dedicated V1/V2 routes. Each launch makes exactly one question-pack request with a per-launch UUID; no polling and no per-question writes.
- Updated the single Universe game catalogue to route both versions through their wrappers. Hub and Lounge discovery therefore open the same launch path.
- Added the two game IDs to the admin bank-question support note. The existing generic assignment UI already derives IDs from the shared catalogue; no new admin list or schema is needed.
- The HTML game accepts snapshots only from its same-origin parent and only when the message slug matches its own version. It validates each question and requires at least two valid four-option questions before replacing the built-in bank.
- Dynamic question text/options use textContent. Dynamic explanation and answer strings are HTML-escaped before feedback markup is rendered.
- The selected package title appears in the quiz HUD. Built-in bank and all existing race, pause, replay, touch, and keyboard behavior remain the fallback and lifecycle.
- Removed the duplicate `leaderboard-visibility.test.mjs` entry from `test:games` and registered the new bridge regression suite.

## Data and runtime boundaries
- No database schema changes, migrations, new tables, or Edge Function write operations.
- The Edge Function still authenticates the player/admin profile and returns a single read-only snapshot from the existing assignment/package/question tables.
- Unsupported question types, non-four-option rows, image-based questions, missing assignments, and short packs safely fall back to the original built-in bank.
- The two Kotak versions remain solo, standalone, local-result games. Lounge discovery is synchronized through the shared catalogue; this does not claim online room multiplayer or server score persistence.
- Existing Tarik Tambang V2 and Monopoli Edukasi 3D question-pack integrations remain unchanged.

## Regression coverage
- Added VM-level tests for parent/source/origin/slug checks, valid snapshot mapping, invalid and short-pack fallback, title handling, and HTML escaping.
- Added launcher tests for one snapshot request, same-origin postMessage, and no localStorage persistence.
- Extended the shared question-pack tests for both supported slugs and the admin/catalogue paths.
- Updated existing V1/V2 tests to expect the new launch routes while retaining their existing game-flow assertions.

## Verification status
- Awaiting CI (full game regression suite, Content Pack tests/validation, TypeScript, production build, and Deno Edge Function type-check).
- After CI and merge, deploy the updated existing `game-question-pack` function with JWT verification kept enabled.
- Production browser/device checks are not a blocker for code-level completion, but are not claimed until run.

## Lounge integration
- Lounge uses `universeGames.filter(game => game.enabled)` and each card's catalogue `href`; both Kotak versions therefore use the same wrappers as Hub Game.
- No `roomHref` was added. The game cards remain honest about solo play and do not expose a false online-room action.

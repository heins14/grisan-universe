# Batch #195 — Ular Pecahan optional fraction question-pack bridge

Date: 2027-01-01

## Goal
Connect Ular Pecahan — Fraction.io to the existing read-only TKA question snapshot flow without changing its fraction-tile game loop or removing its built-in question bank.

## Changes
- Added `ular-pecahan-fraction-io` to the existing `game-question-pack` supported game slugs.
- Added one dedicated launch wrapper and route. It requests one question snapshot per launch using a fresh UUID.
- Updated the single Universe catalogue href. Hub and Lounge therefore open the same wrapper route without a second static Lounge list.
- Added a concise compatibility note in the admin package assignment row.
- The wrapper accepts only questions whose prompt contains fraction notation and whose four choices are unique, renderable non-negative integers, simple fractions, or mixed fractions.
- The wrapper maps the correct choice to the game's answer tile and passes only the three distractors as wrong tiles. The game continues to generate its own two correct tiles.
- The HTML runtime accepts only a same-origin parent message with the exact game slug, validates the mapped question shape, and keeps the built-in bank when the pack is missing, short, or invalid.
- The active question HUD, tile generation, answer hint, and question progression all read from the active snapshot. The package title is displayed in the question HUD.
- Existing math rendering continues to escape question and answer text before creating fraction markup.

## Data and runtime boundaries
- No schema changes, migrations, new tables, polling, or per-question writes.
- The Edge Function still requires JWT verification and an authorized Grisan player/admin profile.
- Only four-option multiple-choice rows are returned by the existing function; the client narrows them further to fraction-compatible questions.
- If fewer than two compatible questions remain, the built-in 16-question fraction bank stays active.
- Ular Pecahan remains solo, standalone, and local-result. The shared catalogue keeps Hub and Lounge launch paths aligned; this does not add online room multiplayer or server score persistence.
- Other game question-pack integrations remain unchanged.

## Regression coverage
- Added VM-level tests for source/origin/slug validation, valid mapping, short/invalid pack fallback, fraction token validation, and dynamic question progression.
- Added wrapper tests for the single snapshot request, fraction-only filtering, three-distractor mapping, and no localStorage persistence.
- Extended shared Edge Function tests for the new supported slug and admin/catalogue assignment wiring.
- Updated the existing Fraction.io progression assertion to follow the active bank while preserving all original built-in arithmetic checks.

## Verification status
- Awaiting CI: full game regression suite, Content Pack tests/validation, TypeScript, production build, and Deno Edge Function type-check.
- After CI and merge, deploy the updated existing `game-question-pack` function with JWT verification kept enabled.
- Production browser/device checks are not a blocker for code-level completion, but are not claimed until run.

## Lounge integration
- Lounge continues to derive game discovery from `universeGames.filter(game => game.enabled)` and each card's catalogue `href`.
- Ular Pecahan remains solo and does not receive a `roomHref` or a false multiplayer action.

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
- PR [#207](https://github.com/heins14/grisan-universe/pull/207) merged to `main`; merge commit `c3793cbf5bb858fd0fdced495d27eb8f3e644fab`.
- Main CI run [#53131279552](https://github.com/heins14/grisan-universe/actions/runs/53131279552) SUCCESS: 492 regression tests passed, 0 failed; Content Pack tests/validation, TypeScript check, and production build passed.
- Supabase Functions CI run [#53131279527](https://github.com/heins14/grisan-universe/actions/runs/53131279527) SUCCESS, including Deno type-check of `game-question-pack`.
- Code Archive run [#53131279521](https://github.com/heins14/grisan-universe/actions/runs/53131279521) SUCCESS; artifact ID `18398945520`, size 1,304,021 bytes, SHA-256 `d6aaa2eb50b62296a32d50bbf6802b78cf0707a4785d8add25cee1d82e855fed`, retained until `2027-04-01T11:21:14Z`.
- Supabase Edge Function `game-question-pack` deployed and verified ACTIVE, version 4, `verify_jwt=true`; function ID `930c8c47-b30a-43cf-868a-0a5044a22b7a`.
- A read-only query confirmed no package assignment exists yet for `ular-pecahan-fraction-io`; it therefore uses the built-in fraction bank until an admin selects a compatible package.
- Vercel Production deployment `dpl_CTNLyheCCc5vrqNQKiwnLyK2WpH5` READY for the exact merge commit; alias includes `https://mini-universe.vercel.app`; aliasError null.
- Public browser visual QA and physical-device checks remain unclaimed.

## Lounge integration
- Lounge continues to derive game discovery from `universeGames.filter(game => game.enabled)` and each card's catalogue `href`.
- Ular Pecahan remains solo and does not receive a `roomHref` or a false multiplayer action.

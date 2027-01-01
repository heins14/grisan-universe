# Batch #196 — Hall of Fame school-scope removal and Lounge room-catalog parity

Date: 2027-01-01

## Goal
Close two sources of drift without changing the game flow: keep Hall of Fame limited to Universe and class rankings, and ensure the Lounge room picker remains aligned with the single Universe game catalogue.

## Changes
- Removed the `school` scope from the leaderboard Edge Function. Only `global` and `class` are accepted; an unknown scope falls back to global.
- Removed `school_name` from leaderboard database selects and response rows. Hall of Fame no longer fetches or exposes school-name fields.
- Kept the existing class label in leaderboard rows and kept both the full Hall of Fame page and Lounge Hall of Fame UI limited to Universe and class scopes.
- Added a regression assertion that the enabled room options exactly match the enabled Universe catalogue entries with an explicit `roomHref`.
- Preserved the separate room allowlist check against the `racing-lobby` Edge Function. This continues to catch a mismatch between the UI room catalogue and the server-side room gate.
- No game launch routes, room protocol, game state, scoring, or season rules were changed.

## Verification
- Added tests to `scripts/leaderboard-visibility.test.mjs` and `scripts/room-catalog.test.mjs`.
- PR [#208](https://github.com/heins14/grisan-universe/pull/208) merged to `main`; merge commit `68062227f8a7fa0a2d22341a3f48e753c61abaad`.
- PR Mini Universe CI [#53153586665](https://github.com/heins14/grisan-universe/actions/runs/53153586665) SUCCESS: 494 regression tests passed, 0 failed; Content Pack tests/validation, TypeScript, and production build passed.
- PR Supabase Functions CI [#53153586680](https://github.com/heins14/grisan-universe/actions/runs/53153586680) SUCCESS, including leaderboard Edge Function type-check.
- Code Archive run [#53153707345](https://github.com/heins14/grisan-universe/actions/runs/53153707345) SUCCESS; artifact ID `18407776404`, size 1,304,903 bytes, SHA-256 `d5c1ab1b5e447ae6cbc220f2949b84e7d367daa04379d6b98597c16c151a2d96`, retained until `2027-04-01T14:44:33Z`.
- Supabase Edge Function `leaderboard` deployed and verified ACTIVE, version 16, `verify_jwt=true`; function ID `c8b1448c-9e6d-4d0e-918d-25d32579ce24`.
- Main-branch CI run [#53153707457](https://github.com/heins14/grisan-universe/actions/runs/53153707457) SUCCESS: 494 regression tests passed, 0 failed; Content Pack tests/validation, TypeScript, and production build passed.
- No Vercel rebuild was required because this batch changes only the Edge Function, tests, and documentation; the Hall of Fame UI was already limited to Universe/class scopes.

## Data and compatibility
- No database migration or schema change.
- Existing leaderboard callers that send `global` or `class` continue unchanged.
- A legacy `school` scope request is now treated as global; the frontend never exposes that option.
- The Lounge game discovery list continues to use `universeGames`; the room picker remains limited to games with explicit room support.

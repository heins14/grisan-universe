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
- CI is pending. Required gates: full regression suite, Content Pack tests/validation, TypeScript, production build, and Supabase Functions type-check.
- No production deployment is claimed until all checks pass.

## Data and compatibility
- No database migration or schema change.
- Existing leaderboard callers that send `global` or `class` continue unchanged.
- A legacy `school` scope request is now treated as global; the frontend never exposes that option.
- The Lounge game discovery list continues to use `universeGames`; the room picker remains limited to games with explicit room support.

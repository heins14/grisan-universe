# Batch #193 — Lounge catalogue sync and hidden school ranking

Date: 2027-01-01

## Scope
- Keep the Lounge game discovery panel synchronized with the enabled Universe game catalogue.
- Remove school ranking as a selectable Hall of Fame scope from both the standalone leaderboard page and the Lounge Hall of Fame panel.
- Remove school name from leaderboard rows; keep player rank, points, class, season, and existing game-specific result metadata.

## Lounge integration contract
- `app/lounge/room.tsx` derives its game discovery list from `universeGames.filter(game => game.enabled)`; this keeps the Lounge catalogue in sync with Hub catalogue additions without maintaining a second static list.
- Every enabled game remains discoverable through its own `href`.
- `MAIN BERSAMA` is only displayed for games with an explicit `roomHref`. This is intentional: the room selector remains limited to games with an implemented room lifecycle/protocol. Standalone/local-only games are not falsely advertised as synchronized multiplayer.
- New standalone game entries remain playable from the Lounge catalogue while retaining solo fallback. No unimplemented room protocol or Realtime polling was added.

## Hall of Fame changes
- Removed the school scope option from the full leaderboard page and the Lounge panel.
- Removed school name from each player row in both views.
- Kept Universe/global and class scopes, player rank, own rank, score, season and game-specific metrics.
- Backend scope compatibility and stored school/class data are unchanged; this is a UI-only visibility change and does not modify scoring, ranking calculation, database schema, RLS, or Edge Functions.

## Regression coverage
- Added `scripts/leaderboard-visibility.test.mjs` to `npm run test:games`.
- Checks both Hall of Fame surfaces for absence of school ranking and school-name row output.
- Checks Lounge game discovery remains driven by enabled catalogue entries and only offers `MAIN BERSAMA` where a room link is explicitly configured.

## Verification limits
- CI and source-contract tests verify the code paths and rendered component structure.
- No claim of real multi-device gameplay synchronization is made for standalone/local-only games.
- No physical-device/browser E2E claim is made unless the corresponding workflow is run and its result recorded.

## Status
- Branch: `fix/lounge-sync-hide-school-rank-batch-193`.
- Awaiting CI and merge verification.

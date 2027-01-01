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
- PR [#205](https://github.com/heins14/grisan-universe/pull/205) merged to `main`; merge commit `559a8b69fb1e286478ed6b7a1a1a01dcea778fbc`.
- PR CI run [#53122397003](https://github.com/heins14/grisan-universe/actions/runs/53122397003) SUCCESS; all jobs passed, including Content Pack tests, game/room/regression tests, Content Pack validation, TypeScript check, and production build.
- Main push CI run [#53122468097](https://github.com/heins14/grisan-universe/actions/runs/53122468097) SUCCESS; the same verification stages passed.
- Code Archive run [#53122468055](https://github.com/heins14/grisan-universe/actions/runs/53122468055) SUCCESS; artifact ID `18393718770`, size 1,294,542 bytes, SHA-256 `5af75517bc7a15694060a55441b85a6c2a5f17a45a4891ba6db6f7f5a3f01637`, retained until `2027-04-01T09:58:09Z`.
- Vercel Production deployment `dpl_18DJQkjsh4rH5iWaVL3HKfFoQ2k3` READY for the exact merge commit; aliases include `https://mini-universe.vercel.app`; aliasError null.
- Public browser inspection of `/leaderboard` and `/lounge` was unavailable in the web viewer, so this batch does not claim visual browser E2E or physical-device validation.

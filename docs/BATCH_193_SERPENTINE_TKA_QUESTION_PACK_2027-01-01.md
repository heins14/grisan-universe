# Batch #193 — Serpentine 3D Optional TKA Question Pack

Date: 2027-01-01

## Scope
- Extend the read-only `game-question-pack` Edge Function allowlist to `serpentine-3d`.
- Add a dedicated launch page that loads one assigned package snapshot on game entry and sends it to the HTML game using same-origin and parent-source checks.
- Keep the built-in multiplication/division question bank as the fallback; a valid assigned package temporarily replaces it for that play session.
- Accept exactly four distinct text options, validate the answer index, and cap the snapshot at 20 questions. The question content remains in memory only.
- Extend Serpentine's answer validator to support both its existing numeric answers and the string answers used by TKA fractions/text questions.

## Boundaries
- One read-only request on launch; no polling, per-question writes, schema migration, or new tables.
- Best score remains local-only. No online multiplayer or server result recording is claimed.
- Existing 3D garden/snow scenes, joystick, camera, movement, collision and WebGL recovery flow remain unchanged.

## Regression coverage
- Numeric built-in answers remain unchanged; text-answer matching is added.
- Snapshot validation, fallback, source/origin guard, launch route, admin assignment, and shared Edge Function allowlist.
- Full game tests, Deno check, Content Pack validation, TypeScript and production build.

## Device QA
Real-device touch and WebGL QA remain pending after CI and deployment.

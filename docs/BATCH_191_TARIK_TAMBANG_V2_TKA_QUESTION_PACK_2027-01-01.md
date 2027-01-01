# Batch #191 — Tarik Tambang V2 Optional TKA Question Pack

Date: 2027-01-01

## Scope
- Add a dedicated read-only Edge Function `game-question-pack` for Tarik Tambang 3D V2.
- The function reads the existing `universe_game_question_assignments`, active TKA package metadata, and active multiple-choice question payloads. It returns up to 20 deterministic questions with exactly four text options; image-dependent items are skipped and harmless HTML formatting is converted to plain text.
- If no package is assigned, the package is inactive, or fewer than two compatible questions exist, the game keeps its existing built-in question bank.
- Hub launch uses a dedicated lightweight Tarik Tambang page, separate from the general session wrapper. The wrapper requests one snapshot per launch and sends it to the HTML game with a same-origin, parent-source-checked message.
- Tarik Tambang V2 converts the snapshot to its local bank shape in memory. The TKA snapshot is not persisted to localStorage, and local bank saves do not overwrite it.
- The admin assignment screen explains the four-option text-only requirement.

## Boundaries
- One read-only request at game launch; no Supabase writes per question and no polling.
- This batch only loads question content. The game remains local-only for score/result recording and local AI/two-player play; no online room multiplayer is claimed.
- No schema migration or new database table.
- The existing `universe-games` Edge Function is not modified. The new function is isolated.

## Regression coverage
- Pure normalizer tests validate source IDs, multiple-choice type, four distinct option keys, answer index, deterministic selection, and 20-question cap.
- Wrapper tests verify a single launch-time request and same-origin message bridge.
- Game tests verify the snapshot replaces the active bank in memory and is excluded from localStorage persistence.
- Admin UI and catalogue tests verify assignment and wrapper launch.

## Verified release
- PR #200 merged the safe game question-pack bridge; PR #201 added Deno type-check coverage for the new Edge Function.
- Main CI run #1430: all game/regression tests, Content Pack tests/validation, TypeScript and production build passed.
- Supabase Functions CI run #281: passed, including `deno check --node-modules-dir=auto supabase/functions/game-question-pack/index.ts`.
- Code Archive run #1998: artifact `18393449505`, 1,290,857 bytes, SHA-256 `f083890881bca7a67fc3e3d6a4c1fd0ff209eb7aad124980472e94410f95ccf9`.
- Supabase Edge Function `game-question-pack`: ACTIVE, version 1, verify_jwt=true, function id `930c8c47-b30a-43cf-868a-0a5044a22b7a`.
- Vercel production deployment `dpl_G2SJPKsAThjtMjWFpafhm4ygTwFn`: READY for main commit `a92063114da02bb1b0ce2b1c5624f2c014564941`, alias `mini-universe.vercel.app`.
- No package assignment currently exists for `tarik-tambang-3d-v2`; therefore it uses the built-in bank until an admin selects a compatible TKA package in the Bank Soal page.

## Device QA
Real-device package selection and touch QA remain pending after CI and deployment.

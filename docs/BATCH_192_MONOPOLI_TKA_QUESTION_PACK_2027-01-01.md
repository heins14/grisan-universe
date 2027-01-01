# Batch #192 — Monopoli Edukasi 3D Optional TKA Question Pack

Date: 2027-01-01

## Scope
- Extend the isolated read-only `game-question-pack` Edge Function to the safe educational board game `monopoli-edukasi-3d`.
- Add a dedicated launch page that loads one question snapshot on entry and passes it to the HTML game using a same-origin, parent-source-checked message.
- Add a temporary `Paket Soal Grisan` bank in memory; preserve the three built-in categories and the existing solo-vs-AI / local pass-and-play modes.
- Regression coverage compares the source and Hub copy at the game-function level rather than requiring byte-for-byte HTML equality, allowing the already documented local UI and question adapters while ensuring all original function declarations remain present.
- If no package is assigned, the package is invalid, or fewer than two compatible questions exist, remove the temporary bank and fall back to the built-in Pecahan bank.
- The temporary bank is not stored in localStorage. Only the existing selected-bank preference is persisted; if the temporary bank is absent on direct launch, selection safely falls back to Pecahan.
- Admin assignment explains the four-option text-only requirement.

## Boundaries
- One read-only request at game launch; no per-question writes, polling, new tables, or schema migration.
- Scores remain local-only; this does not implement online multiplayer or server result recording.
- Original UploadGame source, Monopoli board logic, and existing local modes remain intact.

## Regression coverage
- Runtime syntax and built-in bank checks.
- TKA message origin/source validation, four-option shape validation, temporary-bank selection, and built-in fallback.
- Dedicated launch page, admin assignment, and shared question-pack Edge Function allowlist.
- Full `npm run test:games`, TypeScript, Content Pack validation, and production build.

## Verified release
- PR #203 merged as commit `3d84541dd2a2fe02c38e3d28b3f00aa9c3685239`.
- Main CI run #1435: 474 tests passed, 0 failed; Content Pack tests/validation, TypeScript and production build passed.
- Supabase Functions CI run #286: passed, including Deno type-check of `game-question-pack`.
- Code Archive run #2002: artifact `18394905458`, 1,293,017 bytes, SHA-256 `dc538af0301da63d476a7475e098086b8c58dcec44f3b4c5593cbb3e4d3f4341`.
- Supabase Edge Function `game-question-pack`: ACTIVE, version 2, verify_jwt=true, function id `930c8c47-b30a-43cf-868a-0a5044a22b7a`.
- Vercel production deployment `dpl_BxTQTkPAc9zqX5zyU8FTFRiyVd7g`: READY for the merged commit, alias `mini-universe.vercel.app`.
- No package assignment currently exists for `monopoli-edukasi-3d`; the game therefore keeps its built-in bank until an admin selects a compatible TKA package in Bank Soal.

## Device QA
Real-device touch and WebGL QA remain pending after CI and deployment.

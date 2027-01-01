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

## Device QA
Real-device touch and WebGL QA remain pending after CI and deployment.

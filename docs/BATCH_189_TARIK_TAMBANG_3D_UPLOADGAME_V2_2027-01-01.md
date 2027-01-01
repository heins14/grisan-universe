# Batch #189 — Tarik Tambang 3D UploadGame Version 2

Date: 2027-01-01

## Scope
- Imported `UploadGame/tarik_tambang_3d_lomba_cerdas.html` as `public/games/tarik-tambang-3d-v2.html` and registered it as a distinct game in the shared Hub Game / Jelajah Universe catalogue.
- Kept the existing `public/games/tarik-tambang-3d.html` edition and its shared core tests unchanged.
- Preserved the UploadGame 3D schoolyard, blue/red teams, AI difficulty, local two-player mode, tug-of-war scoring, pause/restart, built-in multi-class question banks, question editor, and localStorage persistence.
- Hardened local bank loading: malformed JSON, invalid schema, duplicate bank IDs, empty/duplicate choices, invalid answer indexes, and excessive question counts fall back safely to the built-in bank.
- Escaped user-authored question text, answer options and bank labels before HTML insertion.
- Fixed one duplicate-equivalent fraction distractor (1/4 and 10/40).
- Preserved pending question advancement across pause/resume, preventing a team from remaining locked if its answer delay expires while paused.
- No backend writes or online multiplayer claims.

## Boundaries
- Local AI or two players sharing one device only; no online room protocol.
- The game's own local editable banks remain active. Dynamic Grisan/TKA package import and end-of-round result recording are deferred until a stable snapshot adapter and result lifecycle are available.
- No per-question Supabase writes.
- Original UploadGame source and existing public Tarik Tambang edition remain unchanged.

## Regression coverage
New file: `scripts/tarik-tambang-3d-v2.test.mjs`, included in `npm run test:games`.

The suite checks:
- inline runtime syntax and unique/complete DOM ID references;
- mathematical correctness and distinctness of all default bank choices;
- malformed local bank normalization and safe fallback;
- HTML escaping for user-authored math/question content;
- pause/resume recovery for pending question transitions;
- AI and local two-player modes, pause, restart, and win threshold;
- local bank editor validation and catalogue capability flags.

## Device QA
Physical touch ergonomics, WebGL performance and external CDN availability still require device QA; CI does not claim these as verified.

# Batch #187 — Monopoli Edukasi 3D Hub Import

Date: 2027-01-01

## Scope
- Import the UploadGame Monopoli Edukasi 3D source into public/games/monopoli-edukasi-3d.html and register it in the shared Hub Game/Jelajah Universe catalogue.
- Preserve the 3D board, 32 tile definitions, token customization, AI opponent, local 2/3-player turn-taking, round limit, property management, sound controls, and local save/load.
- Source audit found that the original HTML referenced QUIZ_DATA and formatMath without defining either. The imported copy therefore adds a small local adapter: 16 fraction/decimal questions, 8 integer-operation questions, 8 geometry questions, and HTML-escaped fraction formatting. The original UploadGame file remains untouched as the reference.
- Regression tests compare the imported file with the original after stripping only the documented adapter, validate every question bank and answer index, parse the complete inline script, and assert the main game-flow transitions remain present.

## Deliberate boundaries
- Standalone only. Local pass-and-play is not online room multiplayer.
- Built-in question banks are active; dynamic package loading and server result recording are deferred until a question adapter can normalize a selected package once at game start and preserve the server-owned answer snapshot. No per-question Supabase writes.
- No room shortcut is added and the game is not marked record-on-finish yet.

## UploadGame inventory correction
The earlier inventory note incorrectly classified legenda_pecahan_3d (1).html as safe. It is a combat-oriented arena/RPG source and is excluded from gameplay import. Fraction learning content can be considered separately only if extracted into a non-combat activity without carrying over combat mechanics. Aethelgard remains excluded from gameplay development for the same safety boundary.

## Verification
- Run scripts/monopoli-edukasi-3d.test.mjs as part of test:games.
- Existing content-pack tests, typecheck, and production build remain required CI gates.
- External CDN availability, actual touch ergonomics, WebGL frame rate, and real-device play-through remain pending physical-device QA.

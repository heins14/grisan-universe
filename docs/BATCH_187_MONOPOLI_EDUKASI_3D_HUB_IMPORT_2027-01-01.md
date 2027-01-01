# Batch #187 — Monopoli Edukasi 3D Hub Import

Date: 2027-01-01

## Scope
- Import UploadGame/monopoli_edukasi_3d_petualangan_ilmu_kelas_6.html unchanged into public/games/monopoli-edukasi-3d.html.
- Register it in the shared universeGames catalogue so Hub Game and Jelajah Universe discover the same entry.
- Preserve the original 3D board, 32 tile definitions, token customization, built-in question categories, AI opponent, local 2/3-player turn-taking, round limit, property management, sound controls, and local save/load.
- Add regression tests proving the public copy matches the source and original game-flow markers remain present.

## Deliberate boundaries
- This first import is standalone only. Local pass-and-play is not online room multiplayer.
- Built-in question banks remain the fallback and only active source in this batch. Dynamic bank-package loading and server result recording are deferred until a question adapter can normalize a package once at game start and preserve the server-owned answer snapshot. No per-question Supabase writes.
- No room shortcut is added and the game is not marked record-on-finish yet.
- Graphics, board rules, and source mechanics are preserved; no redesign or feature pruning is part of this import.

## UploadGame inventory correction
The earlier inventory note incorrectly classified legenda_pecahan_3d (1).html as safe. It is a combat-oriented arena/RPG source and is excluded from gameplay import. Fraction learning content can be considered separately only if extracted into a non-combat activity without carrying over combat mechanics. Aethelgard remains excluded from gameplay development for the same safety boundary.

## Verification plan
- monopoli-edukasi-3d.test.mjs: source parity, board/3D markers, all original game modes, built-in banks, end-game and save/load flow, catalogue launch policy, and test command registration.
- Existing full test:games, content-pack tests, TypeScript check, and production build remain required CI gates.
- External CDN availability, actual touch ergonomics, WebGL frame rate, and real-device play-through cannot be established by static source tests and remain pending physical-device QA.

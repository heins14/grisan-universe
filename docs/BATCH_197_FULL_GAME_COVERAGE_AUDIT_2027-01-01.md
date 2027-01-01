# Batch #197 — Full game coverage audit and catalogue correction

Date: 2027-01-01

## Why this batch exists
The previous UploadGame inventory and Hub/Lounge coverage were incomplete. This audit separates four different states that must never be conflated:
1. present in the repository or UploadGame source folder;
2. discoverable in Hub/Jelajah Universe;
3. launchable through a Lounge room;
4. eligible to submit a completed result to the authoritative points/Hall of Fame ledger.

## Verified source inventory
- `UploadGame/aethelgard_edu_rpg_3d_roblox_style_mobile.html` exists. The source includes a combat quiz modal, monster encounters, and combat actions. It is not imported as playable gameplay. The existing 2D Aethelgard entry remains a separate catalogue item.
- `UploadGame/legenda_pecahan_3d (1).html` exists. The source is a combat-oriented arena/RPG (fighter roles, attack/defend/HP stats, monster encounters and combat controls). It is not imported as playable gameplay. Fraction-learning material can only be reused in a separate non-combat learning activity.
- Both source files remain in UploadGame unchanged; they are not silently discarded.
- The other safe UploadGame games remain distinct: Monopoli Edukasi 3D, Tarik Tambang 3D, and Ular Pecahan Fraction.io. Kotak Ilmu Racing is reviewed below.

## Kotak Ilmu Racing correction
- The two deployed HTML files share the same underlying kart-racing concept and most of the same presentation/game loop. Their code has some lifecycle/quiz implementation differences (`disposeObject3D` cleanup in the former V1 file; `quizResolved` handling in V2), but these do not justify presenting two separate game choices to pupils.
- The Hub catalogue now has one canonical `Kotak Ilmu Racing 3D` entry, pointing to the V2 implementation because it includes the later quiz lifecycle handling.
- The old V1 HTML file and route are retained for compatibility and audit history, but V1 is no longer a separate Hub catalogue card. No source file is deleted.

## Verified coverage snapshot (12 enabled catalogue entries)
- Result persistence: 4 entries are `record-on-finish` (Dikejar Macan, Charlie Sirkus 3D, Grisan Circuit, Misi Pulau).
- Local-only results: 8 entries are not yet integrated with the authoritative points/Hall of Fame result ledger.
- Lounge room shortcut: 4 entries currently expose `roomHref`. This is not all games.
- Hall of Fame coverage follows authoritative result ingestion; games with `local-only` result policy cannot be claimed as fully integrated.
- The existing HTML result bridge accepts a bounded set of up to five answer indexes. A game needs an actual result-reporting adapter and a matching server game/session registry before its score can be included. Merely adding a catalogue entry does not integrate points.

## Room architecture
- The current room creation SQL allowlist explicitly includes only `grisan-circuit`, `misi-pulau`, `dikejar-macan`, and `charlie-sirkus-3d`.
- Adding a room shortcut alone is insufficient: the room picker, server allowlist, shared-start behavior, result session, and game-specific interaction model must all agree.
- Local turn-based games (e.g. Monopoly) must not be labelled online multiplayer without a real authoritative turn protocol. Solo/local play must remain available.

## Safety and compatibility boundary
- This batch does not import or enable combat-oriented Aethelgard 3D or Legenda Pecahan 3D gameplay. A separate non-combat exploration/learning adaptation may be considered, but combat encounters, attacks, damage, weapons, and combat progression are not brought into the child-facing game platform.
- No existing safe game source or legacy route is deleted.
- No database migration or room protocol expansion is included in this audit batch.

## Code changes and tests
- Removed the near-duplicate Kotak V1 card from the shared catalogue and renamed the remaining canonical card to `Kotak Ilmu Racing 3D`. Both HTML files remain available; the V2 route is the canonical Hub destination.
- Added `scripts/game-integration-coverage.test.mjs` and included it in `test:games`. It checks the Kotak canonical entry, catalogue/result/room coverage counts, and that combat-oriented source files are not accidentally exposed.
- CI is pending. Required gates: full regression tests, Content Pack tests/validation, TypeScript, and production build.
- No deployment is claimed until the checks pass.

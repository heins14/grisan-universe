# Batch #186 — Lounge joystick, wider island, and UploadGame inventory

Date: 2027-01-01

## Lounge world adjustments

- Enlarged the active-room island platform from a 12.8-unit base radius to 17 units, expanded the walkable bounds, and spaced the remote avatar ring farther apart.
- Moved the turquoise portal to the outer-right rear of the plaza and the companion portal to the outer-left rear. The entry-distance checks now use the same portal coordinate constant so visual and interaction positions cannot drift apart.
- Increased camera distance and height to keep the wider island in frame.
- Enlarged the Lounge touch joystick, raised its stacking order, and placed it at the lower-left thumb area with safe-area spacing on mobile. Pointer capture and keyboard fallback remain in place.
- Widened the Lounge discovery island and moved the welcome arch to the far-right edge to clear the central view of the world.

## UploadGame inventory

Source directory: `UploadGame/` on `main`.

| Source file | Initial classification | Integration note |
|---|---|---|
| `kotak_ilmu_racing_3d.html` | Safe educational kart racer | Similar root-level Kotak Ilmu Racing file exists; preserve both as clearly named editions rather than overwrite. |
| `legenda_pecahan_3d (1).html` | Safe 3D fraction adventure | Has its own question-bank UI and a local multiplayer/start-screen concept; adapt the question source and room protocol before enabling shared rooms. |
| `monopoli_edukasi_3d_petualangan_ilmu_kelas_6.html` | Safe educational board game | Add as a separate game; turn-based room state needs a deliberate protocol, not just a shared iframe. |
| `tarik_tambang_3d_lomba_cerdas.html` | Safe team quiz game | A Tarik Tambang game is already in the catalogue; retain this source as a separately named Version 2 after checking its mechanics and assets. |
| `ular_pecahan_fraction_io.html` | Safe fraction snake game | Different presentation/game loop from the current Serpentine 3D; keep as a distinct game unless later review confirms it is a true duplicate. |
| `aethelgard_edu_rpg_3d_roblox_style_mobile.html` | RPG combat-oriented | Not imported or enabled as gameplay. |
| `test` | One-byte file | Not treated as a game until its purpose is identified. |

## Integration architecture

- Keep the source HTML game files intact as the visual/flow reference.
- Add each eligible game through the existing Hub catalogue and static game route only after its standalone flow is checked.
- Reuse the current Universe result bridge where a game can report a bounded score/answer summary at round completion; do not add per-question Supabase writes.
- Bank-soal selection should be optional: existing built-in questions remain a fallback, while a selected package is loaded once at round start and normalized into the game's own question format.
- Multiplayer is game-specific: simultaneous/relay games can use a shared room start and bounded result submissions; turn-based Monopoly requires turn ownership, reconnect rules, and an authoritative move/turn record. Do not mark a game as multiplayer-ready until its protocol and tests exist.

## Verification

- Automated regression assertions were extended for island dimensions, player bounds, portal placement, and joystick pointer capture.
- GitHub Actions CI is the required next verification gate for this branch.
- Real touchscreen/WebGL verification remains pending; code tests cannot prove physical-device ergonomics or GPU frame rate.


# Batch #186 — Lounge joystick, wider island, and UploadGame inventory

Date: 2027-01-01

## Lounge world adjustments
- Enlarged the active-room island platform from a 12.8-unit base radius to 17 units, expanded walkable bounds, and spaced the remote avatar ring farther apart.
- Moved the turquoise portal to the outer-right rear of the plaza and the companion portal to the outer-left rear. Entry-distance checks use the same portal coordinate constant.
- Increased camera distance and height to keep the wider island in frame.
- Enlarged the Lounge touch joystick, raised its stacking order, and placed it at the lower-left thumb area with safe-area spacing on mobile. Pointer capture and keyboard fallback remain.
- Widened the Lounge discovery island and moved the welcome arch to the far-right edge to clear the central view.

## UploadGame inventory
Source directory: UploadGame/ on main.

| Source file | Classification | Integration note |
|---|---|---|
| kotak_ilmu_racing_3d.html | Safe educational kart racer | Imported as Kotak Ilmu Racing 3D — Versi 2 in Batch #188; root-level original retained unchanged. |
| legenda_pecahan_3d (1).html | Combat-oriented arena/RPG | Excluded from gameplay import. Fraction learning content may be reconsidered only as a separate non-combat activity. |
| monopoli_edukasi_3d_petualangan_ilmu_kelas_6.html | Safe educational board game | Added to Hub as standalone; local turn-taking is not online multiplayer. |
| tarik_tambang_3d_lomba_cerdas.html | Safe team quiz game | Imported as Tarik Tambang 3D — Versi 2 in Batch #189; existing game retained unchanged. |
| ular_pecahan_fraction_io.html | Safe fraction arcade snake game | Imported as Ular Pecahan — Fraction.io; distinct 2D canvas arena and joystick loop, not a replacement for Serpentine 3D. |
| aethelgard_edu_rpg_3d_roblox_style_mobile.html | Combat-oriented RPG | Not imported or enabled as gameplay. |
| test | One-byte file | Not treated as a game until its purpose is identified. |

## Integration architecture
- Keep source HTML files intact as visual/flow references.
- Add eligible games through the existing Hub catalogue and static game route only after their standalone flow is checked.
- Reuse the current Universe result bridge where a game can report a bounded score/answer summary at round completion; do not add per-question Supabase writes.
- Bank-soal selection should be optional: existing built-in questions remain a fallback, while a selected package is loaded once at round start and normalized into the game's own question format.
- Multiplayer is game-specific: simultaneous/relay games can use shared room start and bounded result submissions; turn-based Monopoly requires turn ownership, reconnect rules, and authoritative move/turn record. Do not mark multiplayer-ready until protocol and tests exist.

## Verification
- Automated regression assertions were extended for island dimensions, player bounds, portal placement, and joystick pointer capture.
- GitHub Actions CI is the required verification gate for follow-up branches.
- Real touchscreen/WebGL verification remains pending; code tests cannot prove physical-device ergonomics or GPU frame rate.

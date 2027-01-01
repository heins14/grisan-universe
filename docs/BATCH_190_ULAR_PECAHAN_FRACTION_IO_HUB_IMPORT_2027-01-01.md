# Batch #190 — Ular Pecahan Fraction.io Hub Import

Date: 2027-01-01

## Scope
- Import UploadGame/ular_pecahan_fraction_io.html to public/games/ular-pecahan-fraction-io.html.
- Register as a separate 2D canvas game, not a replacement for the existing 3D Serpentine game.
- Preserve fraction tile collection, 16-question fraction bank, AI snake arena, orb score/growth, 2X growth and ghost abilities, keyboard, touch joystick, boost, sound mute, hint toggle, game-over and replay.
- Correct mathematically duplicate/equivalent distractors across the built-in bank, including distractors that duplicated the answer tile itself; each question now has four distinct wrong options and exactly one correct tile answer.
- Escape math content and leaderboard player names before HTML insertion; sanitize player names.
- Add touchcancel recovery to joystick and boost, and clear held controls on game over, replay, and window blur.

## Integration boundary
- Solo versus local AI only; no online multiplayer, room protocol, server score recording or dynamic Grisan/TKA question packages.
- Built-in 16-question bank remains the active fallback. Future bank adapter must normalize fraction strings and preserve the selected package snapshot for the whole round.
- Existing Serpentine 3D is not modified.

## Regression coverage
- Full inline script parse, unique DOM IDs and DOM reference checks.
- Mathematical validation of all question answers, distinct distractors, and no distractor equivalent to the correct answer.
- Correct/wrong answer scoring and question progression.
- Arena start, AI bot lifecycle, game over, replay, joystick, keyboard, boost, and focus-loss recovery.
- HTML escaping and player-name sanitization.
- Catalogue capability flags and test:games registration.

## Follow-up audit and verified release
- Original import PR #196 added Fraction.io to the Hub. Follow-up PR #198 corrected the 16-question bank and hardened user input/control lifecycle.
- PR #198 CI run #1424: 466 tests passed, 0 failed; Content Pack tests, validation, TypeScript and production build passed.
- Main CI run #1425: 466 tests passed, 0 failed; all CI gates passed.
- Code Archive run #1992: artifact `18393511756`, 1,285,978 bytes, SHA-256 `012a06559505bdf78ee9746902cdd6d095dbf06bc5b6126be218ca9db4cb6597`.
- Production deployment `dpl_4tC5b8XjSsY8vJC51HUY7RyUCDEp` reached READY for main commit `b6d8efcdddc6fc2375a6649b2ee4b0645892a090` and carries the `mini-universe.vercel.app` alias.

## Physical-device QA pending
- Touch joystick ergonomics, boost hold across browser/app switching, viewport fit, canvas performance and audio policy still need real-device testing.

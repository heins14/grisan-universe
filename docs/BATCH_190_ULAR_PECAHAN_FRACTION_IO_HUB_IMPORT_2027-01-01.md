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

## Physical-device QA pending
- Touch joystick ergonomics, boost hold across browser/app switching, viewport fit, canvas performance and audio policy still need real-device testing.

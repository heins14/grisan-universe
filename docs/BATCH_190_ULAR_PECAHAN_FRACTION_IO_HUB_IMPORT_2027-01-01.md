# Batch #190 — Ular Pecahan Fraction.io Hub Import

Date: 2027-01-01

## Scope
- Import `UploadGame/ular_pecahan_fraction_io.html` as `public/games/ular-pecahan-fraction-io.html` and register it in the shared Hub Game / Jelajah Universe catalogue.
- Preserve the original canvas arcade presentation, arena, five AI snakes, joystick/keyboard steering, boost, 2X Grow and Ghost power-ups, sixteen fraction questions, correct-answer tiles, score, and replay flow.
- Keep it as a distinct local solo arcade game; do not replace Serpentine 3D or claim online multiplayer.
- Correct equivalent fraction distractors and ensure no incorrect tile is mathematically equivalent to the correct answer.
- Escape user-provided player names and math content before HTML insertion.
- Sanitize the player name and clear held input/joystick/boost state when a new match starts or the browser loses focus, including touch cancellation.

## Boundaries
- Local solo versus AI only. The game does not yet have a room protocol or server result bridge.
- The built-in 16-question bank remains active; dynamic Grisan/TKA package loading is deferred.
- No Supabase writes or external request loops were introduced.
- Original UploadGame source and existing Serpentine 3D remain unchanged.

## Regression coverage
New file: `scripts/ular-pecahan-fraction-io.test.mjs`, included in `npm run test:games`.

Tests cover inline script syntax, unique and complete DOM IDs, all 16 question answers, distinct and non-equivalent distractors, arithmetic correctness, HTML escaping, player-name sanitization, input reset on replay, start/game-over/replay/question progression, joystick/keyboard/power-up controls, and local-only catalogue flags.

## Device QA
Real touch ergonomics, canvas frame rate and external CDN availability remain pending physical-device QA.

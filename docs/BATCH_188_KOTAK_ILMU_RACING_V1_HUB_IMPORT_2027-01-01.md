# Batch #188 — Kotak Ilmu Racing 3D Versi 1 Hub Import

Date: 2027-01-01

## Scope
- Import the UploadGame source to public/games/kotak-ilmu-racing-3d.html.
- Register as a separate "Kotak Ilmu Racing 3D — Versi 1" catalogue item.
- Preserve the already-existing "Kotak Ilmu Racing 3D — Versi 2" at its own route and do not overwrite either source.
- Preserve character selection, 3D kart race, bot racers, lap progression, coin/score HUD, multiplication quiz, nitro reward, pause/resume, touch steering, keyboard controls, audio mute, finish standings, and replay.
- Add resource disposal for the character preview and racers on replay to avoid accumulating detached Three.js geometry/materials.
- Correct an unfair random bot event: the selected bot now receives the temporary slowdown, rather than slowing the human player. Rename the bonus quiz label to neutral "Soal Bonus".

## Architecture and integration boundary
- V1 is solo standalone, local-only. It does not claim Lounge room support, online multiplayer, or server-side score recording.
- Its built-in multiplication bank remains the fallback and current active bank. Dynamic admin/TKA question packages are not connected in this import; a follow-on adapter must map a selected package snapshot once at race start and preserve the same answer snapshot for the entire race. Avoid per-question Supabase writes.
- Original UploadGame file is left untouched. Existing V2 remains a distinct catalogue entry.

## Regression coverage
- Parse complete inline runtime.
- Check unique DOM IDs and every getElementById reference.
- Validate every built-in question's prompt, explanation, four distinct choices, and answer index.
- Assert race state transitions, quiz, controls, pause, finish and replay wiring.
- Assert resource disposal and bot slowdown fairness.
- Assert catalogue separation from V2 and local-only/standalone capabilities.

## Physical-device QA still pending
- Touch steering ergonomics, mobile viewport fit, external CDN loading, WebGL frame rate, and audio autoplay policy need actual device verification. Code CI and production build are required before merge/deploy.

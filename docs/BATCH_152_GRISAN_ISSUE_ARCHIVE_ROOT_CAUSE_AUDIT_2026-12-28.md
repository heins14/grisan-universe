# Batch #152 — Grisan Universe issue archive and root-cause audit

Date: 2026-12-28
Status: Batch #152 Lounge merged to main; PR #151; final PR-head CI passed. Production deployment and real-device visual checks are tracked separately.

## User complaints preserved

### Misi Pulau
1. Checkpoint save error shows a retry message but the retry action is missing/unclear.
2. After an unanswered checkpoint is opened, other checkpoints do not open questions.
3. Reload resets the journey to the beginning after save failure.
4. User expects the checkpoint and activity flow to be reviewed end-to-end, not patched symptom-by-symptom.

### Lounge
1. Room list and Create Room are too far down and may not be visible without scrolling.
2. Game catalogue occupies the first/primary position and pushes room discovery below it.
3. User wants the room list at the top, immediately visible.
4. Game catalogue should be a collapsed dropdown by default, and its summary should show the number of available rooms.
5. Preserve the earlier Batch #141 Sunny Garden Clubhouse blueprint and the previously recorded room lifecycle requirements.

### Tantangan Ingatan 3D
1. Scene is severely overexposed/white; board and cards are difficult to read.
2. Current challenge is too difficult/unclear for a quick, accessible play session.
3. Batch #149 must remain tracked separately until its CI and release status are verified.

## Root-cause audit — Misi Pulau (main baseline)

- solo-client.tsx stores checkpoint account state through save_misi_pulau_checkpoint; failure only sets a message. The baseline has no durable complete local run snapshot.
- Activity recovery uses sessionStorage and only stores createMissionActivitySnapshot (activity stages/items), not the complete question set, player position, completed answers, or question pack.
- Initialization calls get_misi_pulau_checkpoint inside the main Promise.all; a rejected request aborts initialization before any local fallback can run.
- restore() validates only the version-2 account Checkpoint fields and reconstructs the run using createMissionRun; it cannot restore the full run or selected question pack.
- getMissionCheckpointTrigger() returns early while activeQuestionId is not null. There is no domain action in the baseline to dismiss/postpone an unanswered question, so the player remains blocked from other checkpoints.
- Wrong answers intentionally keep the same active question. This is separate from save failure and should not be conflated with it.
- Activity gates at 5-question milestones are intentional game rules and must not be bypassed by a navigation fix.
- Therefore the fix must cover the lifecycle: durable snapshot → checkpoint sync → failure state/retry → reload recovery → rehydration of active question and activity stage → checkpoint re-arming after postponement → final result save. Account sync remains authoritative for shared/account history; local storage is a device recovery copy, not a replacement score source.

## Root-cause audit — Lounge (main baseline)

- In app/lounge/room.tsx, the browser page renders the large game catalogue before the room actions and room list. The room list is structurally below the catalogue.
- The element .lounge-world-summary is a plain div, not a disclosure control; .lounge-world-portals is always rendered. Despite its name, the catalogue is not a collapsed dropdown.
- Room creation, refresh, join-by-code, game selection and room list are all present, but are positioned after the catalogue.
- The correct low-risk fix is to reorder the existing sections: room actions and room list first; game catalogue in a native collapsed details/summary disclosure after the room list. Show the live room count in the summary. Keep existing create/join actions and existing room API contracts.
- Do not create a new backend room model, add polling, or remove game catalogue functionality.
- Keep the Hall of Fame as a secondary panel; on narrow viewports it follows the room list, not before it.

## Reference requirements
- docs/LOUNGE_VISUAL_BLUEPRINT_BATCH_141_2026-12-27.md is the visual/technical source of truth.
- Preserve Sunny Garden Clubhouse visual identity, existing catalog source, 15-room cap, room lifecycle, host/member/ready semantics, chat/broadcast and Hall of Fame.
- The room-first layout is a navigation hierarchy change, not a redesign of room backend behavior.

## Regression/test plan
- Lounge: test room list and Create Room appear before game catalogue; catalogue is collapsed by default; summary displays room count; open/close works by keyboard and pointer; create/join/refresh still use existing handlers; mobile order remains room-first.
- Misi Pulau: test rejected checkpoint load with valid local recovery; save failure and retry; latest snapshot wins; reload preserves position/questions/question pack/activity state; postpone question and trigger another checkpoint; 5-question activity gates still enforce progression; finish/result retry remains intact.
- Run full game test suite, content validation, typecheck and production build. Real browser/device testing is still required for visual and offline/online behavior.

## Release state at archive time
- Batch #148 Misi Pulau camera: previously confirmed Production deployment READY.
- Batch #149 Tantangan Ingatan 3D: separate PR, not treated as production until CI/deploy evidence.
- Batch #151 Misi Pulau local resume/checkpoint: separate in-progress PR; not yet merged or deployed at archive time.
- Batch #152: audit archive created before runtime changes.

## Implementation and CI update — 2026-12-28

- Lounge room actions and room list now precede the game catalogue.
- The catalogue uses a native collapsed `details/summary` disclosure and its summary displays the current room count plus game count.
- Existing create, join-by-code, refresh, room selection and launch handlers remain in place.
- Regression test `scripts/lounge-game-discovery.test.mjs` covers room-first order, collapsed disclosure, counts and retained actions.
- GitHub Actions run #1276 (run ID `52236519685`) completed successfully for final PR #151 head `e32b22845b38bee4c06ef6a0b7d06e1a716da7ec`: Content Pack tests, game/regression tests, content validation, TypeScript check and production build passed.
- This is code/CI validation only. Browser layout and real-device visual checks remain outstanding. No Preview or Production deployment was made.
- Misi Pulau and Tantangan Ingatan remain separate tracked workstreams; their findings above are intentionally preserved and must not be considered closed by the Lounge change.

## Merge and archive update — 2026-12-28

- PR #151 (Batch #152 Lounge) was squash-merged into `main` as commit `8284d8ac776b25d97559948feb79cb3dcac7bc71`.
- PR #150 (Batch #151 Misi Pulau) was then squash-merged into `main` as commit `eedc5eec5cdaa9e1724039441bbc39240d2417ab`.
- PR #149 (Batch #149 Tantangan Ingatan 3D) was squash-merged as commit `d9edbdf9f935e26cd32884418afddd646ed7521d`.
- PR-head CI evidence: Batch #149 run #1264 passed; Batch #152 run #1276 passed; Batch #151 run #1278 passed. Each included Content Pack tests, game/regression tests, content validation, TypeScript, and production build.
- The Lounge code archive for commit `8284d8ac776b25d97559948feb79cb3dcac7bc71` was generated as artifact `18027265990`, size 926,530 bytes, SHA-256 `13942913cb9e861dfc9b7300def11fc60e15352f791be746d572c47494706f87`.
- Post-merge CI run #1281 and code archive run #1829 were queued for commit `eedc5eec5cdaa9e1724039441bbc39240d2417ab` when this update was prepared.
- No real-device browser E2E is claimed. Production status must be verified independently; merging to main is not itself evidence that Vercel deployment is READY.

## Final verification — 2026-12-28

- Post-merge main CI run #1281 (run ID `52237570926`) passed all configured tests, content validation, TypeScript, and production build on the combined Misi Pulau + Lounge + Tantangan Ingatan code at commit `eedc5eec5cdaa9e1724039441bbc39240d2417ab`.
- Final documentation snapshot archive run #1832 (run ID `52237611865`) produced artifact `18027430220`, 930,712 bytes, SHA-256 `6da06049928cb750ffbf103093593a7fef76cd5cd2a27a3e8353a3a988ee38ff`.
- A Vercel production deployment lookup filtered to commit `eedc5eec5cdaa9e1724039441bbc39240d2417ab` returned no matching deployment at the time of this check. Deployment is therefore not marked complete.
- Browser/device visual checks and real offline/online reload tests remain outstanding and are explicitly not claimed.

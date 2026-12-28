# Batch #151 — Misi Pulau: local resume, checkpoint retry, and question dismissal

## Reported symptoms
- The UI displayed a retry message when account checkpoint saving failed, but the retry action was unclear or unavailable.
- After opening an unanswered checkpoint, the player could not move on to another checkpoint.
- Reloading the page reset the journey when the account save had failed.

## Changes
- Before each account checkpoint RPC, save a complete local solo-run snapshot to localStorage, including current position, completed questions, wrong-answer count, activity progress, and the active question pack.
- On startup, restore a validated local snapshot if the account checkpoint is missing, failed to load, or is behind the local progress.
- Retry account checkpoint saving using the latest run from the live ref after waiting for any in-flight save, avoiding a stale queued snapshot overwriting newer progress.
- Clarify the error and action text to "Checkpoint akun belum tersimpan" and "COBA SIMPAN LAGI".
- Save local progress after each answered question and each activity step; no per-frame browser storage writes.
- Add "JELAJAH DULU" to close an unanswered question. The player can leave the checkpoint and approach another one; the dismissed checkpoint can be re-triggered after leaving its radius.
- Keep the postpone action optional in the shared game view so the multiplayer client contract remains compatible.

## Data and service behavior
- Local snapshot is a recovery copy, not an authoritative score record.
- Supabase checkpoint RPC remains the account sync path; retry continues to use the existing RPC.
- No new tables, migrations, Edge Functions, polling, or additional backend services.

## Tests
- Add coverage for postponing an unanswered question, leaving its trigger radius, and triggering a different checkpoint.
- Add source-level checks for local recovery, fallback when account checkpoint loading fails, latest-state retry, and visible retry wording.
- Full CI gate passed on PR head: GitHub Actions run #1278 (run ID `52236580403`), including Content Pack tests, game/regression tests, Content Pack validation, TypeScript check, and production build.

## Limitations
- Browser reload persistence is covered by implementation and code tests; actual offline/online browser E2E and real-device checks remain outstanding.

## Follow-up code audit — 2026-12-28

The first full CI attempt on the PR merge commit exposed a TypeScript declaration gap: the runtime exported `dismissMissionQuestion`, but `misi-pulau-free-roam.d.mts` did not declare it. The same audit also found that the local snapshot validator assumed every question had a numeric `answer`, which would reject a valid TKA multiple-choice question pack that stores `answerIndex` and `options`.

Follow-up corrections:
- Declare `dismissMissionQuestion` in the module's TypeScript declaration.
- Validate local snapshot question records by source: built-in arithmetic questions require a bounded numeric answer; TKA questions require a valid options array, answer index, and UUID source question ID.
- Add a regression test ensuring the local restore validator preserves TKA questions and rejects malformed answer keys.

The original CI run had 363/363 game tests passing and Content Pack tests/validation passing; TypeScript failed on the missing declaration, so the production build was skipped. The corrected branch passed a complete CI run #1278 before merge. No deployment is claimed by this follow-up.

- A further lifecycle review found that initialization could fetch and attach a fresh question pack after restoring a local run. That could replace the exact pack associated with saved progress. Initialization now keeps an already-restored `questionPackageId` and only fetches a pack when the restored run has none; a regression test protects this identity.

## Merge and release verification — 2026-12-28

- PR #150 (Batch #151) was squash-merged into `main` as commit `eedc5eec5cdaa9e1724039441bbc39240d2417ab`.
- CI run #1278 on the final PR head passed all configured gates: Content Pack tests, game/core/room regression tests, Content Pack validation, TypeScript, and production build.
- A fresh post-merge CI run #1281 and Code Archive run #1829 were queued for the resulting `main` commit. Their final outcomes must be recorded after completion.
- Code-level coverage protects local snapshot recovery, checkpoint load rejection fallback, latest-state retry, postpone/re-arm behavior, TKA question validation, and restored question-pack identity.
- Real browser reload/offline-online and physical-device testing remain outstanding; no visual/device E2E is claimed.

## Post-merge CI and code archive — 2026-12-28

- Post-merge main CI run #1281 (run ID `52237570926`) completed successfully on merge commit `eedc5eec5cdaa9e1724039441bbc39240d2417ab`. Content Pack tests, game/core/room regression tests, Content Pack validation, TypeScript check, and production build all passed.
- Code archive for the same merge commit: artifact `18026362127`, 929,962 bytes, SHA-256 `3ef4704e43df55d1e85670108ad9555c39ed0913b3f2808792008aecd0bd7423`.
- Vercel production lookup for this commit returned no matching deployment at verification time. Merge and CI success are not represented as production deployment success.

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
- Full CI remains the gate for game tests, content validation, typecheck, and production build.

## Limitations
- Browser reload persistence is covered by implementation and code tests; actual offline/online browser E2E and real-device checks remain outstanding.

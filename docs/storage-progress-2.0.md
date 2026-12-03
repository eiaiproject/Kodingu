# Storage & Progress Reliability 2.0

Baseline: 45b88b1e6e9a908d1ffe657661beaf72fce50408 (PR #35). Preserve all course, lesson, challenge and project IDs, XP awards, routes, local-only architecture and existing storage keys. The progress schema and backup format remain version 2.

## Audit and implemented work

| Area | Finding and implementation |
| --- | --- |
| Pending writes | A failed write retained memory work, but a later save could replace an externally changed or deleted record. Keep the exact last observed raw revision, compare before automatic writes and preserve pending memory on conflict. Initially unreadable slots retain the PR #35 empty-slot recovery rule. |
| Cross-tab UI | The shared header did not refresh for learning-data storage events. Refresh header totals and resume action; the Progress page also refreshes on in-document progress events. Full live synchronization of every lesson stage and project UI is not claimed. |
| Restore | The old path wrote profile and removed recovery before attempting to save progress. Validate first, compare progress/profile/recovery revisions captured before confirmation, commit progress first, preserve existing recovery and report a partial profile update. A failed progress write retains prior saved and pending data. |
| Corrupt records | Valid JSON that is not an object was treated as empty progress. Preserve it using the same recovery contract as malformed JSON. |
| Session project reviews | Clear in-memory source-bound reviews after successful restore or explicit reset in the current tab. A review is not transferable proof of the current source. |
| Backup | Existing progress-only JSON and 1 MiB import limit remain; drafts require separate downloads. Recovery text is evidence, not a second importable progress record. Conflicting versions must be backed up separately. |
| Migration / XP | Keep the existing v0/v1 normalization, v2 canonical known-completion XP, strict import handling and future-version protection. Historical aggregate-only XP migration policy is unchanged; a separate owner decision is needed before changing its semantics. |
| Draft conflicts | Existing workspace revision guard, read-failure handling, reset and download recovery are retained. No schema change or draft auto-merge. |

## Explicit limits and acceptance gates

The compare-before-write guard is optimistic: localStorage has no atomic compare-and-swap or multi-key transaction. It does not eliminate the race between a successful comparison and the write, ABA changes, simultaneous writers, or old tabs with older application code. It intentionally does not merge conflicting progress or resurrect progress after a detected deletion. Close other tabs before restore/delete; back up both versions if a conflict is reported. A failed profile write after successful progress restore is a partial restore, not an atomic rollback. New recovery evidence may be preserved before a failed restore of a corrupt record.

- S01: all existing IDs, XP awards, routes, storage keys and schema remain unchanged.
- S02: existing migration/import, progress integrity, reset, recovery and draft tests must pass.
- S03: two real same-origin tabs verify header refresh, quota-failure memory retention, newer revision protection and deletion protection.
- S04: restore tests verify failed progress write, stale revision rejection and explicit partial profile outcome; existing confirmation/restore tests must pass.
- S05: malformed JSON and non-object JSON recovery, future schema and occupied recovery-slot regressions must pass.
- S06: full final-head Chromium verification, assessment corpus, lint, UI audit, dependency/security checks and Firefox/WebKit smoke. Test results pending, not claimed.
- S07 (open): full cross-tab concurrency and physical-browser quota/eviction matrix, interrupted multi-key restore/delete and draft review across tabs, legacy aggregate-only XP decision, oversized recovery export and optional complete draft backup design. No hard transactional guarantee.

Cache shell v69 is required for the runtime and privacy copy changes. Local checkout was blocked by GitHub DNS resolution. No merge, deployment, production settings change or residual security risk acceptance is implied.

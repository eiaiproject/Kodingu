# Storage & Progress Reliability 2.1 — closure pass

Baseline: ef10c2949e8db5d066cbc4affbbae8d704b66db2. Static local-first architecture, existing keys and progress schema v2 retained. Cache v71. No runtime dependency or build step.

| Gate | Implementation and evidence |
| --- | --- |
| SP-01 concurrent writers | Compare-before-write remains optimistic. Sticky conflict on observed revisions (including delivered intervening storage events) prevents a later accidental overwrite after a detected conflict. No atomic CAS, protection against unobserved ABA, or guarantee for simultaneous writers/older tabs. |
| SP-02 interrupted restore/delete | Keep 2.0 progress-first restore and explicit profile warning. Delete snapshots progress, profile, recovery, last visit and drafts before confirmation, checks each key and stops on failure; progress is deleted last. Report partial removal. No multi-key atomicity or crash journal. |
| SP-03 legacy XP | Retain historical aggregate display on legacy read. Before first canonical automatic save, preserve the original raw record in the recovery slot and derive XP from known completions. If preservation fails, keep pending work rather than overwriting the source. Imports derive XP. |
| SP-04 recovery and backup limits | Separate recovery evidence includes distinct current and stored recovery records, including malformed legacy raw text. Progress downloads omit oversized embedded recovery and direct the learner to the separate evidence download; the restorable file stays within the 1 MiB limit. Evidence is not an importable backup. |
| SP-05 draft transfer | Separate v1 draft JSON, 16 MiB limit, allowed draft namespaces and safe IDs, duplicate rejection, validation before writing, missing-only restore and explicit counts. Empty drafts are preserved. Saved records only, not unsaved editor memory. No overwrite or auto-merge. |
| SP-06 project review | Opaque local review epoch in the stored progress envelope marks restores; ordinary writes retain it. Observed restore/delete invalidates unfinished reviews without treating ordinary checklist writes in another tab as review evidence. Portable progress excludes the epoch. |
| SP-07 quota/eviction | Regression fixtures cover partial draft import and deletion under simulated quota/security failures; existing blocked reads, future schema, collision and write failure checks retained. Physical-device eviction and true storage exhaustion are not verified. |
| SP-08 verification | Added closure, two-tab review and download/restore fixtures. Updated UI control contract to reflect the added controls. Full final-head lint, Verify, assessment, UI audit, browser smoke and security scans required. |

## Remaining risks

localStorage is not transactional. The check-to-write race remains for progress, draft import, restore and deletion, and a crash can interrupt multi-key changes. Close other tabs before destructive actions; keep backups separately. The 16 MiB draft limit is a bounded transfer format, not a quota guarantee. Oversized draft sets and unsaved source require individual editor downloads. Recovery evidence is not automatically restored. Existing raw recovery slot collision may still block automatic saves until explicit recovery/deletion. A browser may block a download; verify the downloaded file before deleting. Do not claim full concurrency, real-device quota/eviction, production deployment, or security risk acceptance.

CI pending. Local checkout failed because GitHub DNS resolution was unavailable. No independent full browser test run or production change is claimed.

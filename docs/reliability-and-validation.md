# Reliability and validation follow-up

Baseline: 56bc5f72918e4fd431379e6b7e1607f152d59819 (PR #34). Scope: targeted reliability fixes and evidence requirements, not a blanket architecture or security acceptance.

## Implemented in this change

- Keep unknown or newer-version progress records out of automatic writes. Retain new work in memory, report the storage limitation, and recover when an empty slot can be read. A validated explicit restore can replace a readable slot; deletion remains explicit. Do not overwrite a second distinct corrupt record when the recovery slot is occupied.
- Bound cache inspection of stalled bodies to five seconds and direct shell/migration fetches to 15 seconds. This is not a hard network, memory or total cache quota. Preserve original online responses and the existing MIME, byte and eligibility policy. Cache v68.
- Check the full expected CSP directive/source set, reject duplicates, check selected route MIME and exact permission tokens, and run local positive and negative header fixtures in CI. Production checks remain owner-run.

## Remaining acceptance gates

| Area | Evidence needed | Status |
| --- | --- | --- |
| P0 execution containment | Owner architecture decision: retain explicitly documented local availability risk or design a separately isolated execution environment. Test hard limits independently. | Open; not accepted |
| P0 production security | Run verify:headers on the deployed revision; review CDN errors/redirects, governance, branch protection, alert visibility, hosting retention and rollback with authorized owner access. | Open |
| P1 progress durability | New regressions for unknown reads, empty-slot recovery, future schema and recovery collision; independent quota, cross-tab and interrupted restore audit. Backup continues to exclude drafts. | Partial; CI pending |
| P1 offline lifecycle | Stalled body fixture; real browser upgrade/rollback, quota, slow and aborted response matrix, and physical offline/device tests. | Partial; CI pending |
| P1 accessibility | Keyboard-only and screen-reader tasks on real browsers/devices; mobile IME, touch, zoom and reduced motion; record actual barriers and remediation. | Open |
| P2 pedagogy | Independent learner task sessions and transfer tasks; expand independently labeled valid and invalid assessment fixtures based on observed failures. | Open |
| P2 maintainability | Measure coupling and change hotspots; extract only cohesive tested boundaries if needed. No speculative framework migration. | Open |

Baseline evidence: 1,357 functional checks and 413 labeled fixtures on Chromium, Firefox and WebKit (GitHub Actions run 46850650915). Six DOM nontermination probes required external watchdog termination. A green CI run is not risk acceptance.

## Review and verification

Run lint, verify, verify:assessment, audit:ui, audit:deps, smoke:browsers, verify:cache-security and node scripts/verify-header-policy.mjs. Compare actual final-head logs to baseline; do not weaken gates. The local checkout was unavailable because GitHub DNS resolution failed, so independent full-suite execution is pending. No production deployment, governance change or risk acceptance is implied by this PR.

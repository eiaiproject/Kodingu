# Editor & Execution Engine 2.1 — Runtime Reliability Closure

Baseline: bd6be9b2fef56660ae735afb287060981471d7ad (PR #31).
The 2.0 capability contract remains authoritative except for the explicit refinements here. This is an implementation ledger, not a claim of successful execution before CI completes.

| Package | Implementation and verification scope |
|---|---|
| EE-FIX-01 | Disposable browser probes for DOM-dependent and event-handler nontermination in Chromium, Firefox and WebKit. Distinguish observed entry marker, runner error and external watchdog expiry. No hard CPU isolation claim. |
| EE-FIX-02 | Guarded exported and shell Run entry, abortable shell/input listeners, idempotent disposal, obsolete visible navigation cancellation. Test active runner, connected preview load and exported Run during Check. |
| EE-FIX-03 | Recover an initially unreadable storage slot only when empty or equal to current source. Unknown nonempty drafts are never overwritten; retain editor text and download/reload guidance. No new schema or cross-tab atomicity claim. |
| EE-FIX-04 | Bound observation records; overflow interrupts rather than truncating into a pass. Explicit observation/intervention fixtures for all five modes, microtask and authored rejection tests, bounded error messages. |
| EE-FIX-05 | Measure 128 Ki code-unit source, 1,000-node DOM and multi-width CSS in addition to existing repeated-run samples. CI fixture timings are not physical-device benchmarks. |
| EE-FIX-06 | This ledger and actual final-head CI logs, existing strict assessment/standalone suites. Final acceptance requires reading actual results. |

## Residual containment contract

Worker preflight is heuristic. A synchronous DOM job can block its event loop; parent timers and frame removal are not hard CPU quotas. The DOM probes run ONLY in disposable test processes. Watchdog expiry characterizes a residual risk, not a successful production containment test. An entry marker is evidence only when observed. Unexpected acceptance or child startup failure fails characterization. No production code executes these fixtures automatically. Hard isolation requires a separate owner architecture decision.

Maintain local-first classic-script snapshots, zero runtime dependencies, no unrestricted live preview, no automatic execution of restored learner code, unchanged host CSP and sandbox grants. Preserve all baseline IDs, XP and learner storage keys.

Run remains a snapshot, not a universal async wait. Immediate microtasks and explicit authored async predicates are supported; arbitrary delayed callbacks, intervals, network completion and late rejections are not guaranteed. Observation tests preserve notes/map outputs; storage and Number interventions intentionally differ. The limit is 2,048 records per collection, not a heap quota; WeakSets and object references may retain data. Browser-reported source locations only.

## Acceptance evidence

| Gate | Required evidence |
|---|---|
| E01 | All 70 lessons, 6 challenges, 4 projects, IDs, XP and routes preserved. |
| E02 | Worker loop passes; DOM probes characterized. Hard DOM containment remains an explicit owner risk decision. |
| E03–E05 | Guarded entries, bounded loading, cancellation and disposal regressions. |
| E06–E07 | Sandbox/CSP preserved; full network/resource/redirect audit deferred to Security & Privacy. |
| E08–E09 | Existing project/CSS fidelity, microtask and authored async regression. |
| E10–E12 | Strict envelopes, bounded records and diagnostics, explicit observation modes. |
| E13 | 426 checks and 413 baseline fixtures, no regression. |
| E14 | Failed-read recovery, unknown revision protection and existing draft/editor tests. |
| E15 | Fixture performance evidence; no representative physical-device claim. |
| E16 | Three engines and existing offline regression; full cache update audit separate. |
| E17 | Green final-head CI and honest evidence review. |

Run lint, verify, verify:assessment, audit:ui, audit:deps, smoke:browsers, supervised measurements and DOM probes. Compare 1,345 baseline assertions and 413 fixtures with actual logs. Full adversarial security, physical-device IME/accessibility, heap profiling and independent learner validation remain separate. No automatic merge or deploy.

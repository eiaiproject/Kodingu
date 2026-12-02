# Editor & Execution Engine 2.0 — implementation and review contract

Baseline: 1e8b0ab4f54906082913b2cdeddf5f30092ba10e (Projects & Challenges 2.1).
Preserve 70 lessons, 6 challenges, 4 projects, 426 checks, 413 labeled assessment fixtures,
historical XP, drafts, local certificates, native editor, static hosting and zero runtime dependencies.

## Execution capabilities

- Run and Check use immutable source strings. A superseded preview/check is invalidated; abort
  signals reach frame waits, the preflight orchestration and interruptible DOM runs.
  Shared preflight/media fetches have deadlines; superseding a request does not necessarily
  stop shared fetch work immediately. Check uses up to three fresh DOM frames per batch.
- The worker preflight is a heuristic with a fake DOM, not a proof of termination or safety.
  Worker execution deadline 4 s; preflight frame/source deadlines 6 s; DOM frame internal
  deadline 4 s and parent deadline 10 s; document load deadline 4 s. These are per-stage
  timers, not hard end-to-end wall-clock bounds. An arbitrary synchronous DOM job can
  block its event loop; frame removal and timers are not universal CPU termination.
  Hard isolation requires a separate owner architecture decision. Do not claim this gate passed.
- Source budget: 512 Ki UTF-16 code units for preflight source (including authored probes).
  Result/project snapshot budget: 2 Mi code units, enforced after serialization, not a
  process memory quota. Learners can still download source. History has 100 entries
  and a 2 Mi code-unit per-stack target retaining at least the newest undo.
- JavaScript Run executes classic scripts and displays a static snapshot after an immediate
  task boundary. It does not wait for arbitrary timers, recurring tasks, network activity,
  late promises or native interactions. Authored async predicates explicitly await their
  supported scenarios. Pending checks interrupt rather than pass.
- Project Run preserves parsed document title, language, body attributes, styles and JSON/
  JSON-LD data blocks. Inline classic scripts are executed after parsing in source order
  as concatenated code at a fixed 1024x768 execution viewport; this is not native parser-time
  execution. External scripts and nonclassic executable types are reported as unsupported.
  Base/link/http-equiv navigation/policy elements are omitted from the execution profile.
  Standalone downloads are unchanged and run outside Kodingu's sandbox.
- CSS preview and checking share a standards-mode fixture with the learner stylesheet,
  without the HTML teaching typography reset. HTML checks still inspect raw markup while
  HTML/JS teaching previews intentionally add readable styling. Responsive checks use their
  explicit viewport widths. Native hover, focus-visible and reduced-motion behavior is
  tested in development browser scenarios, not simulated as universal learner-check evidence.
- Snapshot captures DOM/attributes plus ordinary live form values, checked and selected states.
  It does not retain event handlers, focus, scroll, canvas pixels or storage. Password/file
  values are not copied from live properties. Temporary storage is not durable site storage.
- Console captures up to 100 Run entries, 512 code units each; primitive values are displayed,
  objects/functions are summarized without traversing arbitrary properties. Text-only UI.
  Check instrumentation remains distinct. Only browser-reported matching learner-blob
  line/column is shown; combined project script offsets are not presented as HTML line numbers.
- Runner and preflight use a restrictive additional connect-src none, form-action none,
  base-uri none and object-src none policy. Host CSP and sandbox flags are unchanged.
  Same-site resource requests permitted by inherited policy are not equivalent to arbitrary
  fetch permission. A complete request/redirect/resource audit is still required.
  Result validation is robustness, not tamper-resistant grading. Learner/evaluator share
  a realm. No anti-cheat or remote execution service is introduced.
- Active drafts detect changes to the stored value before write/delete. Conflicting code
  remains in the editor with download/reload guidance; storage is not silently overwritten.
  This is best-effort conflict detection, not an atomic multi-tab transaction. Existing
  draft keys remain unchanged; unfinished project review remains session-local.

## Verification

Run npm run lint, npm run verify, npm run verify:assessment, npm run audit:ui,
npm run smoke:browsers and npm run audit:deps. Preserve all previous checks and fixtures.
The independent Node supervisor scripts/verify-engine-supervised.mjs launches a disposable browser process under a 60-second external deadline and measures a simple repeated Run/Check fixture plus worker-loop containment. Its p50/p95 samples and remaining-frame count are evidence for that fixture only, not full curriculum/device benchmarks or production DOM termination. The new scripts/verify-engine.mjs is called by Chromium verification and Firefox/WebKit
smoke. It exercises actual module execution, bounded logs, live form snapshots, cancellation,
project CSS/data/title context, unsupported script type, CSS profile, connected preview
supersession and two-tab conflicts. Do not equate authored fixture success with universal
runtime correctness. CI results must be reported from the final head; this document
does not assert that tests passed.

## Work-package reconciliation (source implementation, pending verification)

| Package | Status / residual |
|---|---|
| EE-01 baseline | Pinned; no independent full local baseline execution |
| EE-02 termination | Existing fail-closed preflight retained; abort propagation; hard DOM CPU isolation unresolved |
| EE-03 supervised failure tests | Independent watchdog and worker-loop fixture added; DOM-specific nontermination matrix remains open |
| EE-04 coordination | Check cancels pending preview and blocks Run entry from shell |
| EE-05 frame load | Bounded load listener/deadline |
| EE-06 cancellation | Signals propagated to runner, checks, preview; shared fetch work bounded rather than immediately stopped |
| EE-07 cleanup | Check/preview invalidation, draft timer/listener cleanup; remaining shell listener/disposal review |
| EE-08 interruption | AbortError and existing strict failure distinction; full timeout taxonomy open |
| EE-09 async | Explicit snapshot/classic-script contract; arbitrary async not supported |
| EE-10 errors | Immediate task boundary and existing rejection listener; late rejection matrix open |
| EE-11 protocol | Count, IDs, boolean, snapshot/log budget validation |
| EE-12 network | Narrower runner connect policy; comprehensive network matrix open |
| EE-13 boundaries | Existing sandbox/header preserved; focus isolation review pending |
| EE-14 HTML profile | Parsed preview rather than head-tag heuristic; raw assessment preserved |
| EE-15 CSS profile | Shared builder |
| EE-16 project context | Title/styles/body/data preserved within supported classic profile |
| EE-17 script types | Explicit classic/data/unsupported distinctions |
| EE-18 snapshots | Supported live form state and documented limitations |
| EE-19 console | Bounded Run output |
| EE-20 error location | Matching blob location only; no project mapping claim |
| EE-21 instrumentation | Existing observation/intervention modes preserved; equivalence audit open |
| EE-22 assessment | Existing checks/corpus unchanged; require actual CI |
| EE-23 native states | Existing native reference tests preserved; broader matrix open |
| EE-24 draft | Best-effort conflict guard and truthful failure status |
| EE-25 diagnostic | Preserve unresolved read warning on cancel |
| EE-26 editor history | Source-size target; broader IME/selection matrix open |
| EE-27 performance | Initial limits and CI fixture samples; representative device/curriculum benchmark and resource evidence open |
| EE-28 offline | Bounded authored asset fetch/cache entries, shell cache bump; upgrade evidence pending |
| EE-29 browser matrix | New regression family in three engines; full runtime-failure matrix open |
| EE-30 acceptance | Draft review, not final sign-off |

## Acceptance gates

E01 baseline preservation, E02 nontermination, E03 coordination, E04 bounded loading,
E05 cleanup, E06 sandbox, E07 network/CSP, E08 fidelity, E09 async, E10 protocol,
E11 diagnostics, E12 instrumentation, E13 assessment compatibility, E14 draft/editor,
E15 performance, E16 browser/offline, E17 final evidence.

All require actual tests or documented residual risks. In particular E02, E07, E12,
E15 and E17 are not closed by this source change alone. Human assistive technology,
physical mobile keyboards and learner validation remain external. No merge/deployment
is authorized by this document.

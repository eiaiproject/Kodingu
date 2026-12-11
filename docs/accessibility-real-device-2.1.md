# Accessibility & Real-device Validation 2.1 — closure pass

Baseline: 8b588a47d2f965d85ba8a3b625b3cf0f52750bb6 (after PR #40 and development dependency updates). Cache v78 -> v79. Target WCAG 2.2 A/AA for Kodingu's application and authored learning materials; this is a criterion inventory and targeted engineering review, **not** a completed conformance evaluation. Reference: https://www.w3.org/TR/WCAG22/ and https://www.w3.org/WAI/WCAG22/Understanding/text-spacing .

## Workstreams

| ID | Work and evidence |
| --- | --- |
| AX-13 | Criterion inventory below maps every A/AA criterion to an evaluation task. No criterion receives a blanket pass or N/A without evidence. |
| AX-14 | Browser role/name lookup and accessibility snapshot for the destructive dialog; associated scope, finish-control instructions and project status. Real platform accessibility trees and spoken output remain manual. |
| AX-15 | Modal status stays inside the modal; prevent overlapping confirmations, fail closed when native modal unavailable, capture close result and restore focus. Editor disclosure closes on focus exit; nested shortcut disclosure closes first on Escape. Recover focus before disabling a focused finish control or hiding save recovery. |
| AX-16 | Keep modal live region mounted before messages; project review count is atomic, and identical count/preview messages do not replace their text. Existing quiz/check/save statuses retained. No claim of spoken announcement timing or duplicate-free AT output. |
| AX-17 | Preserve composition snapshot and backward selection across undo/redo; recover a missed compositionend after blur; clear timer on reset/dispose. Native IME ordering and clipboard/dictation remain manual. |
| AX-18 | Scoped text spacing fixture with all four overrides; wrapping for dialog/menu controls. Existing 320px/large-text/reflow coverage retained. Full-page text spacing, real 200%/400% zoom and OS text sizing remain open. |
| AX-19 | Preserve existing mobile target checks and native select/button alternatives to split/preview controls. Audit pointer cancellation, touch hit targets and drag alternatives on physical devices; no new gesture dependence. |
| AX-20 | Explicit forced-color pressed preview control and quiz focus boundary; prior forced-color stage focus audit retained. Actual OS high contrast and all state pairs require review. |
| AX-21 | Coalesce decorative gutter updates to one animation frame and count lines without splitting whole source on each input. This reduces allocations/work on the editing path but is not measured low-end performance evidence. |
| AX-22 | Dialog cancellation, backup, project review invalidation and finish descriptions; preserve existing quiz/completion/check rules. New cross-browser interactions are regression fixtures, not independent learner evaluations. |
| AX-23 | Manual toolkit below and existing 2.0 physical-device matrix. All device runs NOT RUN. |
| AX-24 | Add closure tests to Chromium Verify and Firefox/WebKit smoke. Recalculate seven changed release fingerprints and bump v79. Final-head CI required. |

## Criterion-level inventory

A = Level A, AA = Level AA. P = partial automated or source-review coverage exists, not a pass; M = manual evaluation required; C = applicability candidate, must confirm scope and record evidence before declaring not applicable. All results remain OPEN until actual criterion-level review. The descriptions below are evaluation tasks, not the normative text.

| Criterion | Level | Coverage | Evaluation task |
| --- | --- | --- | --- |
| 1.1.1 | A | M | Inspect meaningful images, icons, diagrams, controls and alternatives in all lessons. |
| 1.2.1 | A | C | Inventory audio-only/video-only media and equivalent alternatives. |
| 1.2.2 | A | M | Inspect prerecorded synchronized media and captions, including authored examples. |
| 1.2.3 | A | M | Check prerecorded video information and audio description or equivalent. |
| 1.2.4 | AA | C | Verify whether live synchronized media exists. |
| 1.2.5 | AA | M | Review prerecorded video for audio-described visual information. |
| 1.3.1 | A | P | Check landmarks, headings, groups, labels, tables and code instructions in accessibility tree. |
| 1.3.2 | A | M | Compare visual, DOM, reading and focus sequences across stages and layouts. |
| 1.3.3 | A | M | Check instructions do not rely on visual position, shape or sound alone. |
| 1.3.4 | AA | P | Exercise portrait and landscape including virtual keyboard. |
| 1.3.5 | AA | M | Review certificate-name and other applicable personal-information inputs. |
| 1.4.1 | A | P | Inspect quiz/check, progress, selected and error states without color. |
| 1.4.2 | A | C | Check media for automatically playing audio and controls. |
| 1.4.3 | AA | P | Review automated contrast and manually inspect unknown/background states. |
| 1.4.4 | AA | P | Real 200% text enlargement, including modal and editor controls. |
| 1.4.5 | AA | M | Inspect instructional images for text that could be rendered as text. |
| 1.4.10 | AA | P | Test 320 CSS px and 400% browser zoom; document legitimate local scroll areas. |
| 1.4.11 | AA | P | Measure control boundaries and meaningful non-text state contrast. |
| 1.4.12 | AA | P | Apply four spacing overrides globally; inspect clipping, overlap and operability. |
| 1.4.13 | AA | M | Inspect tooltips, hover/focus disclosures, dismissibility and persistence. |
| 2.1.1 | A | P | Keyboard-only complete lesson, project, challenge, backup and offline repair. |
| 2.1.2 | A | P | Tab and Shift+Tab through editor, preview, menus and modal. |
| 2.1.4 | A | M | Inventory character-only shortcuts and verify scope/disable alternatives. |
| 2.2.1 | A | M | Review time limits, runner deadlines and whether learners can recover. |
| 2.2.2 | A | M | Review automatically moving/updating content, media and status timing. |
| 2.3.1 | A | M | Inspect authored media and animations for flashing. |
| 2.4.1 | A | P | Verify skip links and bypass of repeated content. |
| 2.4.2 | A | P | Verify descriptive titles on all routes and errors. |
| 2.4.3 | A | P | Follow focus order through responsive stages and dynamically hidden controls. |
| 2.4.4 | A | P | Review link purpose and surrounding context. |
| 2.4.5 | AA | M | Review catalog, course, search/navigation paths and process exceptions. |
| 2.4.6 | AA | P | Check headings and labels describe the actual task. |
| 2.4.7 | AA | P | Inspect visible keyboard focus in light, dark and forced colors. |
| 2.4.11 | AA | P | Verify sticky bars, menus, modal and viewport changes do not fully obscure focus. |
| 2.5.1 | A | M | Inventory multi-point and path-based gestures and alternatives. |
| 2.5.2 | A | M | Check pointer down/up/cancel behavior and recovery. |
| 2.5.3 | A | P | Compare visible control labels to accessible names. |
| 2.5.4 | A | C | Verify whether motion-controlled functionality exists. |
| 2.5.7 | AA | P | Verify split/preview controls remain usable without dragging. |
| 2.5.8 | AA | P | Review target size, spacing and exceptions; keep 44px mobile design goal. |
| 3.1.1 | A | P | Verify document language. |
| 3.1.2 | AA | M | Review language changes in authored content and examples. |
| 3.2.1 | A | M | Check focus does not unexpectedly change context. |
| 3.2.2 | A | M | Review theme, selection, input and file changes for unexpected navigation. |
| 3.2.3 | AA | P | Check recurring navigation order. |
| 3.2.4 | AA | M | Compare controls with equivalent functionality across pages. |
| 3.2.6 | A | M | Inventory repeated help mechanisms and order. |
| 3.3.1 | A | P | Check quiz, code, import and storage error descriptions. |
| 3.3.2 | A | P | Review input labels and necessary instructions. |
| 3.3.3 | AA | M | Review actionable correction suggestions where available. |
| 3.3.4 | AA | P | Verify deletion/restore confirmation, scope, cancellation and data preservation. |
| 3.3.7 | A | M | Review repeat entry within a process and applicable exceptions. |
| 3.3.8 | AA | C | Confirm no authentication process or cognitive function test; record scope. |
| 4.1.2 | A | P | Inspect names, roles, values, states and relationships for dynamic controls. |
| 4.1.3 | AA | P | Listen for status feedback with actual AT; verify modal and project status. |

WCAG 2.2 removed 4.1.1 Parsing. Duplicate IDs and valid semantics remain useful engineering checks. Learner-authored code is not presumed accessible; its preview must not prevent access to the application.

## Manual validation toolkit (all NOT RUN)

Use a disposable browser profile and fictional learner data. Record release/commit, exact device and OS/browser/AT versions, viewport, zoom, text settings, input method, connection, screen reader mode, steps, expected/observed result, criterion IDs, severity, evidence reference and tester. A failing scenario is an issue, not a pass to be waived without review.

| Scenario | Steps / expected result |
| --- | --- |
| M01 complete workflow | Keyboard-only: catalog -> lesson -> Learn -> Quiz wrong/right -> Code -> run/check error/retry -> Complete. Every action reachable; focus remains visible; completion requires actual checks. |
| M02 mobile menu/disclosures | Open menu, traverse out, Escape; open More and nested shortcuts, Escape twice; rotate with focus inside. Focus returns to appropriate visible controls. |
| M03 destructive data | Create sample progress and draft; open delete; listen to title/scope; backup first; hear feedback while modal active; cancel/Escape; reopen and confirm using disposable data. Verify backup and cancel before deletion. |
| M04 native IME | Compose, commit, cancel, blur and return with CJK/accented input; select backward; undo/redo, paste, dictation; ensure text/selection and save state remain correct. |
| M05 text spacing and zoom | Apply line height 1.5, paragraph spacing 2em, letter spacing 0.12em, word spacing 0.16em; separately test actual 200% text and 400% browser zoom. No lost content or controls; local code scroll remains intentional. |
| M06 touch/pointer | On a phone and tablet, tap controls using touch exploration and coarse pointer, cancel a press, operate split/preview without dragging, rotate with virtual keyboard. |
| M07 visual states | Light/dark/system, Windows high contrast, reduced motion: selected/pressed/focused/disabled/error states distinct and focus not hidden. |
| M08 screen reader | NVDA/Firefox or Chrome, VoiceOver/Safari (desktop/iOS), TalkBack/Chrome. Hear quiz outcome, check summary, project review invalidation, save error/recovery, modal status and offline update. Record any duplicate, missing or stale speech. |
| M09 low-end device | Use representative small and large drafts (e.g. 10/100/1000 lines), cold/warm load, typing and selection, run/check, offline reload. Record median and p95 input-to-next-paint latency with browser tooling where supported, long tasks, dropped frames, memory and device conditions. Establish baseline and agree performance thresholds before acceptance; do not compare unrelated devices as if equivalent. |
| M10 recovery | Simulate offline, storage failure and cross-tab changes using disposable data; verify feedback and recovery without loss of draft or unintended completion. |
| M11 media/reading | Inspect authored readings and all media/diagrams for alternatives, captions/description, language and keyboard access. |

Use the device matrix in docs/accessibility-real-device-2.0.md. Minimum suggested physical coverage: desktop NVDA, desktop or mobile VoiceOver, Android TalkBack, hardware keyboard and native CJK IME, plus a low-end phone. No remote browser emulation is counted as physical evidence. Exit gates: run automated suites on final head, complete the criterion evaluation on representative routes and full workflows, record actual manual evidence, resolve blocking issues, and explicitly approve remaining exceptions. The existing CPU nontermination, storage transaction and production deployment gates remain separate.

## Verification and limitations

No production changes, dependency additions, generated lesson edits, XP changes, storage schema/key changes or security-policy relaxation. Seven changed release resources hashed with SHA-256 after verifying the implementation against a known vector and matching prior manifest values; full 203-entry release verification remains a CI gate. Local checkout failed due to GitHub DNS resolution, so independent lint, full UI audit and browser tests were not executed. Cross-browser tests are newly authored, not confirmed passes. Physical-device, real AT, native IME, actual browser zoom, performance measurements, and full WCAG conformance remain unverified. 

# Accessibility & Real-device Validation 2.0

Baseline: 17f12f77835efbfe46757e05ad61a41a6e7799fe (PR #39; 1,391 functional checks, 203 SHA-256 fingerprints, 413 assessment fixtures per engine). Cache v76 to v77. Target WCAG 2.2 AA for Kodingu's own learning interface; not a conformance claim or certification. Learner-authored preview content is not asserted to conform.

## Scope and acceptance gates

| ID | Findings, changes and evidence |
| --- | --- |
| AX-01 audit | Reviewed shared chrome, lesson stages, quiz, editor/history, workspace, progress dialog, stylesheet, existing accessibility/contrast/reflow tests and design/spacing rules. This is a targeted source review, not an exhaustive manual accessibility audit. |
| AX-02 semantics | Native textarea receives associated keyboard instructions; preview scrolling viewport has a named region; check summary is an atomic polite status. Preserve native radio groups, dialog, links, buttons and existing tab relationships. |
| AX-03 keyboard/focus | Mobile menu closes when focus leaves; Escape returns focus; handle focus when crossing responsive navigation and workspace breakpoints. Stage tab activation retains tab focus; history navigation recovers focus from a hidden panel. Restore focus after closing download menu and before hiding retry or disabling focused Check. |
| AX-04 screen readers | Add text describing correct quiz answer and associated editor instructions; retain named panels and status feedback. Verify programmatic semantics in browser fixtures; actual spoken output remains untested. |
| AX-05 touch | Preserve the existing 44px mobile touch-target policy. Short viewports release sticky bars; header stays positioned for its mobile menu. Existing touch-target and hit-testing checks retained. |
| AX-06 editor/IME | Track composition lifecycle in shared editor history and suppress custom indentation, undo/redo and Run/Check shortcuts during composition, including the committing key that reports isComposing false. Native Tab is not trapped. Synthetic event fixture is not evidence of actual OS keyboard/IME compatibility. |
| AX-07 contrast/themes | Restore visible stage/heading focus; use inset tab-strip outlines to avoid clipping; explicitly distinguish selected and focused tabs using forced-colors system colors. Retain existing light/dark contrast audit and add computed forced-colors focus fixture. |
| AX-08 reflow/zoom/orientation | Existing 320 CSS px and 200% default text-size tests retained. Add short viewport and landscape reflow cases, and responsive editor focus handling. Browser zoom and actual on-screen keyboard/orientation remain manual gates. |
| AX-09 feedback | Correct answer includes explicit text; check summary is atomic; focus recovery before focused controls disappear. Existing draft save failure, check error, progress and offline status tests retained. |
| AX-10 reduced motion | Preserve existing prefers-reduced-motion behavior and use non-animated focus changes. Existing reduced-motion audit retained; no new animated UI. |
| AX-11 real devices | Matrix below is a test plan, not completed device evidence. |
| AX-12 automation | New keyboard/IME/reflow regression group runs in Chromium and Firefox/WebKit smoke; forced-color focus check runs in Chromium UI audit. Refresh all five modified release hashes and bump v77. CI must pass before acceptance. |

Relevant WCAG 2.2 criteria include 1.3.1 Info and Relationships, 1.4.3 Contrast (Minimum), 1.4.4 Resize Text, 1.4.10 Reflow, 1.4.11 Non-text Contrast, 2.1.1 Keyboard, 2.1.2 No Keyboard Trap, 2.4.3 Focus Order, 2.4.7 Focus Visible, 2.4.11 Focus Not Obscured (Minimum), 2.5.8 Target Size (Minimum), 3.3.1 Error Identification, 4.1.2 Name, Role, Value and 4.1.3 Status Messages. These are traceability targets, not pass declarations. 44px touch controls remain a Kodingu design goal, not the WCAG AA minimum.

## Physical-device and assistive-technology matrix

Every row is **NOT RUN**. Record exact device, OS, browser/AT version, commit/deployment, display/text settings, steps, expected and observed result, severity, evidence location and tester. Use nonpersonal sample drafts.

| Environment | Required scenarios |
| --- | --- |
| Windows + Chrome/Firefox + NVDA | Keyboard-only menu and stages, browse/focus modes, editor instructions, quiz feedback, check failure/retry, dialog cancel and restoration, offline status, 200% zoom, forced colors |
| Windows + Edge + Narrator or JAWS where available | Repeat names/roles, focus order, status announcements and high-contrast focus |
| macOS + Safari + VoiceOver | Rotor landmarks/headings, tab navigation, code editing, preview entry/exit, dynamic statuses and dialogs |
| iPhone + Safari + VoiceOver | Portrait/landscape, large text, swipe navigation, virtual keyboard, editor controls, backup and offline repair |
| Android low-memory device + Chrome + TalkBack | Touch exploration, large font/display size, portrait/landscape, keyboard open, run/check, interrupted save, offline reload |
| iPad/tablet + Safari + hardware keyboard | Split/one-panel transitions, Tab/Shift+Tab, arrow navigation, selection and focus while rotating |
| Windows/macOS/Android/iOS with CJK IME and accented input | Compose and commit Japanese/Chinese/Korean or accented text; Enter and Ctrl/Command shortcuts must not intercept composition; verify undo, selection, autosave and draft reload |
| Low-end device with constrained network/storage | Edit, run, check and save; measure interaction latency, dropped frames, memory and storage failure; preserve draft and recover without forced reload |

Manual exit criteria: no blocking issue with navigation, completing a lesson, preserving a draft or recovering from an error in the agreed supported environments. Document known exceptions and unresolved findings; no claim of WCAG AA conformance until a full criterion-level evaluation including representative learner workflows, manual AT testing and remediation is complete. Do not infer real-device compatibility from Playwright emulation.

## Verification status and constraints

Existing curriculum, routes, XP, progress and draft keys, CSP/sandbox, static architecture, Zen minimalism and zero runtime dependencies retained. No generated lessons edited. Five fingerprinted files updated with SHA-256 and cache v77; the release check must confirm all 203 entries in CI. Local git ls-remote failed with GitHub DNS resolution. Independent lint, UI audit and browser tests were not run; final-head CI is pending. No production deployment or physical-device testing performed. Hard CPU isolation, localStorage atomicity and physical cache eviction risks remain open.

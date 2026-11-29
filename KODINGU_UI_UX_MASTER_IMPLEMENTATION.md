# Kodingu — UI/UX Redesign 2.0
## Master implementation prompt for a repository-enabled coding agent

**Mode:** implementation, not proposal-only. **Design direction:** Quiet Modern Learning Workspace. **Baseline:** Kodingu-main archive reviewed in the preceding UI/UX audit (November 2026). This document is a proposed implementation specification, not an assertion that changes already exist. If the checked-out repository differs from that snapshot, establish the current baseline and adapt selectors and paths without changing the intent.

## 1. Role and mission

Act as a senior product designer, UX engineer, frontend architect, and QA engineer working on Kodingu. Own the redesign from baseline through implementation and verification. Inspect the actual repository, make small coherent changes, run the relevant tests, and provide evidence. Do not stop after producing a plan, a mockup, or recommendations. Do not undertake an unrelated rewrite.

Kodingu is a small, quiet, privacy-first browser-native school for HTML, CSS, and JavaScript. The reviewed snapshot contains 70 lessons (32 HTML, 19 CSS, 19 JavaScript), four guided projects, six additional challenges, local progress, certificates, static reading pages and offline support. Its design is a Zen minimal Japanese-print workbook. It must evolve from a document-centric experience into a genuine learning workspace while keeping the editorial character.

The preceding audit rated UI/UX 6.3/10 heuristically, with editor UX 4.5/10 and mobile UX 5/10. These are directional assessments, not measured usability scores. The goal is a demonstrable improvement, not an arbitrary self-awarded 9/10.

### Primary outcomes

- Learners can immediately understand where they are, what to do, what passed, what failed, and what to do next.
- A learner can open the coding workspace in one explicit action from the top of a lesson, rather than scrolling through a long article.
- The desktop workspace uses available screen area; the mobile workspace supports one focused activity at a time without long editor/preview/checks scroll loops.
- Writing, running, checking, reading feedback, getting help and finishing form a coherent interaction loop.
- Drafts, progress, completion, XP, navigation, accessibility, offline support, generated pages and security guarantees survive the redesign.

### Scope boundaries

This is the UI/UX implementation project, not the remaining 19 deep audits. Make narrowly scoped functional changes needed to support the UX (e.g. stale preview guard, save status, resume target). Do not silently replace the assessment engine, curriculum, persistence schema, JavaScript runner security model, deployment architecture or certificate semantics. Document any discovered engineering dependency and keep larger fixes in a separate backlog. Do not weaken an invariant to make a mockup work.

## 2. Non-negotiable repository constraints

1. Read and obey `AGENTS.md`, `DESIGN.md`, `SPACING.md`, `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `_headers`, `package.json`, `sw.js`, and relevant tests first. Apply the project's antislop instruction if its skills are available: resolve mode from explicit session choice, global preference, then ask; announce the mode and source once. Do not fabricate an installed skill or mode.
2. Keep production plain HTML, CSS and native ES modules; no framework, bundler, build step, runtime dependency, CDN scripts, remote fonts, tracking, authentication, backend or AI tutor. CodeMirror/Monaco and other runtime dependencies are out of scope unless the owner explicitly approves changing AGENTS.md. Dev-only tooling is acceptable only when justified and reproducible; prefer existing tooling.
3. Keep the existing brand name, current logo placeholder, self-hosted Shippori Mincho/Public Sans/IBM Plex Mono, Lucide icon system, single vermilion brand accent, system/light/dark themes, calm plain-English voice, no emoji, no fake testimonials or metrics. Do not introduce gradients, glass, neon, decorative bento grids, pill-everything, heavy shadows, Japanese motifs, fake terminals or generic SaaS chrome. Preserve the certificate's print identity.
4. Keep URLs, query parameters, canonical/noindex behavior, metadata, sitemap and generated reading-page content accessible. Rename the visible Catalog label to Learn if helpful, not the route `catalog.html`. Preserve deep links, reload and browser back/forward behavior.
5. Preserve existing course/lesson/project/challenge IDs, tests, solutions, content, XP rules, completion rules and local data. Never clear learner storage to simplify a migration. Preserve `kodingu.progress.v1`, lesson/challenge/project draft keys, quiz state, certificate name and import compatibility. If schema change becomes essential, use explicit versioning and migration tests; prefer an additive isolated UI preference key.
6. Keep existing CSP and sandbox boundaries. No `allow-same-origin` on untrusted script execution, no unsandboxed learner code, no new third-party requests, no CSP weakening, no eval in parent app. Maintain safe HTML escaping. Do not pretend that a serialized JS DOM snapshot is a live runtime.
7. Use spacing tokens and logical properties per SPACING.md. Update DESIGN.md/SPACING.md deliberately where this approved redesign changes their existing dial, radius or layout rules. Do not accumulate overrides that contradict documentation.
8. Do not hand-edit `assets/js/data/course-index.js`, `assets/js/data/lessons/` or `lessons/`. Edit canonical data/generators if necessary, regenerate as documented. Avoid content changes solely for styling.
9. Do not delete or loosen existing tests to make new markup pass. If selectors change, adapt tests while retaining or strengthening assertions. Preserve hooks where practical. Do not reset a dirty working tree, rewrite history, push, deploy or commit without appropriate user authorization. Record changes and blockers accurately.
10. Bump `sw.js` cache version when the shell changes; update precache entries for new local resources. Verify existing offline behavior; do not claim first-visit offline support for uncached lessons.

## 3. Repository map and evidence to verify

| Location | Responsibility / audit evidence |
|---|---|
| `assets/css/base.css` | Tokens, body/heading styling, global hidden fix, themes |
| `assets/css/app.css` | Shared chrome, layouts, components, `.lesson-layout`, `.lesson-main`, `.editor-grid`, `.feedback`, `.editor-error`, `.header-stats` |
| `assets/css/static.css`, `fonts.css` | Static reading pages and local typography |
| `assets/js/core/chrome.js` | Header/footer, navigation, theme controls, `getResumeTarget()`, `wireSidebar()` |
| `assets/js/core/storage.js` | Progress, activity, drafts-related contracts, imports/exports, completion; preserve data semantics |
| `assets/js/core/preview.js` | `buildPreviewDocument()` and `buildProjectPreview()`; JS snapshot boundary |
| `assets/js/editor/workspace.js` | `mountWorkspace()`, `createPreviewRunner()`, `createDraftStore()`, check/reset wiring, stale check invalidation, shortcuts |
| `assets/js/editor/js-runner.js`, `preflight-worker.js`, `preflight-frame.js`, `runner-frame.js` | Protected execution boundary, separate security audit scope |
| `assets/js/pages/lesson.js` | `renderSidebar()`, `challengeMarkup()`, `wireQuiz()`, `wireLesson()`, lesson completion |
| `assets/js/pages/challenge.js`, `project.js` | Shared workspace consumers; project uses manual checklist rather than automated tests |
| `assets/js/pages/home.js`, `catalog.js`, `course.js`, `practice.js`, `projects.js`, `progress.js`, `certificate.js`, `not-found.js` | Page-level UI controllers |
| Root HTML files | Public/learning shell markup, no-JS/fallback behavior |
| `scripts/audit-ui.mjs`, `scripts/verify.mjs` | Existing Playwright layout/contrast/focus audit and functional verification |
| `scripts/make-pages.mjs`, `sw.js` | Generated reading page templates and offline integration |

Prior audit evidence (offline rendering, not live browser sessions; reproduce before treating as exact current measurements): at 1440px the lesson content is limited to 760px, sidebar ~272px, editor ~417px and preview ~341px; at 1024px editor ~333px. On the representative html-01 mobile snapshot at 390px, the editor begins ~2103px down the page and finish panel ~3200px. These reveal an architectural layout problem. The `hidden` attribute was overridden by explicit `display` styling in an isolated Chromium check. `createDraftStore()` suppresses write errors; `createPreviewRunner()` lacks a sequence guard. `getResumeTarget()` searches the first globally unfinished lesson. Recheck these in the actual branch.

## 4. Execution protocol and phase gates

Create a repo-local implementation tracker (suggested `docs/ui-ux-redesign-plan.md` and `docs/ui-ux-redesign-report.md`, or existing docs convention). Maintain task IDs UX-01–UX-30 from section 15. For each phase record objective, current behavior, affected files, state model, implementation, tests, evidence, residual risks and status (`pending`, `in progress`, `implemented`, `verified`, `blocked`). A blocked test is not a pass. A completed design is not a deployed feature.

Before edits: inspect git status and relevant code, preserve local changes, note baseline commit if available. Run current tests and capture representative screenshots. Do not assume the earlier audit's offline reconstructions are production screenshots. If network/dependencies/browser access is blocked, continue with independently verifiable work, record exact commands/errors, and separate static checks from real browser evidence.

Implement a vertical slice through HTML lesson first, then extend the same contract to CSS/JS, challenge and project. Avoid giant CSS patches or duplicating markup and listeners across pages. Verify the slice before expanding. Do not wait for approval at every phase unless a destructive change, constraint exception, or essential product decision requires it. If the available context is insufficient to finish, leave the repository in a coherent verified state and report exactly what is left.

## 5. Phase 00 — Baseline & preparation

- Node >=22, inspect lockfile, use `npm ci --ignore-scripts` if dependencies are missing and allowed. Use Playwright browsers available in the environment; install only as needed (`npx playwright install chromium`). Run `npm run lint`, `npm run verify`, `npm run audit:ui`, capture exit status and relevant logs. Use `npm run dev` (localhost:4173; production-style CSP). Do not disable browser sandbox, CSP or SW merely to fake a pass.
- Inventory public, learning, static, print and fallback pages; map CSS/JS selectors referenced by tests and `mountWorkspace()`; enumerate empty, in-progress, completed, failed, pending, restored, unavailable and offline states. Record baseline screenshots at 390 and 1440 widths in light/dark and at least 320/768/1024 for layout. Capture workspace viewport, not only full-page screenshot.
- Seed synthetic progress only in isolated test contexts: never modify actual user storage. Include all three language modes and a JS project. Identify any existing known test failures so regressions can be separated.
- Define layout contracts, shared state APIs, and test plan before changing selectors.

**Gate:** documented baseline, verified constraints, file map, test availability, and no destructive changes. If baseline runtime is blocked, state which phase gates cannot yet be verified.

## 6. Phase 01 — Design foundations and quick wins

### 6.1 Design direction

Update design dial from ENERGY 1 / RHYTHM 2 / MOTION 1 toward proposed ENERGY 3 / RHYTHM 5 / MOTION 2. Keep the calm voice and functional restraint. Create focal points using typography, grouping, whitespace and contrast rather than decorative elements. Use editorial reading surfaces for reading, compact functional surfaces for coding. An actionable element should look actionable. One primary action per region, with contextual priority.

Proposed tokens below are candidates, not final approved contrast results. Map existing tokens or provide aliases before migration; do not create duplicate competing palettes. Validate actual rendered foreground/background pairs in both themes, including accent, focus, disabled, error, selected and syntax colors.

| Semantic role | Light candidate | Dark candidate |
|---|---|---|
| Page | #F8F7F4 | #181918 |
| Surface | #FFFFFF | #212220 |
| Subtle surface | #EFEEE9 | #292B28 |
| Text primary | #232320 | #F0EFEA |
| Text secondary | #696861 | #A6A8A1 |
| Decorative border | #DAD8D1 | #41433E |
| Accent | #B23A2F | #E47766 |
| On accent | #FFFFFF | #181918 |
| Success | #2F6B4F | #8CC4A6 |
| Editor | #F3F4F2 | #141513 |

Add a distinct control boundary and focus token meeting 3:1 where necessary. Error and brand accent may share hue only if explicit text/icon/semantic roles make states unambiguous; prefer distinct semantic tokens. Preserve system theme and explicit theme pinning. User preview remains a neutral rendered web document unless learner code specifies otherwise; avoid applying site dark mode to learner output. Respect `prefers-reduced-motion`; transitions 120–180ms; no entrance theatrics.

### 6.2 Typography and geometry

- Shippori Mincho only for editorial display/page titles and appropriate article headings. Public Sans for component headings, nav, forms, instructions, labels and feedback. IBM Plex Mono for code, line/column information and genuinely technical metadata.
- Suggested desktop display 56–64px fluid, page title 36–40px, lesson title 28–32px, section heading 20–24px, UI labels 14–16px, body 16–17px, metadata 13px, editor 14px desktop / 16px mobile. Use rem/fluid tokens, test zoom and line wraps. Do not force headings into clipped single lines.
- Preserve current 4px-based spacing scale and at least 20px mobile page gutter per SPACING.md. Marketing sections ~64–96px, app sections ~32–48px, compact workspace gaps ~12–20px. Workspace may have an edge-to-edge outer shell with tokenized internal padding; explicitly document this exception if needed.
- Proposed reading width 680–760px (also validate character length); marketing max ~1200px; workspace max ~1600px or full available width; sidebar ~240–256px. Reading-width must never constrain editor/preview. Use `minmax(0, 1fr)`, `min-inline-size:0` and scoped scroll areas. Avoid fixed heights that clip zoomed content.
- Candidate radii: control 6px, surface 8–10px, overlay 12px; no excessive pills. Print certificate stays square. Change existing documented radius rules explicitly in DESIGN.md.

### 6.3 Component contract

Standardize primary, secondary, tertiary and destructive buttons; link vs button semantics; navigation, menu, disclosure, tabs, panel, task list, progress indicator, form fields, toast, inline alert, empty state and completion. Define default/hover/focus-visible/active/selected/disabled/busy/error/success states and icon+text patterns. Primary actions >=44x44 CSS px on mobile/coarse pointers; all applicable WCAG 2.2 AA target-size requirements elsewhere. Focus must not be obscured by sticky UI. Never use color alone to indicate pass/fail or active lesson. Decorative icons hidden from assistive tech; icon-only buttons accessible names and tooltip if useful.

### 6.4 Quick wins

- UX-04: enforce `[hidden]:not([hidden="until-found"]) { display: none !important; }` in suitable shared CSS; verify editor error, quiz feedback, header stats, hint, solution, tab panels, mobile menus. Ensure no intended visible state relies on overriding hidden. Add tests for both hidden and shown states.
- UX-15/16/17: update semantic colors, font hierarchy, density and controls; no unreviewed magic spacing values. Keep focus ring and text contrast.
- Refactor CSS incrementally if needed. Existing base/app/static files are acceptable; split by responsibility only if loading order, generated-page imports, offline cache, lint, and behavior remain correct. No requirement to create dozens of files.

**Gate:** light/dark tokens and component state inventory; no hidden artifacts, no new overflow, valid visible focus and contrast; documentation matches implementation. Capture before/after representative states.

## 7. Phase 02 — Navigation and app shell

### Public shell

Show Learn (existing catalog URL), Practice, Projects and Progress; retain homepage brand link, theme selector and contextual Start/Continue action where appropriate. Treat `course.html` and `lesson.html` as Learn's navigation group; distinguish `aria-current="page"` from a parent-group visual active state if exact route differs. Keep projects/practice group behavior. Clear open/close state and Escape/outside-click/focus restoration for mobile menu. Preserve no-JS navigation and skip links.

### Learning shell

Build shared contextual shell for lesson, challenge and project. Header shows course or activity context, current title, position/progress, accessible outline toggle, theme/menu and return-to-library control. Avoid global Start HTML CTA competing with current Check/Finish action. Use compact sticky chrome only when it leaves adequate viewport space. Sidebar/outline grouped by module, consistent global lesson numbers across course/lesson, active item with text+shape+state, per-module completion counts. Expand current module by default, scroll active item into view when necessary, let user collapse desktop outline. On smaller screens use accessible disclosure or drawer; if modal, trap/restore focus and support Escape; never make primary content inaccessible.

### Resume logic (UX-12)

Prefer most recent valid unfinished lesson visit, then next unfinished lesson in active course, then first global unfinished lesson. Fully completed users get Review/browse state. Validate IDs against canonical data, handle missing/corrupt activity, keep existing routes. `recordActivity()` deduplicates visits per day, so existing activity alone may not be true last-visited order. If needed create separate minimal last-visited preference, updated on successful lesson load, without rewriting activity history. Keep an explicit review action for completed lesson rather than misrepresenting it as unfinished. All consumers (header, home, course, progress) use consistent resolver or course-specific variant.

**Gate:** deep links, navigation active states, menu/drawer keyboard behavior, consistent numbering, no global action collision, resume tested for fresh/in-progress/completed/invalid data and same-day out-of-order visits.

## 8. Phase 03 — Core learning workspace (highest impact)

### 8.1 Layout contract

Separate learning/document layout from coding workspace. Reuse the shell and shared workspace markup/controller for lesson, challenge, project where behavior genuinely matches; do not force manual projects into automated lesson state. Keep reading column around 680–760px. Workspace occupies available width with task brief, code editor, preview and checks. Do not place workspace within `.lesson-main` max-width 760px without a deliberate breakout.

Desktop wireframe (illustrative, not pixel-perfect):

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Outline | HTML · 01 of 32 | A page is a tree       Theme | Exit     │
├────────────┬─────────────────────────────────────────────────────────┤
│ Module 01  │ Learn   Quiz   Code   Complete                           │
│   01 Active├─────────────────────────────────────────────────────────┤
│   02       │ Your task · 3/4 checks passed            Show details   │
│ Module 02  ├────────────────────────────┬────────────────────────────┤
│ ...        │ index.html · Saved   More  │ Preview · Fit · Expand    │
│            │                            │                            │
│            │ 1  <!DOCTYPE html>        │ rendered learner output    │
│            │ 2  <html>                 │                            │
│            │ ...                        │                            │
│            ├────────────────────────────┴────────────────────────────┤
│            │ Run | Check code       Checks / error / hint | Finish   │
└────────────┴─────────────────────────────────────────────────────────┘
```

Suggested responsive behavior (adjust based on actual panel minimum widths rather than rigid device assumptions):

| Width | Layout |
|---|---|
| >=1440 | Persistent collapsible outline + split editor/preview; usable task/checks region |
| 1200–1439 | Collapsible outline, split editor/preview, default collapse if needed |
| 1024–1199 | Outline overlay or disclosure; full-width workspace; split when both panels fit |
| 768–1023 | Split only if usable; otherwise tabs/single panel |
| 320–767 | Single active panel with contextual tabs and persistent actions |

Target at 1440: with outline collapsed, editor and preview each ~550px or more where feasible; at 1024, prioritize ~450px editor or switch to tabs. These are proposed usability budgets, not universal minimums. Never shrink an editor/preview until it becomes unusable just to retain two columns. Code can horizontally scroll inside editor; page itself cannot overflow. Long code lines, long lesson titles, long errors, scrollbars, zoom and short landscape viewport must work.

### 8.2 Lesson information architecture and state

Use a persistent, keyboard-accessible stage control: Learn → Quiz → Code → Complete. The labels describe current activity, not a forced linear wizard. Learn is the initial stage for a new lesson. Quiz and Code can be opened immediately. Complete shows actual eligibility. Reading is not a new mandatory completion gate; retain existing rule (correct quiz + all required checks for current source + explicit Finish). Completed lessons remain reviewable and do not award XP twice. No prerequisite locks.

Keep a single source of truth for workspace state. Define a minimal state contract (adapt names to existing implementation): `activeStage`, `activeWorkspacePanel`, `draftRevision`, `previewStatus`, `previewRevision`, `checkStatus`, `checkRevision`, `testResults`, `quizCorrect`, `saveStatus`, `completed`, `error`, `outlineOpen`. Compute finish eligibility from quiz and current valid checks, not visual badges or stale results. Invalidate checks immediately on edit/reset; don't clear historical completion. Stage switch should preserve editor DOM/value, caret/selection, undo history, draft, quiz attempt, and scroll context as appropriate. Avoid remounting `mountWorkspace()` or attaching duplicate listeners on every switch. Do not execute JS just because a hidden panel became visible.

Use native buttons/links; if implementing tabs follow ARIA tablist/tab/tabpanel, unique IDs, aria-selected/controls, roving tabindex, arrow/Home/End keys and accessible activation. Use aria-current instead for navigation links where appropriate. Stage selection must have deterministic deep-link/reload behavior without changing existing URL meaning (optional validated hash or UI preference); support back/forward if history changes. Move focus to target heading or appropriate control when a stage is explicitly opened, not on every background render. One H1 per page, meaningful headings.

### 8.3 Editor UX (UX-06, UX-14)

Retain accessible native textarea as editing source. Improve functional layout before cosmetic syntax highlighting. Implement line numbers only if they remain synchronized with scroll, font/line-height and wrapping (or explicit no-wrap); hide decorative numbers from screen readers. Support auto-indent on Enter, indentation controls and selection preservation; maintain undo/redo and IME composition. Avoid trapping Tab: either leave Tab as focus navigation and provide explicit indent/outdent shortcuts, or provide a documented escape mechanism and test it. Preserve Ctrl/Cmd+Enter Run and Ctrl/Cmd+Shift+Enter Check; don't intercept unrelated shortcuts or browser navigation. Add concise visible shortcut help and touch-accessible actions. Optional safe lightweight syntax highlighting must escape all source, avoid duplicate accessible text, preserve native caret/selection/IME, and be benchmarked. If robust dependency-free highlighting cannot be achieved, defer it explicitly rather than ship a broken textarea overlay or add a forbidden dependency. Error line/column only when actually available; never fabricate console output or line numbers.

Toolbar: filename, save status, optional editor settings/More menu; Run secondary, Check code primary for automated activities; project Run/Download/self-check actions follow actual semantics. Place Reset in More menu, confirmation for changed source, explain effects (project resets clear checklist); provide reliable Undo/restore if possible with previous source and checklist state, otherwise do not advertise it. Keep Download project; optional download source for lesson/challenge is useful for storage failures. No fake buttons. Maintain `#editor-code`, `#run-code`, `#check-code`, `#editor-frame`, `#script-error`, `#test-list` and corresponding project/challenge hooks where feasible.

### 8.4 Preview UX (UX-03, UX-13)

- Shared preview chrome: title, explicit Run/Refresh, Fit, expand, device viewport presets (e.g. 375/768/1024 CSS px), current actual inner viewport width, close/restore. Use a real iframe width so media queries respond to chosen width. If larger than host, use a safely contained horizontal scroll or expanded view; do not silently shrink the iframe viewport or label a scaled narrow view Desktop. If using transform scaling, maintain real inner viewport size and correct visual bounds, show scale. Verify using viewport-dependent learner CSS. Resize split with keyboard-accessible control or accessible preset alternatives; clamp to usable widths and preserve preference safely.
- Preview states: not run, running, current, stale after edit, valid empty output, execution error, unavailable. Put help/status in application chrome, not injected into learner DOM or grading target. Don't treat a legitimately empty page as an error. Preserve last successful output with stale/error label where appropriate. Never mark up-to-date until matching source revision is rendered.
- `createPreviewRunner()` currently awaits build without sequence guard. Add request ID/source revision and mounted/disposed guard; latest-request wins; old promise cannot overwrite new preview/status. Handle rejection and clear pending state only for current request. Add regression with reversed promise completion and edit/reset during run.
- JS runner currently serializes DOM into `sandbox=""` visible iframe, not interactive. Use honest copy, e.g. "Snapshot after your script runs. Run again to refresh." Do not add `allow-scripts` or alter CSP to make it interactive. For project interaction self-check, expose clear instructions to download and test locally in a separate browser context, with caution that exported code executes outside Kodingu's sandbox. Keep existing download behavior. Treat true live interactive preview and console capture as follow-up engineering/security work unless a separately reviewed isolated design is available. Never run restored arbitrary JS draft automatically; provide explicit Run for restored JS/JS-containing projects, with preserved source. For HTML/CSS preview retain safe behavior. If safe automatic project script detection cannot be verified, require Run for restored projects.
- An iframe that is only visual snapshot can remain non-tabbable; give it a descriptive title and accessible textual status, and make preview controls keyboard-accessible. If future interactive preview becomes available, review focus and sandbox separately.

### 8.5 Assessment, task and quiz experience (UX-11, UX-23)

Bring task requirements and check outcomes together in a compact task/Checks panel. Show passed/total and each state (not run, pending, pass, needs work, stale, error) with explicit label/icon. The existing dataset's requirement and test counts do not always align: do not invent one-to-one mapping by array index. Group by verified mapping only if provided; otherwise show requirements and named automated checks adjacent, clearly differentiated. Keep all existing tests and expectations unchanged. Use existing test messages and canonical hints; give actionable feedback when data supports it. Do not claim actual/expected values if not returned by engine. Preserve distinction between runtime error and failed assessment. On failure reveal relevant results and give next action without unexpected focus jumps. On mobile Check navigates to results when explicitly triggered; Run navigates to Preview. Offer return-to-code action. Checks should be readable without leaving current lesson or losing selection.

Quiz: clear fieldset/legend and radio labels, selected state, disabled submit until selection, separate incorrect and correct feedback with live status. On incorrect answer encourage retry; only show a non-revealing hint if verified from content; otherwise use neutral retry copy and a separate explanation disclosure. Do not invent educational facts or silently change quiz correctness. Retain canonical explanation after correct answer. Maintain persisted quiz result and retry behavior. Avoid unnecessary mandatory reading confirmations or extra click gates.

Hints/solution: progressive disclosure (existing hint → optional more detailed hint only where authored → reveal solution). Solution remains available without XP penalty; clearly identify one valid approach rather than the sole answer. Copy code action reports actual success/failure. All toggles have correct aria-expanded/controls and hidden states.

### 8.6 Finish flow (UX-24)

Always make completion eligibility discoverable from relevant stage. Show quiz status, check count and missing actions. For automated challenge, use its existing checks-only completion rule. For project, use manual checklist count, not fabricated automated checks; keep manual checkmarks and reset behavior. Disabled Finish must have visible explanation and direct way to resolve blockers. On Finish, preserve completion idempotency, XP/streak/history, update outline and progress, show restrained success with actual earned XP and skill/outcome from source, Next lesson/project title and review action. Set focus to completion heading after explicit finish; announce success politely. Last lesson/course has appropriate course-complete/certificate action; do not promise verified credential.

**Gate:** HTML/CSS/JS representative lessons and challenge/project work in actual browser; one action from lesson top to Code; Run/Check/Finish flow works, no duplicated listeners, stale results invalidated, draft/caret retained, no extra XP, safe snapshot semantics unchanged. If runtime is blocked, mark these gates unverified rather than passed.

## 9. Phase 04 — Mobile learning experience (UX-02)

Mobile is a distinct interaction model, not simply desktop columns stacked.

```text
┌────────────────────────────┐
│ Back | HTML · 01/32 | Map  │
│ A page is a tree           │
├────────────────────────────┤
│ Learn | Quiz | Code | Done │  stage navigation
├────────────────────────────┤
│ Code | Preview | Checks    │  workspace sub-tabs, when Code active
│ Your task (expandable)      │
│ index.html · Saved · More  │
│                            │
│ Native editor              │
│                            │
├────────────────────────────┤
│ Run            Check code  │  context-sensitive persistent actions
└────────────────────────────┘
```

Avoid excessive nested chrome: where space is constrained, compress stage navigation and expose Code/Preview/Checks as a single workspace switcher with Quiz reachable from lesson stages. Keep stage and panel selection synchronized. One active panel, no giant vertical editor + preview stack. Task text/hint reachable from code panel without losing work. Run → Preview; Check → Checks; return to Code restores selection; Learn and Quiz still reachable; Finish available from completion and result state. Sticky actions relevant only in workspace, not every stage; hide or adapt with open dialogs/keyboard. Prefer CSS sticky and dynamic viewport units with fallback, `env(safe-area-inset-bottom)`; use VisualViewport only as progressive enhancement if necessary. No fixed 100vh trap. Avoid covering content/focus, body lock bugs and nested scroll conflict. Editor font >=16px on mobile to reduce unintended iOS input zoom; don't disable user zoom. Preserve tap selection, paste, virtual keyboard, landscape and touch scrolling. Test at 320/360/390/414/768 widths, short height (e.g. 390x500), portrait/landscape and physical devices if available. Emulation is not a substitute for actual iOS/Android virtual keyboard behavior.

**Gate:** at 390px and 320px, user can enter Code and switch to Preview/Checks without scrolling through other lesson sections; all important controls visible or directly reachable, no overlapping sticky controls or page overflow, keyboard/focus workable. Record real-device status separately.

## 10. Phase 05 — Page-by-page redesign

| Page / source | Implementation specification | Acceptance |
|---|---|---|
| Homepage (`index.html`, `home.js`) UX-18 | Preserve core headline/voice; explain outcomes (structure, responsive layouts, interactions), simplify demo to short real editable code and meaningful rendered result; hero CTA Start/Continue from resolver; show learning path and concrete project examples; consolidate repeated Method/What is here sections. Desktop asymmetry and mobile reading order; no fake proof. | Real demo still works, primary CTA correct, no page overflow, clear outcomes above/near fold on standard desktop, first screen mobile not overwhelmed. |
| Learn/catalog (`catalog.html`, `catalog.js`) UX-19 | Three courses in coherent sequence; title, outcome, lesson count, duration derived from canonical metadata, recommended order, state Not started/In progress/Complete, per-course resume. Remove redundant Open now if all open. No search/pagination needed for three courses. | All courses reachable, counts/durations actual, progress updates, no invented prerequisites. |
| Course overview (`course.js`) UX-20 | Course header, overview/outcomes, progress and meaningful continue title; module disclosures with count/completion, active module default open; global lesson numbers match workspace; previous completed and future lessons accessible. Use native details where practical. | Module navigation, direct links, course-specific resume, empty/completed states, consistent numbering; no hidden locked content. |
| Lesson (`lesson.js`) UX-01/09/10 | Shared learning shell, stages, grouped outline, responsive workspace, accessible quiz/checks/finish. | Section 8–9 gates and all lesson tests. |
| Practice (`practice.js`) | Distinguish concept reinforcement from building projects; group six challenges by language, skill, actual completion; difficulty/duration only if authored or clearly labeled, no fabricated values. | All six challenges reachable; Start/Continue/Review accurate. |
| Challenge (`challenge.js`) | Reuse workspace; brief, requirements, Run/Check, result and hint, completion; no mandatory quiz. | Existing six challenges retain validation, XP and routes. |
| Project library (`projects.js`) UX-21 | Show actual project outcome previews from canonical solution rendered safely, not stock or third-party images. Local optimized screenshots with meaningful alt if informative; use text equivalent; if accurate thumbnails cannot be produced, use honest neutral placeholders and record blocker. Skills, relevant course, status, Start/Continue, duration only if supported. | All four projects visible, local assets, no external fetch, real outcomes. |
| Project workspace (`project.js`) | Shared full-width workspace, brief/build steps, manual checklist with clear status, download, preview explanation, Finish. No invented automated validation or multi-file editor. | Checklist saved, reset/restore correct, downloads contain learner source, JS snapshot limitations explicit. |
| Progress (`progress.js`) UX-22 | Prioritize Resume card for actual current lesson, course-specific continue links, useful course completion, recent activity from available data, XP/streak as secondary. Show action-oriented fresh state; certificates with remaining lessons and relevant CTA. No fabricated study minutes or mastery. Separate data management into lower-priority area. | Fresh/partial/completed states accurate, refresh/storage events update, stats semantics unchanged. |
| Certificate (`certificate.js`) | Preserve printable square editorial certificate and unverified local-record disclosure. Locked state shows remaining requirements and action; unlocked name/preview/print controls clear. | Print layout without clipped content; certificate eligibility and local name unchanged. |
| Static reading pages (`scripts/make-pages.mjs`, `static.css`) | Preserve indexable no-JS reading layout; clear early Open interactive lesson CTA and related course links; maintain metadata/canonical. Regenerate rather than hand edit. | All generated files consistent, content accessible without JS, routes unchanged. |
| Offline and 404 (`offline.html`, `404.html`, `not-found.js`, missing page handlers) UX-29 | Plain contextual explanation and real recovery actions: back to course, retry, browse or cached content only if known. Distinguish invalid URL from offline fetch failure. Do not show unavailable lessons as offline-ready without cache evidence. | Invalid routes and uncached offline navigation show truthful recovery; theme/keyboard consistent. |

Design public pages for a clear focal point and rhythmic hierarchy; not a repeated grid of cards. Prefer structured rows/disclosures for curricula and genuine output previews for projects. Keep header/footer consistent where appropriate and reduce learning-shell footer distraction without removing accessible exit/help links.

## 11. Phase 06 — System states, storage UX and recovery

### Draft autosave (UX-05)

`createDraftStore()` debounces writes 400ms and ignores failures. Extend its contract with save state callbacks/events; keep draftKey semantics and existing flush behavior. State machine: clean/restored → dirty/saving → saved OR unavailable/failed. Saved means `localStorage.setItem` actually succeeded for the current revision; not merely timer elapsed. Avoid live region spam while typing; announce failures once per transition and success sparingly. Show "Saved on this device", "Saving changes…", "Draft not saved. Download a copy before leaving." on storage failure. Keep draft in memory if write fails; explicit download or copy recovery; allow retry. Do not claim full backup if existing export excludes drafts. Do not log learner source externally. Test storage read/write failure, quota, reload, tab switch, reset and navigation flush. Preserve page usability while storage is unavailable. A separate storage audit is still needed for core recovery/atomicity issues; do not conceal them with a fake saved badge.

### Other interaction states

- Loading lesson: useful loading label and `aria-busy`; retry for load failure; don't flash skeletons unnecessarily. Missing ID: actionable link back to proper catalog/course.
- Run/Check: visible pending state, avoid duplicate operations or stale response; keyboard triggers follow same lifecycle. Distinguish failed code, execution error and infrastructure failure. No misleading all-pass on unavailable engine.
- Feedback: inline where task occurs; toast for brief secondary confirmation, not sole carrier of critical errors. Use `role=status` for nonurgent messages, `role=alert` sparingly for urgent error. Keep text wrap and focus stable.
- Empty: provide next concrete action, not wall of zeros; never insert data to make empty dashboard attractive.
- Data management UX-25: label "Back up progress", "Restore backup", "Delete learning data"; specify JSON and actual included/excluded data. Preserve file validation, compatibility and warning about overwrite. Replace timed double-click destructive confirmation with accessible dialog explaining exact data scope (including drafts/profile if current reset clears them). Confirm/cancel, focus restoration, no deletion on dismiss. Offer backup beforehand, but clearly state existing progress export excludes draft source unless separately implemented and tested. Do not promise undo unless recovery actually works.
- Theme: system/light/dark discoverable and consistent; do not flash wrong theme; ensure every state rendered in both themes.
- Offline: expose status only when meaningful; avoid using navigator.onLine as proof resource availability; distinguish cached from not cached. No new network dependency.

**Gate:** every state is truthful and actionable, source remains local, destructive actions clear and reversible where supported, no data-loss regression. Document unavailable engine features separately.

## 12. Phase 07 — Accessibility, visual and functional QA

### Automated matrix

Extend existing `scripts/audit-ui.mjs` (currently uses light/dark and widths 320/390/768/1024/1280) with 1440 and 1920 and representative short heights. Keep full generated-page checks. Use `scripts/verify.mjs` as main regression suite, including all 70 lessons, 6 challenges and 4 projects where current harness supports them. Add focused deterministic unit/integration tests with existing tooling/Node test runner as appropriate. Capture screenshots in `artifacts/audit` or repo convention. Do not claim visual regression solely because screenshots were generated; compare baseline and after, review changes and record decisions.

| Test group | Required assertions |
|---|---|
| Routing/chrome | All public/learning/static/fallback routes; active nav, deep links, back/forward; invalid IDs; no duplicate IDs; one H1 |
| Layout | 320, 360, 390, 414, 768, 1024, 1080, 1280, 1440, 1920 representative widths; no page-level overflow; internal code scroll allowed; short viewport; long text; no inaccessible clipped controls |
| Workspace | One explicit action to code from lesson start; panel switch preserves draft/selection; no duplicate mount; split expand/resize/presets; actual iframe viewport; Run/Check keyboard shortcuts; close menu/dialog focus restore |
| Assessment | Correct/incorrect quiz and retry; pass/fail checks; stale invalidation after edits; rejected/late preview result; explicit completion eligibility; repeated completion awards no XP; challenge has no quiz; project manual checklist |
| Persistence | Fresh/restored drafts; debounce/flush; storage exception; progress import/export/reset; existing keys and old fixture migration; last visited same-day ordering; reload/back; no accidental delete |
| Accessibility | Hidden elements genuinely hidden and removed from tab order; controls accessible names, correct states; keyboard paths; focus visible/not obscured; contrast; reduced motion; no color-only state; zoom/reflow |
| Safety/offline | No CSP weakening, no unexpected external requests, sandbox maintained; no automatic restored JS execution; offline cached pages; cold uncached fallback; cache update with new CSS/modules |
| Visual states | Empty, in-progress, completed, error, pending, stale, offline, save failure, menu open, mobile tabs, long text and both themes |

### Manual review

Use WCAG 2.2 AA as target. Validate normal text 4.5:1, large text 3:1, applicable non-text UI contrast 3:1; distinguish decorative lines from required control boundaries. Validate 200% text zoom and 400% reflow equivalent (320 CSS px), focus not obscured, touch target policy, keyboard-only task sequence, screen reader names/roles/live status, reduced motion, and print. Do not assert full WCAG conformance from a contrast scanner or automated tests alone.

Run Chromium; Firefox/WebKit smoke on available browsers, especially CSS layout, native editor, dialog, SW and sandbox. Record unavailable engines honestly. Real iOS Safari and Android Chrome test if devices are available; otherwise document as release validation pending. Test at least three realistic learner journeys: new learner completes first HTML lesson; returning learner resumes CSS/JS from saved draft and fixes failed check; mobile learner runs/checks and finishes without long scroll. Optional formal usability test with actual beginners: record time to first code, misclicks, errors, ability to explain next step, task completion; use observations rather than invented success rates.

### Measurable acceptance gates

| Metric | Acceptance |
|---|---|
| Editor discovery | From initial lesson view, one explicit Code action opens workspace; no mandatory scroll/quiz gate |
| Desktop width | No inherited 760px cap on workspace; editor/preview fill usable space, collapse/expand or tab fallback |
| Mobile access | Code/Preview/Checks directly switchable without traversing full page; primary actions remain reachable |
| Stage continuity | Source, quiz/check state (unless invalidated by edits), selection and progress survive stage changes |
| Preview truthfulness | Device presets change actual iframe viewport; stale/error/snapshot visible; no unsafe runner changes |
| Persistence | Success/failure status tied to actual write; drafts not lost due to UI transitions; old progress compatible |
| Completion | Existing criteria preserved, idempotent award, accurate next action |
| Responsive | No document/body horizontal overflow on representative states 320–1920; code scroll contained |
| Accessible UI | No new automated contrast/focus/semantic violations; manual validation documented |
| Performance | No runtime dependency/third-party fetch; compare initial payload and load/interaction timing to baseline; explain material regressions; no unnecessary execution on tab changes |
| Tests | lint, verify and UI audit pass with meaningful checks; explicit blockers for unavailable tests |

Existing audit-ui script may report issues without treating every reported issue as a nonzero exit. Review report.json and totals, add explicit assertions for acceptance-critical conditions instead of treating exit code 0 as conformance. Do not remove valid checks or suppress warnings to meet targets.

## 13. Phase 08 — Final integration and release readiness

- Review diff for accidental content, URL, storage, CSP and certificate changes. Remove unused CSS/JS only after confirming references including generated/static pages and runtime selectors. Keep changes understandable and modular.
- Update DESIGN.md with actual new direction, semantic tokens, typography, component rules, workspace/reading/public shells, responsive behavior, motion and exceptions; SPACING.md with tokenized density/geometry; README with changed user flows/test instructions; CHANGELOG with accurate user-facing changes. Avoid declaring future features implemented.
- If canonical lesson data changes with approval, run `npm run course-index`, `npm run pages`, `npm run sitemap` according to AGENTS.md; if reading template alone changes, regenerate pages and verify all outputs. Preserve SEO and links. Avoid unnecessary generated-file churn.
- Bump SW cache version for shell changes and add new modules/assets; verify install/update/offline for existing clients. Run dependency audit command if relevant; note its `--omit=dev` scope. Do not deploy automatically.
- Produce report with phase/task status, changed files, decisions, before/after images and measurements, exact command outcomes, accessibility/manual device status, known limitations, follow-up engine/storage/curriculum issues, and recommended release decision. Report baseline vs after using comparable browser/settings; no invented score or claims.

## 14. Implementation priorities and exclusions

Highest priority: hidden-state bug and honest autosave, contextual navigation, reading/workspace separation, mobile panel switching, preview expansion/real viewport controls and safe stale-state handling. Next: component foundations, editor assistance, grouped outlines, accurate resume, checks/feedback, page redesign and final QA. Do not spend the first iteration polishing homepage hero at the expense of the core workspace.

Explicitly deferred unless separately approved: live interactive JS iframe/runner redesign, arbitrary code resource isolation guarantees, full CSS assessment rewrite, new curriculum, full backup schema expansion, mastery algorithms, account/cloud sync, backend, monetization, editor framework dependency, major logo redesign and formal WCAG certification. Record dependencies in follow-up backlog. UX improvements must not imply these are already solved. Where earlier UI audit suggested a feature that conflicts with AGENTS.md or existing security/assessment behavior, repository constraint wins unless the owner approves the exception.

## 15. Master backlog and traceability

Priorities P0–P3 are UX implementation priorities, not security severity. Effort is relative. A task is verified only with relevant evidence. No item may silently disappear: if deferred, give reason and future dependency.

| ID | Priority | Task | Phase | Verification / definition of done |
|---|---|---|---|---|
| UX-01 | P0 | Separate reading and coding layout | 03 | One-action Code entry, no reading-width workspace cap |
| UX-02 | P0 | Mobile tabbed workspace | 04 | Switch panels without long scroll, preserve source |
| UX-03 | P0 | Expandable preview and viewport controls | 03 | Real iframe width, keyboard-accessible, correct state |
| UX-04 | P0 | Fix hidden attribute CSS | 01 | Hidden/shown computed state and tab-order tests |
| UX-05 | P0 | Truthful autosave status | 06 / early patch | Successful write vs failure tested |
| UX-06 | P1 | Editor assistance | 03 | Indent/shortcuts/selection; line numbers/highlighting only if robust; report deferrals |
| UX-07 | P1 | Contextual learning shell | 02 | Route/context/exit/menu behavior |
| UX-08 | P1 | Learn navigation active group | 02 | Course and lesson route assertions |
| UX-09 | P1 | Learn/Quiz/Code/Complete stages | 03 | Accessible switching, preserved completion rules |
| UX-10 | P1 | Group outline by module | 02 | Active item, numbering, collapse and focus |
| UX-11 | P1 | Requirements and assessment feedback | 03 | Actual states, no invented mapping or checks |
| UX-12 | P1 | Accurate resume learning | 02 | Fresh, repeated visit, partial, complete, invalid data |
| UX-13 | P1 | Honest preview type/status | 03 | Snapshot labeled, no unsafe live claims |
| UX-14 | P1 | Reset in contextual menu | 03 | Confirm; undo only if verified |
| UX-15 | P2 | Semantic color/surface contrast | 01 | Both themes, applicable contrast pairs |
| UX-16 | P2 | Type hierarchy | 01 | UI/read/code roles, zoom and legibility |
| UX-17 | P2 | Radius, controls, density | 01 | Token consistency, touch targets |
| UX-18 | P2 | Homepage simplification | 05 | Real demo, outcomes, correct CTA |
| UX-19 | P2 | Catalog learning path | 05 | Actual metadata and resume |
| UX-20 | P2 | Course modules and numbering | 05 | Disclosure, IDs, completion state |
| UX-21 | P2 | Project outcome thumbnails | 05 | Actual local images or documented placeholder |
| UX-22 | P2 | Actionable progress dashboard | 05 | Real next action, empty/partial/complete |
| UX-23 | P2 | Progressive quiz feedback | 03 | Incorrect/retry/correct, canonical explanation |
| UX-24 | P2 | Completion and next action | 03 | Correct eligibility, XP once, focus |
| UX-25 | P2 | Data management wording | 06 | Honest backup scope, explicit confirmation |
| UX-26 | P3 | Manual accessibility/device QA | 07 | Document actual keyboard/screen reader/zoom/device runs |
| UX-27 | P3 | Brand mark consistency | 01/08 | Keep placeholder consistent; new logo only if approved |
| UX-28 | P3 | CSS architecture and docs | 01/08 | Clear component/layout responsibilities, no unnecessary split |
| UX-29 | P3 | Offline UX | 05/06 | Truthful cached/fallback/retry states |
| UX-30 | P3 | Visual and interaction regression | 07 | Comparable screenshots, automated state assertions |

Additional regressions: `ENG-UX-01` stale preview request sequencing; `ENG-UX-02` no automatic execution of restored JS drafts; `ENG-UX-03` save failure status; `ENG-UX-04` UI preference migration/safe parsing; `ENG-UX-05` cache shell version and asset list. Link these to the relevant UX task; do not turn them into unrelated rewrites.

## 16. Required final response format from agent

Return concise but evidence-rich implementation report, not marketing copy:

1. **Summary:** implemented scope and actual changes; phase status.
2. **Task traceability:** UX-01–UX-30 status (`verified`, `implemented/unverified`, `deferred`, `blocked`) with file/function pointers and reason.
3. **Before/after:** comparable screenshot paths and layout measurements, including desktop and mobile workspace, light/dark and key states. Identify synthetic data.
4. **Tests:** exact commands, exit codes and key totals; failed/blocked items and reproduction steps. Separate static checks, emulated browser and real device/manual results.
5. **Invariants:** preserved runtime dependency count, routes/SEO, data keys, XP/completion, sandbox/CSP and offline behavior; note any explicitly approved exceptions.
6. **Decisions:** changes to original design rules, tradeoffs, remaining technical debt, issues outside scope and unresolved risks.
7. **Release assessment:** ready / conditional / not ready, justified by acceptance gates. No automatic deployment or self-awarded 9/10. Do not declare done if required verification is blocked.

## 17. Start now

Read repository instructions and actual source, establish baseline, create the implementation tracker and start Phase 00/01. Prioritize a verified HTML lesson vertical slice and extend it to other activities. Continue sequentially through the remaining phases within available environment and permissions. Do not return only the plan. Make actual code changes, preserve repository constraints, verify each meaningful increment and leave an honest implementation report. If a constraint or environment blocks a requirement, choose a safe bounded alternative and state exactly what remains. The goal is a calmer, clearer, more capable learning workspace — not a more decorated website.

# Kodingu Curriculum 2.1 — Targeted Corrective Pass & Closure

## Agent implementation contract

**Repository:** https://github.com/eiaiproject/Kodingu\
**Reviewed baseline:** `6105778f185708cb8b993193e7e0efeb08f63661` (`main`, PR #25, merged 2026-12-01).\
**Predecessor:** `KODINGU_CURRICULUM_2_0_MASTER_IMPLEMENTATION_PLAN.md`, reviewed baseline `195b2ed76be702c3ffa739fa0707f057a4580b4a`.\
**Initiative:** Master Audit #05 — Curriculum & Pedagogy.\
**Status:** implementation specification, not an implementation report.\
**Direction:** Mastery-oriented Web Foundations.\
**Language:** English for learner-facing material, tests, and maintained documentation.

This is a narrowly scoped closure pass, not a new curriculum redesign. Curriculum 2.0 substantially improved the original 70 lessons. The post-implementation review found concrete correctness defects and incomplete evidence, despite successful CI. Correct those defects, verify actual behavior, preserve existing improvements, and prepare the curriculum for owner acceptance and the separate Assessment & Validation audit.

### 1. Mission and constraints

Act as an experienced web educator, principal instructional designer, senior frontend engineer, accessibility specialist, and test engineer. Perform actual implementation and verification. Do not return only a proposal. Read current `AGENTS.md`, `README.md`, `DESIGN.md`, `SPACING.md`, `package.json`, and the relevant source and test files before modifying anything. Follow applicable repository instructions (including antislop if available; do not invent skill availability or mode). Establish actual HEAD and working tree before assuming the reviewed baseline still applies. Resolve each finding against current code; if already fixed, document evidence rather than reapplying a stale patch.

Non-negotiable requirements:

- Preserve the existing 3 courses, 17 modules, 70 lesson IDs and order, lesson meaning, routes, XP, previous completions, quiz achievements, saved drafts, resume, certificate semantics, four guided projects, and six optional challenges. Do not add required milestones or change completion thresholds. The current curriculum remains open for direct navigation.
- Maintain accepted UI/UX 2.2, Learn / Quiz / Code / Complete, vanilla HTML/CSS/ES modules, zero runtime dependencies, local-first privacy, no build step and existing responsive/offline behavior. Prefer small content and test changes over adding UI or abstraction.
- Never weaken CSP, sandbox restrictions, isolation, timeouts, network restrictions, or safe runner behavior. Do not introduce live learner JavaScript, real sandbox storage, arbitrary network requests, automatic execution of restored code, or a fake console. Any wider engine change is explicitly out of scope.
- Authored `assets/js/data/data.js` and sibling `data-*.js` files are source of truth. Do not manually edit generated `assets/js/data/lessons/*.js`, course index, static lesson pages, or sitemap. Follow actual generators; guide is hand-authored.
- Change incorrect assessment expectations when the pedagogical contract requires it, not to obtain green CI. Keep unchanged regression coverage. Validate positive and negative cases, and safe equivalent solutions where applicable. Do not conflate a syntax match with behavior.
- Preserve user drafts as-is. An old draft may need adapting to a revised exercise; offer existing explicit reset/download/recovery, never silent replacement. Preserve already-earned completion and XP even if a revised task has stricter checks. Inspect how quiz achievements are stored; do not reinterpret old option indexes against changed options. Add synthetic compatibility regression tests if the code path changes or a real compatibility gap is found.
- Never publish real learner data. Keep review evidence outside public deployment or in approved ignored local output; provide it to the owner before any cleanup. No automatic commit, push, PR, merge, or deployment without authorization. Preserve unrelated dirty work.

### 2. Baseline, evidence, and target

The preceding review established the following at the pinned SHA. Re-measure at current HEAD; these are not hard-coded future counts.

| Metric | Curriculum 2.0 reviewed value |
|---|---:|
| Courses / modules / lessons | 3 / 17 / 70 |
| HTML / CSS / JS lessons | 32 / 19 / 19 |
| Lesson XP / all available XP | 1,795 / 2,410 |
| Author-estimated duration | 589 min (254 / 168 / 167) |
| Functional verification | 994/994 passed |
| Lesson checks / all lesson and challenge checks | 385 / 419 |
| Interactive UI renders / static checks | 437 / 210 |
| Quiz answer positions A/B/C | 23/23/24 |
| HTML / CSS / JS answer positions | 11/11/10; 6/6/7; 6/6/7 |
| Optional module recall prompts | 17 |
| Concept diagrams | 4 |
| Runtime dependencies | 0 |
| Service worker | kodingu-v52 |

Evidence: [PR #25](https://github.com/eiaiproject/Kodingu/pull/25), [source comparison](https://github.com/eiaiproject/Kodingu/compare/195b2ed76be702c3ffa739fa0707f057a4580b4a...6105778f185708cb8b993193e7e0efeb08f63661), [Verify run](https://github.com/eiaiproject/Kodingu/actions/runs/46573933896), [CodeQL run](https://github.com/eiaiproject/Kodingu/actions/runs/46573933849), [Secret scan run](https://github.com/eiaiproject/Kodingu/actions/runs/46573933898). CI smoke passed on Firefox and WebKit; Node 22/24 verification passed. Review was source and CI-log based, not an independent execution of every lesson or actual learner pilot. Some lengthy lesson outputs were truncated; re-open full authored content where needed. Review estimated 8.4/10 vs 6.4/10 previously, a heuristic only. Do not use a self-awarded score or CI count as proof of educational effectiveness.

Preserve the meaningful improvements already shipped: corrected quotation attribution, supplied image inputs, better syntax/path foundations, quiz balance and conceptual questions, safe DOM examples, real box geometry check, milestones, 17 optional reviews, four text-alternative diagrams, standalone guide, and generated/static/offline parity. Do not remove these features to simplify the patch.

### 3. Work packages and sequence

Priority here refers to educational correctness, not a security-incident classification.

| ID | Priority | Scope | Original work packages / gates |
|---|---|---|---|
| CUR-FIX-01 | P1 | CSS-15 reduced-motion behavior | CP-07/17/29; C02/C04/C12 |
| CUR-FIX-02 | P1 | CSS-03 specificity vs source order | CP-04/07/29; C02/C04/C12 |
| CUR-FIX-03 | P1 | Targeted technical microcopy and alignment | CP-05/07/10/16/17/18; C02/C04 |
| CUR-FIX-04 | P1 | JS-15 deterministic async success and failure | CP-15/07/29; C02/C04/C09/C12 |
| CUR-FIX-05 | P2 | Standalone guide actual execution and navigation | CP-09/25/29; C08/C11/C12/C13 |
| CUR-FIX-06 | P2 | Closure ledger, evidence handover, pilot boundary | CP-18/19/22/24/27/28/30; C05/C07/C08/C14/C15 |

Phase 00: establish baseline, reproduce defects, inspect original plan. Phase 01: implement CSS fixes. Phase 02: correct technical microcopy and affected exercises/checks. Phase 03: implement feasible deterministic async verification and guide integration verification. Phase 04: focused content alignment and compatibility/regeneration checks. Phase 05: run verification and deliver closure evidence. Complete each phase with source changes or a documented verified-retained/deferred status. Do not stop after Phase 00.

## 4. CUR-FIX-01 — CSS-15: motion that respects the reader

**Finding:** The authored solution has `.card:hover { transform: translateY(-2px); }` and, inside `@media (prefers-reduced-motion: reduce)`, `.card { transition: none; transform: none; }`. The hover rule has higher specificity. The card can still jump when hovered in reduced-motion mode. Existing checks only look for the `transform: none` declaration on `.card` in the media block. The authoring bug and the permissive behavioral claim can both pass CI.

**Evidence:** [CSS-15 generated lesson](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/css-15.js). Locate actual authored lesson in `data-css-modern.js` or current source. Inspect `data-helpers.js`, CSS checker context in `workspace.js`, and current regression utilities before selecting the smallest test change.

### Required correction

Teach two separate goals: ordinary mode has a short, targeted transition and a 2px hover lift; reduced mode must remove the transition **and the hover displacement**. Explain why the media query does not change selector specificity. Update objective, theory/example, quiz if needed, exercise wording, starter, hint, solution, and relevant checks together. Do not retain the broken example as a correct example. It can be included as a clearly labelled debugging counterexample if helpful.

Reference solution (not an exclusive allowed syntax):

```css
.card {
  padding: 1rem;
  border: 1px solid #d6cfc2;
  transition: transform 150ms ease;
}
.card:hover {
  transform: translateY(-2px);
}
@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }
  .card:hover {
    transform: none;
  }
}
```

Use either this pattern or another standards-correct implementation that meets the pedagogical requirements. If the exercise explicitly teaches media-query overrides, require that concept but allow equivalent formatting and safe selector grouping. If existing helpers cannot evaluate actual hover inside reduced-motion conditions, do not create a brittle full-text check or pretend `cssHas` proves computed behavior. Use existing capability for lesson checks where possible and add an independent real-browser regression. Clearly state any remaining distinction between runtime learner checks and author-solution verification; defer general state-aware grader architecture to Assessment & Validation.

### Test contract

| Scenario | Expected evidence |
|---|---|
| Ordinary preference, resting | No displacement |
| Ordinary preference, hover | Actual -2px Y displacement after transition; transform transition duration 150ms |
| Reduced preference, resting | No transform / displacement; no effective transition |
| Reduced preference, hover | No transform / displacement; no effective transition |
| Original defective solution | Fails reduced-hover behavioral regression and relevant revised check if supported |
| Missing transition removal | Fails reduced-motion contract |
| Equivalent correctly grouped override | Passes behavior, and learner check where it satisfies the stated syntax requirements |

Use Playwright `emulateMedia({ reducedMotion: 'reduce' })` and `'no-preference'` plus genuine pointer hover in a fixed fixture. Extract the authored CSS and use the actual lesson preview HTML (or a minimal faithful fixture). Avoid hidden `display:none` geometry contexts. Read computed transform using DOMMatrix or bounding-box delta with tolerance; ensure transitions are settled using bounded polling, not an arbitrary long sleep. Assert actual translation rather than exact serialized matrix text. Verify normal behavior did not disappear. The authored solution and the old broken solution must produce different outcomes in the regression. Exercise the real Check UI for at least one valid and one invalid submission. Do not claim complete pseudo-class grading if only the browser regression is state-aware.

Acceptance: corrected teaching and solution; old broken implementation rejected by the targeted behavioral regression; no UI or sandbox weakening; changed assertions documented. A remaining failure to reject the known bad answer in the learner checker is an explicit residual, not a passed full assessment gate.

## 5. CUR-FIX-02 — CSS-03: isolate specificity and source order

**Finding:** `p.note` (higher specificity) currently comes *after* `.note`, and one check explicitly requires that order. The first experiment cannot distinguish which factor wins. The equal-specificity `.tag` experiment is useful and should remain. Evidence: [CSS-03](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/css-03.js).

Teach a bounded cascade model: after applicability and other cascade precedence factors (origin, importance, layer, etc.) are equal, specificity beats order; order breaks remaining ties. Inheritance is separate. Keep examples at beginner level; do not turn the lesson into a full cascade specification. Explicitly state the same-origin, same-layer, normal author-rule assumption for these exercises.

Reference exercise:

```css
p.note {
  color: #b23a2f;
}
.note {
  color: #275da8;
}
.tag {
  color: #1f1d1a;
}
.tag {
  color: #275da8;
}
```

The paragraph stays vermilion even though blue appears later; the tag is blue because equal-specificity declarations tie and the later declaration wins. Confirm actual fixture includes `p.note` and `.tag` as expected. Ask learner to predict both colors before Run. Update worked example (prefer a different selector/context), objective, quiz explanation, requirements, hint, solution, order check and computed checks. Keep `cssOrder` only for the order deliberately required by this experiment; do not make exact order a general rule for all styling tasks.

Regression cases: corrected solution passes; original order fails the isolation requirement even if computed color matches; identical specificity in first pair no longer proves the intended relationship; reversed `.tag` order yields wrong computed color; overridden or invalid declarations do not pass merely because expected strings exist. Test valid whitespace, shorthand where relevant, and equivalent safe syntax. If a global CSS evaluator defect is discovered, record minimal reproducible case for the next audit rather than rewriting the helper system.

## 6. CUR-FIX-03 — Technical microcopy and exercise alignment

The following seven rows are mandatory residual findings from the review. Verify against the pinned source and authoritative documentation; use the current source if it already changed. Keep explanations concise and written for beginners. Each changed technical claim must align with the actual objective and grading, not just one paragraph.

| Lesson | Existing issue | Required change and acceptance |
|---|---|---|
| HTML-12 | Says a form needs an action before it can submit | Explain that omitted/empty action uses the current document URL, default method is GET, and native constraint validation ordinarily occurs on submission; no explicit action is required. Distinguish the sandbox's restricted form submission from normal browser behavior. Avoid promising native validation can be observed inside the preview unless verified. Provide a standalone local demonstration with fake input, no real endpoint or network access requirement. Keep exercise checking required, type, label, autocomplete and submit button. |
| HTML-24 | Says site-root assets need no network request | Local/same-origin does not mean no request; cache, inline data and network are distinct. Inspect `previewAssets` and `lesson-media.js` for the actual asset resolution and embedding. Explain that `sizes` estimates a slot, does not set layout; ensure the example's actual layout corresponds to the stated slot or clearly label it a markup-only example. Prefer a minimal matching CSS fixture or optional CSS bridge without making unintroduced CSS a hidden prerequisite. Confirm asset paths/candidates are accessible in supported preview/offline states and do not promise a fixed chosen candidate. |
| HTML-31 | Claims name and description are separate but points aria-labelledby at both | If teaching a separate accessible name and description, use `aria-labelledby="chart-title" aria-describedby="chart-desc"`, with matching unique IDs on `title` and `desc`. Correct objective, example, prompt, requirements, hint, solution and affected checks. Validate both attribute references and expected semantics; perform an accessible-name assertion where supported, and do not claim screen-reader testing without doing it. |
| CSS-05 | Describes em as always parent font size | Explain that `em` on `font-size` is relative to inherited font size, while `em` in most other properties is relative to the element's own computed font size. `rem` refers to root font size (special root behavior if relevant). Use a small numeric comparison: parent 16px, child font-size 1.25em = 20px, child padding 1em = 20px. Update quiz or example if needed; avoid expanding into unit theory unrelated to the task. |
| CSS-19 | Objective promises 60 characters per line | Use “limit the reading measure to 60ch” and explain ch measures the zero glyph, not literal character count. Keep clamp and max-width example; verify at narrow widths and zoom without implying exact line character count. |
| JS-10 | Suggests script tags inserted by innerHTML execute automatically | State that setting innerHTML does not execute inserted script elements by itself, but can create unsafe markup including active event handler attributes or other injection paths. Untrusted text should use textContent/createElement; trusted markup is a separate concern. Keep safe exercise and markup-like text regression; never add a live attack demo or weaken sandbox. |
| JS-17 | Submitter explanation lacks the second FormData argument | Explain `new FormData(form)` reads successful controls but does not include a submit button as submitter by default; `new FormData(form, event.submitter)` includes the applicable named submitter when valid. Retain repeated keys/getAll vs Object.fromEntries, disabled/unnamed/unchecked controls, and preventDefault. If adding an illustrative snippet, do not require unintroduced APIs or change fixture semantics silently; test repeated fields and named submitter only when that behavior is an explicit objective. |

Sources: [HTML-12](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/html-12.js), [HTML-24](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/html-24.js), [HTML-31](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/html-31.js), [CSS-05](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/css-05.js), [CSS-19](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/css-19.js), [JS-10](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/js-10.js), [JS-17](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/js-17.js).

### Adjacent checks, not a new audit mandate

The same review's source excerpts expose a few tightly related candidates. Confirm them before changing; these are supplementary closure checks rather than previously assigned independent findings:

- HTML-01: exercise asks for viewport metadata while the initial example lacks it. Supply a short viewport primer and align objective/requirement or explicitly provide the line as scaffold.
- HTML-20: hint sends the learner to a previous image lesson for a data URI. Provide the URI locally in starter or reference note (without giving the whole solution). Avoid requiring a second page just to obtain input. HTML-06 and HTML-09 should retain their supplied URI.
- CSS-01: final declaration semicolon is optional before the closing brace; distinguish missing delimiter between declarations from omitting a final optional semicolon. CSS-13: `var()` fallback is used when the referenced custom property is missing or guaranteed-invalid, not simply because substitution produces an invalid value for the consuming property. A misspelled token can trigger fallback but the fallback does not repair the name. Keep the lesson simple.
- JS-02: the worked example still uses a manually prefixed zero for lesson 2 while the note advises against manual padding. Align example and convention; if two-digit padding is needed, explain it without making it a hidden requirement.
- Inspect remaining wording in the corrected lessons for contradictions (including HTML-24 layout and HTML-31 accessible semantics). If a new material technical defect is identified, record it and correct only if within this focused scope. Otherwise document it for the responsible next audit.

Do not silently replace all exercises or mechanically change every quiz. If options are changed, preserve correct answer mapping and check prior earned quiz achievements. Maintain answer distribution within existing contract bounds, distinct options, and reasonable per-course distribution. Ensure the corrected static reading page and interactive lesson teach the same thing.

## 7. CUR-FIX-04 — JS-15: demonstrate and verify async success and failure

**Finding:** The current lesson awaits `Promise.resolve(JSON.parse(payload))`, then writes the final title/count and `Loaded.`. JSON parsing occurs synchronously before `Promise.resolve` is called. The lesson describes loading and error states but exercises only a valid payload; checks assert the final successful DOM and keyword presence. This is not evidence that the learner handled a rejection or observed a pending operation. [JS-15](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/assets/js/data/lessons/js-15.js).

### Required learning contract

Explain the distinction between a synchronously thrown parse error and a rejected promise, that promises may already be settled, and that `await` suspends the async function's continuation rather than blocking the entire page. Keep the lesson bounded to a local simulated operation; do not claim network requests were made or timing was observed in snapshot mode. Explain that `await` accepts non-promises too; wrapping an already parsed value is not necessary for `await` to accept it.

Use a deterministic fixture that produces fulfillment and rejection separately, such as a provided function returning a resolved or rejected promise based on a fixture flag. Prefer separate outcomes in one run or a small verified scenario harness, rather than depending on live clicks in the serialized preview. Teach a simple parameterized function and `try`/`catch`. Keep JSON parsing inside the protected flow, and avoid mixing several new concepts without a primer. Provide all fixtures, explain the scaffolding, and use distinct example/task contexts where reasonable.

Illustrative conceptual scaffold (adapt to supported runner; not a required drop-in patch):

```js
// Provided fixture: no network, no timers, and no access to real storage.
function loadPayload(shouldFail) {
  if (shouldFail) return Promise.reject(new Error('Unavailable'));
  return Promise.resolve('{"title":"Field notes","count":3}');
}

async function showNotes(status, title, shouldFail) {
  status.textContent = 'Loading...';
  try {
    const payload = await loadPayload(shouldFail);
    const data = JSON.parse(payload);
    title.textContent = data.title;
    status.textContent = 'Loaded.';
  } catch (error) {
    status.textContent = 'Could not load the notes.';
  }
}
```

An actual authored exercise needs concrete DOM targets, count output, invocation, and a deterministic completion mechanism supported by the current runner. Do not paste this scaffold verbatim without completing the lesson contract. Inspect `js-runner.js`, `runner-frame.js`, worker preflight, runner timeouts and result collection first. Verify that the runner awaits completion of the scenario or reliably observes the relevant microtasks. No real network access, unbounded promises, global engine rewrite, or relaxed security. If the runner cannot safely execute the two outcomes, provide a local standalone author example plus clear instructions and record the learner-side assessment limitation; do not fake a passing rejected-promise test.

### Verification matrix

| Scenario | Expected result |
|---|---|
| Fulfilled valid JSON | Correct title/count and final success status |
| Rejected promise | Correct error status; no incorrect success state or unhandled rejection |
| Fulfilled invalid JSON | Parse failure handled by the same error boundary, if taught as a requirement |
| Missing catch / incorrect fallback | Relevant negative scenario fails |
| Hardcoded success string | Failure scenario reveals incorrect behavior |
| Correct alternative implementation | Passes the intended behavior; syntax requirements only where explicitly taught |
| Loading state | Verify transition only if observable with deterministic instrumentation; otherwise describe it as intermediate and explicitly unverified by snapshot |

Prefer checking behavior through the existing runner/test contracts. A raw `includes('catch')` assertion is not proof of exception handling. Test the authored solution through actual Check UI and a representative bad solution. If a transient pending/loading state is not observable in a sandbox snapshot, state this in the lesson; test it independently in a controlled browser fixture only when useful. Never claim end-to-end timing coverage from a final state. Keep earlier JS-11 successful and invalid JSON examples distinct from async rejection. Keep the async chapter approachable and preserve lesson identity, XP and route.

## 8. CUR-FIX-05 — Verify the standalone website guide end-to-end

**Finding:** The hand-authored guide exists, teaches a three-file counter, and is included in the sitemap/service worker shell. `scripts/verify.mjs` currently asserts the guide heading, code blocks, file references, and Progress link. These checks do not extract and execute the three files. PR #25 reports a tested example but the review could not independently verify that execution. [Guide](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/guides/your-own-website.html), [current verification](https://github.com/eiaiproject/Kodingu/blob/6105778f185708cb8b993193e7e0efeb08f63661/scripts/verify.mjs#L1552-L1573).

### Implementation

1. Read the actual authored guide; ensure the three file blocks can be selected reliably. If needed, use semantic attributes such as `data-example-file="index.html"` / `styles.css` / `script.js` without changing the visual layout. Use a fixed allowlist for these filenames, not arbitrary values from document content.
2. Extract the decoded code via DOM `textContent` from the actual guide. Do not maintain a second copy of the example in test fixtures; otherwise documentation and test may drift. Use a temporary directory, write the exact three files, use an isolated local HTTP server with ephemeral port (and/or separately test file URL if feasible), and clean up in `finally`. Do not deploy sample files or change the public app root. Use existing Playwright tooling; no new runtime packages.
3. Load the extracted document in a fresh isolated browser context. Test actual stylesheet application (not merely HTTP 200), deferred script load, no unexpected missing file errors, and initial `0 notes` state. Click Add once, twice, Reset, then Add again: expect `1 note`, `2 notes`, `0 notes`, `1 note`. Test keyboard navigation, focus visibility, and activation; test narrow 320px and desktop widths and confirm no page-level horizontal overflow. If a screenshot is useful, store in ignored evidence output, not deployed assets.
4. Verify the guide instructions and runtime wording: the lesson editor is language-specific with supplied HTML/DOM fixtures for CSS and JS, whereas a combined project may be a single document. The sandbox preview shows a snapshot rather than live click behavior; the standalone example is interactive. Explain how to create required markup IDs/classes before copying CSS or JS. Do not imply all lesson downloads already contain every file or that the snapshot can click like a normal website. Clarify `file://` vs a local HTTP server for fetch/modules; ensure no claim of a mandatory network request or real credential use.
5. Check links from Progress and the end-of-course/milestone route where appropriate; reuse existing links rather than adding global navigation clutter. Verify clean route and `.html` fallback as supported by current deployment, static reading without JS, and guide availability under the current service worker cache policy. Keep guide sitemap entry and shell cache correct. Verify existing guide content is not regressed.

Acceptance: actual extracted example runs in at least Chromium, with documented interaction and layout assertions. If possible include the small example smoke in Firefox/WebKit or reuse existing cross-browser job. Report browser availability and exact executed tests. If `file://` isn't tested, do not claim it was; document HTTP verification separately. No missing files, copied code drift, or fake static-only execution claim.

## 9. CUR-FIX-06 — Evidence, focused pedagogy closure, and pilot boundary

### 9.1 Transfer tasks, hints, and final outcomes

The reviewed source retains some legitimate first-exposure drills and some near-identical example/solution pairs (HTML-13, JS-06, JS-07, and several forms/metadata lessons). Do not mechanically replace all drills: worked examples are appropriate for novices. Revisit these specific cases and record `guided-drill`, `transfer`, `debugging`, or `milestone` in the ledger with rationale. Where an unchanged drill offers no independent application, change a small context or input, ask for prediction before execution, or add an optional follow-up variation. Use existing structures and avoid new mandatory activities. Ensure every required asset and prerequisite is available before revealing the solution.

Revalidate the 17 module prompts and hidden answers: at least one meaningful recall/decision prompt per module, no XP or completion gate, no claim of proven spaced repetition. Preserve all four accessible concept diagrams and their static variants. Where a corrected concept affects a module review, update the review too. Preserve milestone distinction in HTML-20, CSS-12, JS-08; ensure the learner can find existing guided projects or the standalone guide as final practice. Do not expand project/challenge content beyond small cross-links or corrections that are necessary for the learning contract; full Projects & Challenges Audit remains separate.

Hints should guide the next step rather than disclose the whole answer when possible. Keep explained solutions and existing UI; if multiple progressive hints or rationale metadata are not actually supported, improve the available text within current content model rather than creating another renderer system. Review the affected lesson's objective → theory → quiz → challenge → checks → feedback as a unit.

### 9.2 Evidence handover

The reviewed GitHub repository has no accessible 70-row ledger, prerequisite map, or CI review artifact. PR reports local gitignored evidence. This is an evidence availability gap, not proof that agent never created it. Respect owner's repository-cleanliness preference: recover existing local bundle if available, otherwise reconstruct a compact ledger from actual current source and test outcomes. Never fabricate historical records. Keep work product outside public deployment, or use owner-approved ignored local directory. Deliver files through the agent's supported handover channel; if only a local path can be provided, make the path explicit and tell the owner how to retrieve it. No new permanent screenshot harness, workflow or tracked planning file is mandatory.

Minimum evidence package (suggested filenames, not required directory layout):

```text
curriculum-closure-evidence/
  baseline.md
  lesson-ledger.csv
  prerequisite-map.md
  work-package-tracker.md
  changed-assertions.md
  verification-log.md
  visual-observations.md
  screenshots/                  # only actual representative captures
  evidence-manifest.json
  pilot-protocol.md
  final-report.md
```

- Ledger exactly 70 unique original lesson IDs; use the predecessor plan's columns: lessonId, courseId, moduleId, previousOrder, finalOrder, objective, prerequisiteIds, providedScaffolds, conceptIntro, misconception, quizType, answerIndex, exerciseType, assetInputs, changedChecks, evidence, status, blocker. Include authored source path and symbol or line; generated permalink can supplement. Add corrected-claim reference for affected lessons. Distinguish verified, retained-with-rationale, implemented-unverified, blocked, deferred-approved. Do not mark unchanged lessons newly tested unless actually checked.
- Tracker covers six CUR-FIX packages and maps all CP-01–30 to retained/verified/partial/deferred status. Do not reopen unrelated audit scope. Reconcile the original C01–C15 gates, not only the new closure checklist.
- Verification log records commands, versions, exit codes, count changes, negative cases, browser states and reproducible steps. Manifest ties evidence to actual HEAD or working-tree hash and synthetic fixture. For screenshots: route, width/height, theme, browser, interaction state and actual inspection notes. Do not submit an uninspected screenshot as evidence of visual review.
- Changed assertions: why previous assertion was wrong or incomplete, what replacement tests, known alternatives, expected pass/fail. Avoid hard-coding new counts as the only acceptance measure.
- Human pilot: preserve or prepare a small protocol for true beginners and returning learners, consent/anonymous notes, guided and independent tasks, time-on-task, errors, hints used, immediate retrieval and later recall. Do not invent participants, timing, retention or effectiveness. Existing 589-minute duration remains author-estimated until calibrated with evidence. If participants are unavailable, mark C15 pending external; do not block feasible corrections or claim full empirical validation.

## 10. Integration and regression plan

### 10.1 Source ownership and generation

Find exact authored declarations for affected IDs in `assets/js/data/data.js` and sibling `data-html-*.js`, `data-css*.js`, `data-js*.js`. Inspect `lesson-builder.js`, `data-helpers.js`, `assets/js/editor/workspace.js`, `assets/js/pages/lesson.js`, `assets/js/pages/course.js`, `assets/js/core/diagram.js`, runner scripts, `scripts/verify.mjs`, `scripts/verify-regressions.mjs`, and browser smoke scripts as relevant. Avoid changing shared renderer/checker logic unless necessary and justified by a focused test. Do not modify unrelated source simply to reduce diff or satisfy a style preference.

Regenerate course index/per-lesson modules, static pages and sitemap using actual current package scripts. Maintain generator determinism; repeated generation yields no unexpected diff. Update SW cache version if shipped content/shell changes require it; preserve visited cache migration, unrelated caches, and actual offline availability. Verify old/new routes, link reachability, asset loads, CSP and no unexpected console/page errors. If changing lesson test counts, update intentionally exact expected totals (385/419 at baseline) from actual authored arrays and explain the count delta; don't remove checks simply to preserve a count. Keep existing quiz distribution, lesson ID and module review contracts meaningful; don't weaken assertions to pass.

### 10.2 Compatibility checks

Use synthetic baseline fixtures only. Compare stable ID/XP/duration/ordering and completion contract before and after. Test a returning learner with old completed records, old quiz achievements, old saved draft on a changed lesson, last visit and course resume, local certificate eligibility, progress import/export, explicit reset and download/recovery. Validate that old drafts are preserved and not auto-executed. A changed task may reject an old unfinished draft: preserve text and clearly communicate the revised task, not a blanket bypass. Inspect old quiz persisted representation before deciding on a migration; avoid new schema unless justified and owner-approved if breaking. Preserve existing project/challenge XP and self-check semantics. Retain all prior storage and offline regression guarantees.

### 10.3 Required commands

Confirm actual `package.json` scripts first; adapt to documented current command names instead of inventing commands. Run from repository root with supported Node 22+ (CI covers 22 and 24). Record each command's actual exit status.

```bash
npm ci --ignore-scripts
# Install existing Playwright browser binaries if needed using repo/CI instructions.
npm run course-index
npm run pages
npm run sitemap
node scripts/make-lesson-data.mjs --check
npm run lint
npm run verify
npm run audit:ui
npm run smoke:browsers
npm run audit:deps
git diff --check
```

Where available, run both supported Node versions; report actual local version and hosted CI separately. Confirm baseline tests that remain applicable still pass and new regressions are not merely structural keyword checks. `audit:ui` should retain the existing zero material overflow, touch-target, contrast, focus, duplicate-ID and long-prose violations. Test representative corrected lessons in both light/dark and desktop/mobile, static reading and guide. Inspect real screenshots or rendered pages if browser available; physical-device and assistive technology coverage remains distinct. Do not claim CI ran on a new unpushed working tree; provide actual local evidence and note remote CI pending owner action. If browser binaries or dependency installation are blocked, report exact error and complete feasible static verification. Do not claim unavailable tests passed.

## 11. Closure acceptance gates

These are additional concrete closure checks mapped to the original Curriculum 2.0 C01–C15 acceptance gates; they do not replace the original gates with weaker ones.

| Gate | Mandatory evidence |
|---|---|
| CL01 — Baseline & scope | Actual SHA/dirty state, preserved lesson IDs/order/XP/routes, scope decision recorded |
| CL02 — Reduced motion | Corrected CSS-15; actual ordinary and reduced hover behavior; old bug reproduced/rejected; learner-check limitations explicit |
| CL03 — Cascade | CSS-03 isolates specificity and order, correct computed colors, relevant negative tests |
| CL04 — Technical accuracy | Seven mandatory lesson rows verified and corrected; references and aligned assessments; adjacent issues disposition |
| CL05 — Async | Deterministic success/failure verified when supported; no fake pending observation; documented safe fallback and unresolved runtime dependency if blocked |
| CL06 — Standalone guide | Actual extracted files executed, click/reset/keyboard/narrow layout verified, correct runtime explanation and links |
| CL07 — Pedagogy | Relevant transfer/drill decisions, hints/solutions and module reviews reconciled; all required inputs supplied; no forced new gates |
| CL08 — Compatibility | Synthetic legacy progress, quiz achievements, draft/resume/XP/certificate and offline contracts preserved |
| CL09 — Generated/static artifacts | Deterministic generation and service worker cache; current index/static/guide parity |
| CL10 — Regression & security | All available mandatory commands pass; no weakened CSP/sandbox/check coverage; known wrong solutions rejected where required |
| CL11 — Evidence | 70-row ledger, prerequisite map, CP-01–30 and CUR-FIX-01–06 tracker, C01–C15 status, verification logs and report actually handed over |
| CL12 — External validation | Pilot and accessibility/physical-device scope truthfully reported; no fabricated results or inflated readiness |

Verdict policy (same intent as predecessor):

- **Ready for owner review:** all material feasible correctness issues resolved, mandatory available checks passed, evidence delivered; owner acceptance still required.
- **Conditional sign-off:** feasible implementation and verification complete but clearly identified external pilot/device/AT or other approved residual remains. State which original and closure gates are partial and why. An unavailable core behavioral test is not automatically a pass; explain impact and decide whether conditional acceptance is justified.
- **Blocked / targeted corrections still required:** material technical/learning defect remains (including known broken CSS-15 solution), unsafe change, mandatory test failure, or essential evidence not delivered. Do not issue an unconditional completion verdict on green CI alone.

An unresolved broad assessment or execution-engine limitation may be handed to the next audit only if current lesson wording and task evidence are truthful and safe. Record the exact learner impact and smallest reproducible case; do not relabel a material defect as an optional enhancement to close the gate. Human pilot unavailability is not a reason to keep changing content indefinitely.

## 12. Final report and handoff

Deliver a concise final report containing:

1. Actual starting SHA, current branch/working-tree state, scope and final verdict.
2. Changed authored files and generated outputs; before/after technical snippets for CSS-15, CSS-03 and JS-15; seven microcopy dispositions and exact references.
3. Behavioral test results (including negative cases, old solution failure, computed values, actual guide interaction sequence) and any learner-check vs independent-regression distinction.
4. Six-package tracker, full CP-01–30 carry-forward status, C01–C15 and CL01–CL12 gates with pass/partial/fail/blocked/not applicable and evidence references.
5. Stable curriculum metadata and quiz answer counts; legacy compatibility and offline/security invariant results.
6. Actual command log and counts, browser availability, representative rendered observations, evidence path/manifest; report what was not run.
7. Remaining limitations and external pilot status. Identify owner decisions separately. No numerical self-score as proof of completion.
8. Handoff to Assessment & Validation Audit: state current actual lesson/challenge check counts; record specific CSS computed-state, async failure, alternative solution, exact-value and keyword-match limitations; retain repro fixtures. Handoff broader execution, project, accessibility, retention and duration calibration issues to their planned audits. Do not begin a full new audit in this corrective pass.

Stop after completing feasible closure work and delivering evidence. No unnecessary curriculum expansion, editor rewrite, brand work, or deployment. Do not delete the evidence bundle before successful owner handover.

### Technical reference starting points

Verify applicable current standards/docs before authoring corrected text; cite relevant section or page in the ledger. These are reference starting points, not claims that this planning pass independently fetched every page.

- WHATWG HTML Living Standard: https://html.spec.whatwg.org/ (forms, submission, srcset/sizes, image resource selection).
- MDN CSS specificity: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Specificity ; reduced motion: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion ; length units: https://developer.mozilla.org/en-US/docs/Web/CSS/length ; var(): https://developer.mozilla.org/en-US/docs/Web/CSS/var
- MDN responsive images: https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images
- W3C Accessible Name and Description Computation: https://www.w3.org/TR/accname-1.2/ ; SVG accessibility mappings: https://www.w3.org/TR/svg-aam-1.0/
- MDN innerHTML: https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML ; FormData constructor: https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData
- MDN async function: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function ; await: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await ; Promise: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise
- Playwright docs: https://playwright.dev/docs/emulation ; use installed API/version and repository test conventions.

## 13. Copy-ready agent starter prompt

Read this entire specification and the preceding Curriculum 2.0 master plan. Execute Curriculum 2.1 as a targeted corrective closure pass from reviewed commit `6105778f185708cb8b993193e7e0efeb08f63661`, adapting to actual current HEAD. Complete CUR-FIX-01 through CUR-FIX-06 and Phases 00–05. Fix CSS-15 reduced-motion hover specificity and CSS-03 confounded experiments, correct the seven named lesson explanations and aligned checks, verify JS-15 success/failure within safe existing runtime capabilities, and execute the exact three-file standalone guide in a real browser. Address the named adjacent issues only after verifying them. Preserve the accepted UI/UX, 70 lesson IDs/order, 17 modules, XP, existing achievements, learner drafts, routes, generated/static/offline behavior and zero-runtime-dependency architecture. Do not weaken sandbox or tests, invent learner results, or start a new assessment-engine rewrite. Regenerate derived artifacts and run mandatory existing verification. Deliver the actual 70-row ledger, tracker, prerequisite map, logs and final gate-based acceptance report in an owner-accessible non-public evidence location. Explicitly identify blocked or external validation. Make actual changes, not just a plan. Stop at closure; do not push, merge or deploy automatically.

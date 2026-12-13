# Pedagogical Validation 2.1 — closure pass

Baseline: 7a6c90bbbf3b3eedaa76cb30a48eb0f2723da67b (PR #46, 1,516 functional checks; 413 assessment fixtures per engine; cache v83 with 204 fingerprints). Target release v84. This is a targeted content/engineering closure pass, not independent learner evidence or a certification of every lesson.

## Workstreams and evidence

| ID | Implementation and evidence | Remaining gate |
| --- | --- | --- |
| PV-15 | Review all 70 quiz stems, options and explanations, 140 distractor hints, and catalog-to-recall prompt coverage. Correct concrete issues described below. | Independent subject reviewer reads every theory block, code example, prompt/answer, and predicate; record judgments, not inferred passes. |
| PV-16 | Clarify HTML-11 persistent-label distinction, HTML-17 fragment behavior and JS-06 null assignment. Correct-option indices remain 0, 0, 1. Adjust the HTML-17 hint to match the new distractor. | Evaluate distractor plausibility and item ambiguity with learners, including other scope/terminology simplifications. |
| PV-17 | JS-01 explains selector, existing HTML, textContent, missing-match behavior, and which supplied code to retain. Keep JS-06 as the deeper DOM lesson. | Observe novice understanding of the scaffold in JS-01–04. |
| PV-18 | Shared escaped recall renderer used by interactive Learn and static page generator. Regenerate all 70 readings with native disclosure, no module script required. Static cache readiness includes the app stylesheet. | Exact whole-generator comparison and no-JS browser tests must pass CI. |
| PV-19 | Representative browser fixtures use the actual authored HTML-17, CSS-06 and JS-01 worked examples. Test duplicate-ID resolution, box widths, variable output and null assignment. | Independent runnable review of all examples, including intentional fragments and examples that require provided HTML. |
| PV-20 | Refine CSS-07 positive-space premise, JS-06 guard and HTML-29 sandbox wording. | Independently evaluate conceptual depth and technical accuracy for each of the 70 recall tasks. |
| PV-21 | 12 optional small cues; cue and complete explanation are separately closed by default. No new grading, hint counter or storage writes. | Observe cue usefulness without treating cue-assisted answers as unaided. |
| PV-22 | 17 additional cumulative module scenarios with explicit lesson references and optional answers; earlier and current concepts linked in interactive course view. First module necessarily starts with current concepts. | Learner retention and cumulative transfer evidence; static course syllabus does not reproduce module reviews. |
| PV-23 | Preserve original challenge/project transfer guidance; add a participant/evaluator split with concrete starter fixtures and scoring anchors. | Independent coding tasks on actual learners. |
| PV-24 | Participant task sheets, evaluator calibration guide and existing learner pilot protocol. Same rubric anchors across phases and tracks; scores and assistance recorded separately. | Independent raters calibrate before recruitment; no study executed. |
| PV-25 | Expand pedagogy inventory and structural gates for cumulative reference order, cues and corrected quiz keys. Render every module and check all generated readings; compare generated artifacts in existing Verify. | Full CI and independent content review. |
| PV-26 | Cross-browser no-JS, progressive disclosure, authored example and offline reading recall regression fixtures; refresh release manifest. | Final-head lint, Verify, UI, security, assessment and browser smoke; real learner/device/production gates remain open. |

## Content decisions

- HTML-11: a placeholder is not a persistent visible label. It may be a fallback accessible name, so the earlier categorical claim was misleading. Keep the associated label as the recommended solution.
- HTML-17: duplicate IDs are invalid, but fragment navigation selects the first matching element in tree order. The distractor no longer suggests the browser ignores every effect of the duplicate. Preserve the stored correct index.
- JS-06: setting textContent on null throws, and optional chaining cannot be an assignment target in the JavaScript syntax taught here. Teach an explicit guard for assignment.
- JS-01: separate variable tracing from the supplied DOM scaffold. Missing selectors are an error, not a new element. The deeper lesson remains JS-06.
- CSS-07: flex-grow distributes positive free space; it does not guarantee natural width when negative free space triggers shrinkage.
- HTML-29: removing sandbox removes its restrictions, not every browser security policy.
- Additional review candidates remain: CSS cascade scope/proximity and writing-mode assumptions, HTML landmarks and accessible-name exceptions, advanced async and storage edge cases. A short quiz can omit details not relevant to its stated scope, but the reader should not infer universal guarantees. Validate against current standards during independent review.
- Original requirements, 426 automated checks, 70 correct-option indices, IDs, 2,410 XP, storage keys/schema, routes, security policies and offline admission rules are unchanged. New recall and cumulative reviews are ungraded practice, not independent mastery. Existing 17 module review prompts remain; the cumulative scenarios supplement them.

## Generated artifact procedure and verification limits

Author lesson wording in the source data modules. Recall is authored in lesson-reviews.json; lessonRecallMarkup is shared by the interactive lesson and the reading generator. On a normal checkout run:

```sh
npm run course-index
npm run pages
npm run sitemap
node scripts/verify-offline-release.mjs --write
npm run lint
npm run verify:pedagogy
npm run verify
npm run smoke:browsers
```

The local checkout in this work environment failed DNS resolution for github.com. The connector was used to produce the generated deltas deterministically, not to hand-edit individual lesson pages: the 70 baseline generated readings were SHA-256-checked against the prior manifest, then the shared recall markup and the single JS-01 theory text change were applied with the generator's escaping and template whitespace. Four generated lesson modules received the same serialized string substitutions as their authored sources; course summary metadata and sitemap inputs are unchanged. Release hashes were recomputed for 70 readings and nine other resources; full generator execution and whole-manifest verification remain CI gates. The test suite must reject stale generated files, not waive the equality checks. Review the final CI results before merge.

## Acceptance and evidence

Use the inventory command from 2.0, now including cues and cumulative references, to conduct an independent content review. Record per-lesson objective alignment, correctness, prerequisites, runnable example results, quiz ambiguity, feedback, recall answer, and requirement/check scope. Reviewers must cite the exact revision and file; use PASS/FAIL/PARTIAL/NOT REVIEWED with reasons. Resolve blockers rather than counting unreviewed rows as passed.

Use [the participant sheets](pedagogy-participant-tasks.md) without sharing [the evaluator guide](pedagogy-scoring-guide.md) before measurement. The original [learner study protocol](pedagogy-learner-study.md) governs consent, data minimization, phase ordering, retention and reporting. No participant sessions, actual retention or independent mastery scores exist for this change. No production deployment or acceptance of CPU isolation, storage atomicity, real-device, WCAG or physical eviction risks is claimed.

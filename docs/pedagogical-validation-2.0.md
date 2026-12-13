# Pedagogical Validation 2.0

Baseline: 4cb9b44e200a67ce2ddc2f098de8d6a1d9b4a6db (PR #45; 1,416 functional verification checks and 413 assessment fixtures per engine). Target: help learners explain, recall, apply, diagnose and transfer concepts, not just complete exercises. No claim of measured learning effectiveness.

## Curriculum and assessment inventory

A targeted source inventory covered all 70 lesson titles/objectives/quiz prompts, 17 module sequences/reviews, 140 authored distractor hints, 6 challenge and 4 project transfer/preparation paths, and the assessment requirement ledger. This is not a comprehensive independent subject-matter review of every explanation, answer or executable predicate.

| Domain | Baseline scope |
| --- | --- |
| HTML | 32 lessons / 8 modules |
| CSS | 19 lessons / 4 modules |
| JavaScript | 19 lessons / 5 modules |
| Quizzes | 70 questions, 3 choices each |
| Automated checks | 389 lesson checks + 37 challenge checks = 426 |
| Requirement ledger | 379 rows: 377 mapped to checks, 2 explicitly manual/scope notes |
| Optional practice | 6 challenges, 4 projects with manual project rubrics |
| New independent recall | 70 prompts and reference explanations, one per lesson |

Run `npm run verify:pedagogy` for structural gates and summary. Run `node scripts/verify-pedagogy.mjs --inventory > pedagogy-inventory.json` to generate a reviewer-only inventory from the actual authored data: objectives, module order and recommended preparation, theory/examples, quiz questions/options/keys/distractor feedback, task requirements, starters/hints/solutions, mapped check labels and project rubric/transfer. Reviewers should not distribute the answer-bearing inventory to study participants before testing. No telemetry or data collection on the site.

## Workstreams and evidence

| ID | Implementation / evidence | Remaining gate |
| --- | --- | --- |
| PV-01 | Targeted full-scope inventory and review pack generator | Independent read-through of each row and all examples |
| PV-02 | Each lesson gains a new-context recall/application question and worked explanation; existing objectives and tasks exported together | Reviewer judges objective alignment and completeness |
| PV-03 | Advisory preparation map covers all 17 modules; verifier checks references are earlier in the published course order | Review actual prerequisite sufficiency with novices; no enforced course lock |
| PV-04 | Native optional disclosure, separate answer reveal; one short question per lesson, no required extra step | Measure comprehension/time and overload on small screens |
| PV-05 | New reference explanations name a mechanism or reason; retain existing readings | Independently check accuracy/readability of all source theory |
| PV-06 | Encourage own attempt, then hint and worked solution, then rebuild; preserve existing starters and reference examples | Observe whether support fades appropriately; avoid measuring copied code as mastery |
| PV-07 | Audit existing quiz structure and both distractor hints; existing correct-answer distribution gates retained | Review each distractor, ambiguity and item difficulty with learners |
| PV-08 | Inventory requirement-to-check mappings; verify labels exist or explicit manual/scope note | Human review of compound criteria; unseen solutions and transfer validity |
| PV-09 | Recall explanation can be compared after an attempt; existing quiz feedback and checks retained | Observe whether feedback actually helps correct misconceptions |
| PV-10 | Return to the Learn panel tomorrow or later in the week; reopening a document starts with answers hidden | Delayed retention study; no automatic schedule, history or reminders |
| PV-11 | Existing 6 challenge and 4 project variation prompts now explicitly call for a separate copy, independent attempt and normal/boundary tests; original grading remains separate | Independent transfer task with blind rubric scoring |
| PV-12 | Study protocol and scoring templates in docs/pedagogy-learner-study.md | Recruit consenting learners; collect actual evidence |
| PV-13 | Define baseline, immediate, delayed and transfer measures; report attrition/denominators and support use | No measured outcome yet; no causal inference from uncontrolled pilot |
| PV-14 | Data gates in Verify; all-lesson render checks, three representative browser scenarios per engine; SHA-256 refresh and cache version bump | Final-head CI, independent subject review and learner evidence |

## Concrete source-review findings

- JS-01 introduces querySelector and textContent as scaffold before JS-06 teaches selectors in detail; JS-02/03/04 also rely on DOM updates. The reading explicitly names this deferred concept. Preserve the sequence for now; ask novices to distinguish the variable/array work from the provided DOM pattern. The JS-M1 review includes the missing-selector concept; verify that learners can explain it rather than assuming mastery.
- HTML-17 has an imprecise option (“no reliable single target”) while the explanation correctly specifies the first matching ID in tree order. The new independent question explicitly distinguishes unique IDs, shared classes and deterministic fragment behavior. A future authored-quiz wording revision should preserve the answer index and regenerate the derived data/pages; it is not silently changed here.
- HTML-03 includes a manual reading-aloud requirement; HTML-24 includes an explicit scope note that sizes is an estimate, not an implemented CSS layout. Both have null mappings in the assessment ledger and are not automatically measured. Their new recall explanations keep the distinction visible.
- Quiz recognition and exact authored exercises can support practice but do not establish unaided coding competence. The lesson Complete panel now states that completion records this exercise rather than independent mastery.
- Challenge and project variation prompts already exist. The new guidance separates novel-task evidence from fixed automated checks and manual self-attestation; it does not demand publication or modifying a saved graded draft.
- No new scoring criteria, answer keys, XP awards or progress schema changes. Existing quiz explanations, objective/theory source and generated readings remain unchanged. The 70 new prompts are supplemental authored content in lesson-reviews.json; available in the interactive lesson Learn stage, not in the no-JS static reading pages. Static reading coverage remains a parity improvement for a later generator-enabled change. Do not edit generated modules or pages by hand.

## Reviewer method

Use the generated inventory to record one row per lesson with objective observable? prerequisite introduced or explicitly scaffolded? factual/technical accuracy? code example runnable? quiz key unambiguous? two distractors plausible and wrong for a useful reason? explanation addresses mechanism? requirement/check alignment (including partial/manual scope)? new recall distinct and answer technically correct? Keep evidence references and severity. Mark each criterion pass/fail/partial/not reviewed with a reason, and do not convert presence of text or a passing automation into an independent review pass. Review HTML semantics/accessibility and actual rendered CSS/JS behavior with representative alternatives. Keep original and alternate solutions in isolated local copies.

Suggested instructional design references: Institute of Education Sciences, [Organizing Instruction and Study to Improve Student Learning](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) (retrieval, delayed review and worked examples alternating with problem solving); AERO, [Spacing and retrieval practice](https://www.edresearch.edu.au/guides-resources/practice-guides/spacing-and-retrieval-practice-guide-full-publication). These motivate design choices; they do not establish Kodingu-specific effects.

## Acceptance

1. Final-head lint, Verify (including pedagogical structure and all-lesson rendering), assessment corpus, UI audit, offline release fingerprints and cross-browser smoke pass.
2. Independent reviewers evaluate all lesson rows, module preparation, challenge/project transfer and check/rubric alignment; record and resolve blockers/ambiguities before claiming review completion.
3. Run the learner pilot using the separate protocol; record outcomes with denominators, missing data, assistance and limitations. Revise on observed misunderstandings. Independent mastery and effectiveness claims need stronger evidence than a convenience pilot.

Local checkout remains blocked by GitHub DNS resolution. Independent full lint/generator/browser execution was not possible; CI must verify final head. No real learner sessions, independent subject review, production deployment or risk acceptance performed. CPU isolation, localStorage atomicity, physical eviction and WCAG/real-device gates remain separate.

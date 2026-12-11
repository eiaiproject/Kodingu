# Independent learner validation toolkit — 2.0

Status: NOT RUN. This is a ready-to-run protocol, not learner evidence. Use a disposable local browser profile, fictional content and local copies of work. Participation is voluntary; explain purpose, obtain informed consent, allow withdrawal and avoid collecting personal identifiers. Do not request account details, private drafts, or publication. Use anonymous study IDs and restricted local evidence storage. Agree retention/deletion with participants and collect only what the study needs.

## Pilot design

Recruit a small exploratory cohort of adult beginners (suggest 6–12 per planned track if feasible, not a powered effectiveness study). Record prior experience and language comfort; do not treat those who skip sessions as zero-scoring participants. Pre-register the rubric, task variants, support policy and analysis before recruitment; balance variant order to reduce form/order effects. Use the same time allowance and permitted tools across independent measurement tasks. Offer accommodations and record their use without penalizing accessibility needs.

| Phase | Procedure | Evidence |
| --- | --- | --- |
| Baseline (before learning) | Parallel task A/B, 10–15 minutes; no Kodingu solution or hints. Record attempted steps, explanation and independent score. | Baseline score and prior experience |
| Learning | Selected lessons and original task; permit regular scaffolding and support. Observe difficulty, quiz misconceptions, hint/solution use, errors and recovery. | Completion and checks separately from independent score |
| Immediate post | Other parallel task, same time/tools; separate local copy, no reference answer. Ask for explanation and a boundary-case test. | Unaided score and assistance flag |
| Delayed (7–14 days) | New form C without looking at notes first. Record days since learning and any intervening practice. | Retention and missing follow-up |
| Transfer | Novel problem with changed context or input; no authored solution. | Independent artifact, reasoning, test evidence |
| Debrief | Which concept remained unclear, what support was useful, what would you do differently? | Anonymous qualitative themes |

Use original Kodingu checks only as practice evidence. If the learner needs a hint during measurement, log it as assistance; report assisted performance separately, not as independent success. Accessibility tools are accommodations, not conceptual hints. A participant can stop at any time. Do not withhold learning support during practice merely for a study result.

## Parallel independent tasks

Give only task instructions to the learner, not the evaluator rubric. Randomize A/B between baseline and immediate; C is for delayed review. Use a plain editor/local browser and identical tool availability. Each task targets one skill bundle, not all 70 lessons.

| Track / lessons | A | B | C (delayed) | Observable rubric dimensions |
| --- | --- | --- | --- | --- |
| HTML structure (01,02,04,05,10,17) | Make a library event page with title/lang, meaningful heading hierarchy, equipment list, ordered schedule and jump to schedule. | Make a museum workshop page with title/lang, meaningful hierarchy, materials list, ordered instructions and jump to instructions. | Make a garden club page with title/lang, headings, supplies and ordered steps plus jump link. | Valid meaningful structure; appropriate list/heading semantics; unique fragment target works; explains why list types differ. |
| CSS layout (02,06,07,09,11,12) | Style a two-card workshop layout: single column narrow, two equal tracks wide, safe padding/width and long title. | Style a two-card book layout with the same responsive constraints and a long book title. | Style a two-card menu layout with the same constraints and a long dish name. | Correct selectors; sizing and spacing avoid unintended overflow; breakpoint works on both sides; explains min-size/box choice. |
| JS state (01,03,04,05,06,07,08) | Given an HTML counter and Add/Reset buttons, track visits and show the count plus numbered list; reset clears both. | Given equivalent markup, track completed reading sessions and show count/list; reset clears both. | Track garden observations with equivalent Add/Reset behavior. | State and DOM agree; event registration and function behavior correct; Add/Add/Reset/Add yields one item and count 1; explains state/render relationship. |

For CSS supply equivalent HTML structures with different text and class names matched to the prompt; for JS supply equivalent named controls and empty output elements, no implementation code. Counter tests run only on participant-authored, reviewed code in a disposable environment; don't run unfamiliar pasted scripts outside the sandbox. Use a narrow and wide viewport for CSS, and explicitly check repeated/reset sequences for JS. Explain test scope and inspect unexpected behavior. Pilot results for these bundles cannot be generalized to every course lesson.

## Novel transfer task bank

Choose one challenge/project after the corresponding original practice. The evaluator checks behavior and explanation, not a string match with reference code.

| Original | Novel task | Evidence |
| --- | --- | --- |
| extra-html-01 | Build a community meeting card with a different real-format date and link to an agenda section. | Machine-readable time and working fragment; explain ID/date choices. |
| extra-html-02 | Build a books/pages table with row and column headers. | Caption, correct header associations; inspect a data cell's context. |
| extra-css-01 | Build a two-region boarding pass for a fictional event. | Grid, reusable token and responsive change; test narrow/wide. |
| extra-css-02 | Style a long testimonial with a citation and varied wrapping. | Quote/attribution layout; no unintended overflow narrow or wide. |
| extra-js-01 | Build a three-tab help panel. | Selection, visibility, keyboard wrap and focus; test first/last tabs. |
| extra-js-02 | Count words in a reading note including blank and repeated whitespace. | Input handling, normal/empty/whitespace cases; explain splitting. |
| project-recipe | Create assembly instructions with components and steps. | Meaningful lists/headings, jump link and narrow readability. |
| project-reading | Create a readable interview article with a long quote. | Measure, spacing, contrast and narrow layout; explain design. |
| project-counter | Create an observation tracker with Remove last. | Add/remove/reset, empty-list handling and synchronized count/list. |
| project-studio | Create a site for a fictional community group with a distinct audience. | Semantic structure, responsive layout, one usable interaction; document test and tradeoff. |

## Scoring rubric and reporting

For each task define four observable dimensions before testing: core concept, implementation/behavior, test or diagnosis, explanation. Score each 0 (not demonstrated or wrong), 1 (partially correct with a material gap), or 2 (meets the specified behavior and reasoning). Use an anchored example for each dimension in the track/task before recruitment. Score independent attempts out of 8; record assistance separately. Have a second reviewer score anonymized artifacts without knowing phase/order where feasible; resolve disagreements and report initial agreement. Do not award points merely for XP, use of terminology, or code copied from a solution.

Record one row per participant/phase:
```csv
study_id,track,variant,phase,commit,device_browser,prior_experience,days_since_learning,minutes,core_0_2,implementation_0_2,test_0_2,explanation_0_2,assisted,hint_count,solution_viewed,completed,missing_reason,evidence_ref,reviewer
```
Keep qualitative observations separately by anonymous ID. Record the denominator enrolled, attempted, completed independently, assisted and missing for each phase. Report median and range (or distribution) for independent scores; paired immediate minus baseline and delayed minus immediate among participants with both valid observations; delayed completion rate and missingness. Report transfer scores and which dimensions failed, not just a single average. Report time and hint/solution use as context. Distinguish observed association from causation; small convenience samples, repeated testing and practice between sessions can affect outcomes. Do not claim a retention percentage for participants who never returned.

Before declaring a pilot acceptable, agree a practical target with the project owner (for example an exploratory majority reaching at least 6/8 on independent transfer with no zero on core concept, plus no recurring blocker). Report exact counts and confidence limitations, not a universal mastery threshold. If a pattern of misconceptions appears, revise the affected material and retest with new participants. A controlled comparison or appropriately designed larger study is needed for stronger effectiveness claims.

## Evidence review

Document exact deployed/checkout revision, test materials and rubric version, participant inclusion criteria, accommodations, study conditions, consent process, raw anonymized results, attrition, reviewer disagreement, learning issues and follow-up decisions. Do not upload private participant material to a public repository. Only share de-identified aggregates and excerpts with permission. Preserve the existing manual WCAG/real-device plan separately.

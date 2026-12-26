# Evaluator calibration guide — Pedagogical Validation 2.1

Evaluator-only material. Do not provide anchors or answers during independent measurement. Read pedagogy-learner-study.md for consent, procedure, assistance policy and reporting. Use the same scoring anchors for variants A/B/C. Accommodations are not conceptual assistance. Avoid collecting identifying information or private drafts.

## Four dimensions, each 0–2

A score of 2 requires observable evidence. A score of 1 represents partial achievement with a material omission. A score of 0 means absent or incorrect. Score actual submitted work and reasoning, not terminology, elapsed time, XP or completion. Mark incomplete/missing evidence separately; a missing session is not a zero-scored attempt.

| Track / dimension | 0 | 1 | 2 |
| --- | --- | --- | --- |
| HTML core concept | No meaningful hierarchy/list distinction | One correct semantic choice, others confused | Correct hierarchy and list choices with reasoning |
| HTML implementation | No usable document/jump | Mostly meaningful markup but missing structure or broken target | Complete document, meaningful structure, unique working fragment |
| HTML testing | No meaningful check | Checks rendering or link but not both structure/link | Demonstrates link and checks heading/list structure |
| HTML explanation | Cannot explain choice | Describes result without mechanism | Explains ordered vs unordered and fragment ID relationship |
| CSS core concept | Fixed layout or selectors unrelated to cards | Partial responsive or sizing concept | Correct selectors, track sizing, box sizing and responsive reasoning |
| CSS implementation | Layout fails both target widths | One layout works or long content causes overflow | One/two equal tracks at specified widths, padding/border/gap, no unintended page overflow |
| CSS testing | No width test | Tests one width or omits long title | Records 375 and 768 px results including long title/overflow |
| CSS explanation | Cannot explain layout | Names property but not its effect | Explains breakpoint and sizing/minimum/wrapping choices |
| JS core concept | No persistent state/event distinction | State or handlers partially correct | Single consistent state and event/render relationship |
| JS implementation | Count/list do not respond correctly | Add or Reset works, other behavior or sync fails | Start zero, Add numbers items, Reset clears count/list |
| JS testing | No behavioral sequence | Tests simple click only or partial sequence | Records Add/Add/Reset/Add plus repeated reset and expected results |
| JS explanation | Cannot explain state/render | Describes click outcome only | Explains where state lives and why both outputs stay synchronized |

Do not require a particular variable name, exact selector syntax, visual style or implementation when an equivalent solution demonstrates the target concepts. A working implementation without explanation can earn implementation points but not automatically explanation points.

## Calibration examples

- HTML: both lists correct, document complete except jump target mismatches, only heading order checked, correct explanation of both list semantics and fragment relationship: core 2, implementation 1, testing 1, explanation 2 = 6/8.
- CSS: correct responsive grid, overflow at 375 px from long title, both widths tested and issue reported, explains track minimum and breakpoint: core 2, implementation 1, testing 2, explanation 2 = 7/8.
- JS: Add updates count and list, Reset clears list only, only Add tested, explains shared state but cannot describe why Reset failed: core 1, implementation 1, testing 1, explanation 1 = 4/8.
- A learner who requested a conceptual hint and then produced a correct result may receive 8/8 for observed work, flagged assisted; exclude from the independent-success numerator and report separately.

These examples illustrate scoring, not acceptable learner outcomes. Calibrate two reviewers on sample artifacts before recruitment. Score independently while blinded to phase/order where feasible. Record both initial dimension scores, disagreements and final resolved scores; do not silently average away material disagreements.

## Transfer anchors

For each assigned task define all four dimensions before recruitment. Use the common 0/1/2 rule above with the following full-credit targets; partial credit requires a documented material gap. For testing, require the normal and edge case named here. For explanation, require the mechanism or tradeoff, not a copied description.

| Task | Core concept | Implementation | Testing | Explanation |
| --- | --- | --- | --- | --- |
| HTML event | Date semantics and fragment | Machine-readable time; unique working agenda target | Date value and navigation | Why datetime and id differ from visible text |
| HTML table | Row/column associations | Caption and meaningful headers | Identify headers for one data cell | Why table relationships matter |
| CSS boarding pass | Reusable value and responsive layout | Two usable regions at required widths | Narrow/wide | Breakpoint and token choice |
| CSS testimonial | Reading measure and wrapping | Readable quote/attribution without unintended overflow | Long title/word and two widths | Measure and wrapping decision |
| JS tabs | Selection, visibility, focus | Three tabs; keyboard and selected panel stay consistent | First/last wrap | Event and state/focus relation |
| JS words | Input normalization | Correct counts for ordinary, empty and repeated whitespace | All three cases | Why normalize/handle empty before counting |
| Recipe | Semantic components/steps | Meaningful structure and jump target | Narrow viewport, link | List type and target relationship |
| Reading | Measure, spacing, contrast | Readable article with quote and attribution | Two widths and contrast review | Design tradeoff |
| Counter | State invariants | Add/remove/reset keep list/count synchronized | Empty remove and mixed sequence | State/render relationship |
| Studio | Integration of structure, layout, interaction | Fictional site with meaningful structure, responsive layout, usable interaction | Two widths and interaction normal/edge | Audience decision and limitation |

## Evidence worksheet

Record only anonymous study IDs. Store artifacts in a restricted local location agreed with participants. The following is a schema example, not actual evidence:

```csv
study_id,track,variant,phase,commit,rubric_version,days_since_learning,minutes,core_0_2,implementation_0_2,test_0_2,explanation_0_2,assisted,assistance_reason,accommodation_used,completed,missing_reason,evidence_ref,reviewer
```

Keep separate rows for reviewers until adjudication. Before analysis, select the final adjudicated row for each participant/phase; never count two ratings as two participants. For complete attempted work, sum four scores (0–8). Report the enrolled/attempted/completed/assisted/missing denominator separately; no score imputation for absent sessions. Report paired immediate-baseline and delayed-immediate only for matched valid observations, state the exact denominator, and report independent transfer separately. Define the owner-approved acceptance threshold in advance. Small convenience studies do not establish causality or universal mastery.

Record recurring misconceptions with lesson IDs, evidence, severity, proposed content change and follow-up. Do not commit personal or identifiable study evidence to the public repository.

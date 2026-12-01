import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function writeGateReports(out, summary, { fixtures, perEngine, all, contracts }) {
  const recorded = (name) => summary.commands.find((command) => command.name === name);
  const verifyCommand = recorded('verify');
  const verifyLog = verifyCommand ? await readFile(join(out, verifyCommand.log), 'utf8') : '';
  const logHas = (text) => verifyLog.split('\n').some((line) => line.includes('ok    ') && line.includes(text));
  const verified = (...markers) => verifyCommand?.exitCode === 0 && markers.every(logHas);
  const corpusMatches = (...ids) => {
    const selected = fixtures.filter(({ exerciseId }) => ids.includes(exerciseId));
    return selected.length > 0 && selected.every(({ id, expected }) =>
      all(id, (row) => row.result === expected && row.missedCriteria.length === 0));
  };
  const fullCorpus = Object.values(perEngine).every(({ FP, FN, interruptions, criterionMismatches }) =>
    FP + FN + interruptions + criterionMismatches === 0);
  const native = verified('css-15: native reduced-motion hover can differ', 'css-15: authored / reduce', 'css-17: native pointer hover', 'css-17: native Tab focus');
  const scopedJs = corpusMatches('js-01', 'js-06', 'js-10', 'js-16', 'js-18', 'js-19');
  const commandsPass = ['lint', 'verify', 'chromium', 'firefox', 'webkit', 'ui', 'deps', 'smoke'].every(
    (name) => recorded(name)?.exitCode === 0);
  const rows = [
    ['AV-01', summary.baseline.comparable > 0, `${summary.baselineChecks} baseline predicates inventoried. ${summary.baseline.comparable} compatible paired runs.`],
    ['AV-02', corpusMatches('html-21'), 'Robots metadata fixtures by engine.'],
    ['AV-03', corpusMatches('css-12'), 'Layout, breakpoint, gap and override fixtures.'],
    ['AV-04', corpusMatches('css-18'), 'Sizing, overflow, image-fit and boundary fixtures.'],
    ['AV-05', corpusMatches('js-05'), 'Callable tax and disconnected totals fixtures.'],
    ['AV-06', corpusMatches('js-15'), 'Controlled fulfillment, rejection, pending and malformed payload fixtures.'],
    ['AV-07', corpusMatches('js-17'), 'Changed fields, repeated topics and resubmission fixtures.'],
    ['AV-08', corpusMatches('html-01', 'html-02', 'html-16'), 'Document, heading and metadata fixtures.'],
    ['AV-09', corpusMatches('html-11', 'html-17', 'html-27'), 'Label ownership, IDs and grouping fixtures.'],
    ['AV-10', corpusMatches('html-05', 'html-07', 'html-09', 'html-14', 'html-15'), 'Lists, quotes, figures and tables.'],
    ['AV-11', corpusMatches('html-21', 'html-22', 'html-23'), 'Metadata, URLs and JSON-LD.'],
    ['AV-12', corpusMatches('html-24', 'html-25', 'html-29', 'html-30', 'html-31'), 'Responsive images, captions, iframe, canvas and SVG.'],
    ['AV-13', corpusMatches('css-01', 'css-02', 'css-03', 'css-15'), 'CSSOM declaration and equivalent source fixtures.'],
    ['AV-14', corpusMatches('css-03', 'css-06', 'css-12'), 'Computed cascade, box geometry and layout.'],
    ['AV-15', corpusMatches('css-11', 'css-12', 'css-18', 'extra-css-01'), 'Viewport and boundary cases through the runner.'],
    ['AV-16', native, 'Chromium development tests exercise native pointer hover, keyboard focus and reduced motion. Learner checks inspect authored declarations. Manual QA remains open.'],
    ['AV-17', scopedJs, 'Construct mutations and measured observations in the six corrected JavaScript lessons. Source patterns have bounded recognition.'],
    ['AV-18', corpusMatches('js-05', 'js-09', 'js-10', 'js-13', 'js-14'), 'Function, object, array, closure and class fixtures.'],
    ['AV-19', corpusMatches('js-06', 'js-07', 'js-08', 'js-17'), 'Selector, event, form and state fixtures.'],
    ['AV-20', corpusMatches('js-18', 'js-19'), 'Storage round trip, changed read-back and console arguments.'],
    ['AV-21', corpusMatches(...contracts.filter(({ exerciseId }) => exerciseId.startsWith('extra-'))
      .map(({ exerciseId }) => exerciseId)), 'All extra challenges in the three-engine corpus.'],
    ['AV-22', verified('wrong count, duplicate or reordered IDs and malformed values'), 'Strict runner protocol regression.'],
    ['AV-23', verified('truthy, thrown and unsupported pending results interrupt', 'editing during a run clears'), 'Interruption, pending and stale results.'],
    ['AV-24', summary.structuredDetails > 0, `${summary.structuredDetails} current checks have structured or custom details. Other checks use their criterion labels.`],
    ['AV-25', summary.hints === 2 * summary.quizzes && verified('quiz accepts the documented answer'), 'Automated quiz key and distractor-hint evidence. Independent subject review remains open.'],
    ['AV-26', verified('Finish without a settled Check cannot award XP'), 'Completion eligibility regression.'],
    ['AV-27', verified('unversioned legacy data migrates', 'import drops malformed history'), 'Migration and canonical XP checks.'],
    ['AV-28', fullCorpus && summary.measured === summary.requirements, `${summary.measured}/${summary.requirements} requirements have a mapped check with pass and rejection observations on all engines.`],
    ['AV-29', commandsPass, 'Local command logs and three browser result sets. Hosted CI was not observed.'],
    ['AV-30', null, 'Bundle staged for owner review. Receipt and sign-off require owner action.']
  ];
  const avObserved = (id) => rows.find(([key]) => key === id)?.[1];
  const alternatives = fixtures.filter(({ kind }) => kind === 'alternative');
  const limited = alternatives.filter(({ alternativeKind }) => alternativeKind === 'construct-limited').length;
  const gates = [
    ['A01', avObserved('AV-01'), 'Baseline reconciliation and compatible paired evaluation.'],
    ['A02', summary.measured === summary.requirements, `Explicit requirement map and measured check coverage. ${summary.notedRequirements} rows document specific evidence limits in the contract ledger.`],
    ['A03', ['AV-02', 'AV-03', 'AV-04', 'AV-05', 'AV-06', 'AV-07'].every(avObserved), 'Priority regressions measured on all three engines.'],
    ['A04', alternatives.length === summary.contracts && fullCorpus, `${alternatives.length} labeled alternatives passed per engine, including ${limited} construct-limited example.`],
    ['A05', fullCorpus, 'Invalid fixture rejection and failed-criterion assertions.'],
    ['A06', ['AV-08', 'AV-09', 'AV-10', 'AV-11', 'AV-12'].every(avObserved), 'HTML domain fixtures.'],
    ['A07', native, 'CSS declaration, computed, viewport and native development evidence. Manual native-state QA is open.'],
    ['A08', scopedJs && avObserved('AV-18') && avObserved('AV-19'), 'JavaScript construct, runtime and changed-input fixtures.'],
    ['A09', avObserved('AV-22') && avObserved('AV-23'), 'Protocol, interruption and stale-run verifier output.'],
    ['A10', avObserved('AV-25'), 'Quiz UI and distractor coverage. Independent review is open.'],
    ['A11', avObserved('AV-24'), 'Criterion-level feedback with structured details for a subset.'],
    ['A12', avObserved('AV-26'), 'Completion and XP verifier output.'],
    ['A13', avObserved('AV-27'), 'Legacy storage and import verifier output.'],
    ['A14', commandsPass && fullCorpus, 'Local verification, audits, smoke checks and all three corpora.'],
    ['A15', verified('CSP allows the sandboxed preflight worker', 'CSP allows the sandboxed preflight frame'), 'Preflight and CSP regressions. Review scope includes sandboxed runner observations.'],
    ['A16', null, 'Evidence staged for handoff. Owner receipt and acceptance are open.']
  ];
  const limitations = new Map([
    ['AV-16', 'Manual native-state QA'],
    ['AV-17', 'Bounded source recognition and call tracing'],
    ['AV-24', 'Structured feedback for a subset of checks'],
    ['AV-25', 'Independent quiz review'],
    ['A02', 'Direct proof for every part of compound requirements'],
    ['A07', 'Learner-side native-state proof and manual QA'],
    ['A10', 'Independent quiz review'],
    ['A11', 'Structured feedback for all criteria']
  ]);
  const observationStatus = (id, result) => {
    if (result === null) return 'Owner action pending';
    if (!result) return 'Missing or failing';
    return limitations.has(id) ? 'Partial' : 'Observed';
  };
  const report = (title, entries) => `# ${title}

| ID | Automated evidence | Scope |
|---|---|---|
${entries.map(([id, result, scope]) => `| ${id} | ${observationStatus(id, result)} | ${scope} |`).join('\n')}

These statuses describe the evidence in this bundle. Owner acceptance and waiver decisions are separate.

${entries.filter(([id, result]) => result && limitations.has(id)).map(([id]) =>
    `- ${id} remains partial. ${limitations.get(id)}.`).join('\n')}
`;
  const { baseline, commands } = summary;
  const readme = `# Kodingu Assessment 2.1 evidence

| Browser | Fixtures | Valid accepted | Invalid rejected | False accepts | False rejects | Interruptions | Criterion mismatches |
|---|---:|---:|---:|---:|---:|---:|---:|
${Object.entries(perEngine).map(([engine, r]) => `| ${engine} | ${r.fixtures} | ${r.TP} | ${r.TN} | ${r.FP} | ${r.FN} | ${r.interruptions} | ${r.criterionMismatches} |`).join('\n')}

The corpus exercises ${summary.contracts} contracts and ${summary.checks} checks. ${summary.targeted} fixtures assert named failed criteria. ${summary.measured} of ${summary.requirements} mandatory requirements have a mapped check that passes the authored fixture and fails at least one labeled negative on every engine. One fixture can demonstrate several requirements when the same observed condition is part of each. A requirement row records observed coverage of mapped checks. Compound conditions, exact construct recognition and unseen solutions can require additional tests. These counts describe this finite corpus.

## Baseline

Pinned revision \`${baseline.sha}\`, evaluated with its actual Chromium runner. ${baseline.comparable} of ${baseline.attempted} attempted fixtures qualify for paired comparison under matching requirements, preview and supplied sources.

| Paired result | Baseline | Current |
|---|---:|---:|
${['TP', 'TN', 'FP', 'FN', 'interruptions'].map((key) => `| ${key} | ${baseline.baseline[key]} | ${baseline.current[key]} |`).join('\n')}

${Object.entries(baseline.exclusions).map(([reason, count]) => `- ${count} excluded. ${reason}`).join('\n')}

The raw baseline file retains all observations. The paired report records exclusions per fixture. Baseline lineage uses exact labels for continuing criteria and explicit links for renamed, split and merged predicates. A matching predicate source describes the authored expression, with helper and runner behavior subject to the revision.

## Boundaries

- CSS-15 and CSS-17 state checks inspect declarations. Development tests exercise the authored CSS in a native browser. The CSS-15 development regression measures a higher-specificity override that moves the card despite the expected declaration.
- JavaScript checks combine bounded source patterns, observed calls and output. An unrelated valid API call can satisfy a call-observation check. For example, JS-06 records a selection of the actual note nodes. The output checks verify changes to those nodes independently.
- Legacy source-pattern criteria and examples vary in precision across the course. Shared coverage and inferred constructs are documented in the contract ledger.
- Manual native-state QA, assistive-technology testing, independent quiz review and owner acceptance have no recorded sign-off in this run.

## Local timings

| Browser | Median fixture (ms) | p95 fixture (ms) |
|---|---:|---:|
${Object.entries(summary.durationMs).map(([engine, { median, p95 }]) => `| ${engine} | ${median} | ${p95} |`).join('\n')}

## Reproduce

The command logs record the local invocation and exit code. To repeat the comparison, create a clean worktree at the pinned revision and pass its path as the third argument to \`scripts/assessment/corpus.mjs\`. That run writes the baseline snapshot beside its result. A zero exit in baseline mode means the evaluation ran successfully. The JSON reports mismatches.

The generator expects \`chromium.json\`, \`firefox.json\`, \`webkit.json\`, \`baseline-raw.json\`, \`baseline-exercises.json\`, and \`commands.json\` in an input directory. Run \`npm run assessment:evidence -- --inputs=PATH --out=PATH\` with those inputs. The command manifest stores each command, exit code and readable log path.

## Commands

| Command | Exit | Log |
|---|---:|---|
${commands.map(({ command, exitCode, log }) => `| \`${command}\` | ${exitCode} | [log](${log}) |`).join('\n')}

See [work-package tracker](work-package-tracker.md), [acceptance evidence](acceptance-report.md), [exercise contracts](exercise-contracts.json), [fixture manifest](fixture-manifest.json), [baseline predicate ledger](baseline-check-ledger.json) and [quiz ledger](quiz-review-ledger.json).
`;
  await Promise.all([
    writeFile(join(out, 'work-package-tracker.md'), report('Work-package evidence', rows)),
    writeFile(join(out, 'acceptance-report.md'), report('Acceptance evidence for owner review', gates)),
    writeFile(join(out, 'README.md'), readme)
  ]);
}

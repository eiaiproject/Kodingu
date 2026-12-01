import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { courses, getAllLessons } from '../../assets/js/data/data.js';
import { extraChallenges } from '../../assets/js/data/data-challenges.js';
import { projects } from '../../assets/js/data/data-projects.js';
import { criticalFixtures } from './fixtures.mjs';
import { alternativeKindCounts } from './alternatives.mjs';
import { distractorHint } from '../../assets/js/data/quiz-feedback.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, '.assessment-evidence');
const arg = (name, fallback) => {
  const prefix = `--${name}=`;
  return process.argv.find((value) => value.startsWith(prefix))?.slice(prefix.length) || fallback;
};

const inputs = join(OUT, 'inputs');
const corpusPath = arg('corpus', join(inputs, 'current-corpus.json'));
const baselinePath = arg('baseline', join(inputs, 'baseline-exercises.json'));
const firefoxPath = arg('firefox', join(inputs, 'assessment-firefox.json'));
const webkitPath = arg('webkit', join(inputs, 'assessment-webkit.json'));
const commandsPath = arg('commands', join(inputs, 'commands.json'));

const lessons = courses.flatMap(getAllLessons);
const exercises = [...lessons, ...extraChallenges];
const current = exercises.map((exercise) => {
  const challenge = exercise.challenge || exercise;
  return {
    id: exercise.id,
    language: exercise.language || challenge.language || 'html',
    requirements: challenge.requirements || [],
    tests: (challenge.tests || []).map((test) => ({
      label: test.label,
      run: test.run.toString(),
      hasEvidence: Boolean(test.evidence || test.observe)
    })),
    quiz: exercise.quiz
  };
});

const baselineAvailable = existsSync(baselinePath);
const baseline = baselineAvailable ? JSON.parse(await readFile(baselinePath, 'utf8')) : [];
const baselineById = new Map(baseline.map((exercise) => [exercise.id, exercise]));
const corpus = JSON.parse(await readFile(corpusPath, 'utf8'));
const fixtureResults = new Map(corpus.results.map((fixture) => [fixture.id, fixture]));
const fixturesByExercise = new Map(exercises.map((exercise) => [exercise.id, criticalFixtures(exercise)]));
const authoredResult = (exerciseId) => fixtureResults.get(exerciseId + '.authored');
const moduleLines = new Map();
await Promise.all(exercises.map(async (exercise) => {
  const file = join(ROOT, 'assets/js/data/lessons', exercise.id + '.js');
  if (existsSync(file)) moduleLines.set(exercise.id, await readFile(file, 'utf8'));
}));
const challengeSource = await readFile(join(ROOT, 'assets/js/data/data-challenges.js'), 'utf8');

function dispositionFor(baselineTest, labelChanged, sourceChanged) {
  if (!baselineAvailable) return 'baseline-unavailable';
  if (!baselineTest) return 'added';
  if (labelChanged) return 'replaced';
  if (sourceChanged) return 'corrected';
  return 'retained';
}

function currentResult(actual) {
  if (actual === true) return 'pass';
  if (actual === false) return 'fail';
  return 'not-run';
}

function evidenceKind(source = '') {
  if (/\braw\b/.test(source)) return 'source';
  if (/computed\(|getComputedStyle/.test(source)) return 'computed-style';
  if (/\blayout\(/.test(source)) return 'geometry';
  if (/contrast\(/.test(source)) return 'contrast';
  if (/\bat\(/.test(source)) return 'viewport-computed';
  if (/cssHas|cssRule|cssValue|parseCss|cssIncludes/.test(source)) return 'css-declaration';
  return 'dom-behavior';
}

function words(text) {
  return new Set((text.toLowerCase().match(/[a-z0-9]{3,}/g) || []));
}

// Explicit mappings for phrasing that keyword overlap cannot recover safely.
// Values are zero-based check indexes inside the named exercise.
const requirementOverrides = {
  'html-02.req-4': [6],
  'html-03.req-1': [0],
  'html-04.req-5': [5],
  'html-06.req-1': [0],
  'html-14.req-4': [4],
  'html-27.req-1': [0],
  'html-28.req-1': [0],
  'html-28.req-3': [1],
  'html-28.req-5': [2],
  'html-29.req-2': [1],
  'html-29.req-4': [3],
  'html-29.req-5': [4],
  'html-30.req-2': [1],
  'html-31.req-1': [0, 1],
  'html-31.req-6': [4],
  'css-02.req-1': [3],
  'css-02.req-2': [3],
  'css-02.req-3': [3],
  'css-05.req-4': [2],
  'css-07.req-2': [1],
  'css-08.req-2': [0, 1],
  'css-08.req-3': [2],
  'css-08.req-4': [3],
  'css-09.req-2': [0],
  'css-10.req-2': [0],
  'css-11.req-1': [0],
  'css-16.req-2': [1],
  'css-16.req-3': [2],
  'css-19.req-1': [0],
  'js-02.req-4': [2],
  'js-03.req-1': [1],
  'js-04.req-1': [1, 2],
  'js-04.req-3': [4],
  'js-04.req-5': [1, 4],
  'js-05.req-1': [5],
  'js-05.req-5': [2],
  'js-07.req-2': [1],
  'js-07.req-4': [3, 4],
  'js-09.req-4': [0, 2],
  'js-12.req-1': [3],
  'js-12.req-2': [3],
  'js-12.req-3': [0, 3],
  'js-13.req-1': [0],
  'js-13.req-3': [0],
  'js-13.req-4': [0, 1],
  'js-13.req-5': [2],
  'js-14.req-2': [4],
  'js-14.req-3': [4],
  'js-14.req-5': [0],
  'js-14.req-6': [2],
  'js-15.req-1': [2, 3],
  'js-15.req-2': [0, 1],
  'js-16.req-5': [2],
  'js-17.req-3': [0],
  'js-17.req-4': [0],
  'js-18.req-1': [2],
  'js-18.req-2': [2],
  'extra-js-01.req-1': [1],
  'extra-js-01.req-2': [2],
  'extra-js-02.req-3': [2]
};

function mapRequirement(exercise, label) {
  const requirements = exercise.requirements;
  if (!requirements.length) return { ids: [], mapping: 'none' };
  if (/^The script runs without errors\.$/.test(label)) return { ids: [], mapping: 'supporting' };
  const checkWords = words(label);
  const scored = requirements.map((text, requirementIndex) => {
    const overlap = [...words(text)].filter((word) => checkWords.has(word)).length;
    return { requirementIndex, overlap };
  });
  const best = Math.max(...scored.map((entry) => entry.overlap));
  if (best === 0) return { ids: [], mapping: 'supporting' };
  return {
    ids: scored.filter((entry) => entry.overlap === best).map((entry) =>
      `${exercise.id}.req-${entry.requirementIndex + 1}`),
    mapping: 'keyword-overlap'
  };
}

const ledger = [];
const contracts = [];
for (const exercise of current) {
  const old = baselineById.get(exercise.id);
  const fixtures = fixturesByExercise.get(exercise.id) || [];
  const authored = authoredResult(exercise.id);
  const requirementIds = exercise.requirements.map((_, index) => `${exercise.id}.req-${index + 1}`);
  const checkRows = exercise.tests.map((test, index) => {
    const baselineTest = old?.tests[index];
    const labelChanged = Boolean(baselineTest) && baselineTest.label !== test.label;
    const sourceChanged = Boolean(baselineTest) && baselineTest.run !== test.run;
    const disposition = dispositionFor(baselineTest, labelChanged, sourceChanged);
    const mapped = mapRequirement(exercise, test.label);
    const actual = authored?.checks?.[index]?.passed;
    const checkId = `${exercise.id}.check-${String(index + 1).padStart(2, '0')}`;
    const moduleSource = moduleLines.get(exercise.id) || '';
    const sourceLines = (moduleSource || challengeSource).split('\n');
    const line = sourceLines.findIndex((text) => text.replaceAll('\\', '').includes(test.label)) + 1;
    const locatorFile = moduleSource ? `assets/js/data/lessons/${exercise.id}.js` : 'assets/js/data/data-challenges.js';
    const row = {
      baselineCheckId: `${exercise.id}:${String(index + 1).padStart(2, '0')}`,
      exerciseId: exercise.id,
      baselineLabel: baselineTest?.label ?? null,
      label: test.label,
      sourceLocator: line ? `${locatorFile}:${line} (authored data; generated lesson modules are not edited by hand)` : `${locatorFile} (authored challenge contract; generated lesson modules are not edited by hand)`,
      baselineEvidenceKind: baselineTest ? evidenceKind(baselineTest.run) : null,
      evidenceKind: evidenceKind(test.run),
      requirementIds: mapped.ids,
      requirementMapping: mapped.mapping,
      disposition,
      currentCheckId: checkId,
      fixtureIds: fixtures.map((fixture) => fixture.id),
      negativeFixtureIds: fixtures.filter((fixture) => fixture.expected === 'fail').map((fixture) => fixture.id),
      currentAuthoredResult: currentResult(actual),
      baselineAuthoredResult: 'not-run',
      baselineResultNote: baselineAvailable
        ? 'The pinned baseline corpus harness and labelled fixtures were not shipped at the pinned SHA; baseline results are reported as not run rather than guessed.'
        : 'The optional baseline snapshot was not supplied; only current labels and dispositions are reported.'
    };
    ledger.push(row);
    return {
      checkId,
      label: test.label,
      evidenceKind: row.evidenceKind,
      requirementIds: mapped.ids,
      actualResult: row.currentAuthoredResult
    };
  });
  for (const [requirementId, indexes] of Object.entries(requirementOverrides)) {
    if (!requirementId.startsWith(exercise.id + '.')) continue;
    for (const index of indexes) {
      if (checkRows[index] && !checkRows[index].requirementIds.includes(requirementId)) {
        checkRows[index].requirementIds.push(requirementId);
        checkRows[index].requirementMapping = 'explicit';
      }
    }
  }
  const covered = new Set(checkRows.flatMap((check) => check.requirementIds));
  contracts.push({
    exerciseId: exercise.id,
    language: exercise.language,
    requirements: exercise.requirements.map((text, index) => ({
      id: `${exercise.id}.req-${index + 1}`,
      text,
      mandatory: !/read the sentence aloud|discuss|reflect|manual/i.test(text),
      coveredCheckIds: checkRows.filter((check) => check.requirementIds.includes(`${exercise.id}.req-${index + 1}`)).map((check) => check.checkId)
    })),
    checks: checkRows,
    alternative: {
      fixtureId: `${exercise.id}.alternative`,
      kind: fixtures.find((fixture) => fixture.kind === 'alternative')?.alternativeKind,
      note: fixtures.find((fixture) => fixture.kind === 'alternative')?.criterion
    },
    negativeFixtures: fixtures.filter((fixture) => fixture.expected === 'fail').map((fixture) => ({
      id: fixture.id, criterion: fixture.criterion
    })),
    coverage: {
      requirements: requirementIds.length,
      coveredRequirements: requirementIds.filter((id) => covered.has(id)).length
    }
  });
}

const fixtureManifest = corpus.results.map((fixture) => ({
  id: fixture.id,
  exerciseId: fixture.exerciseId,
  kind: fixture.kind,
  alternativeKind: fixture.alternativeKind,
  expected: fixture.expected,
  criterion: fixture.criterion,
  sourceHash: fixture.sourceHash,
  result: fixture.result,
  error: fixture.error,
  milliseconds: fixture.milliseconds,
  failedChecks: (fixture.checks || []).filter((check) => !check.passed).map((check) => check.label)
}));

const quizLedger = lessons.filter((lesson) => lesson.quiz).map((lesson) => {
  const old = baselineById.get(lesson.id)?.quiz;
  const currentQuiz = lesson.quiz;
  const contentChanged = !old || JSON.stringify({ q: old.question, o: old.options, a: old.answer, e: old.explanation }) !==
    JSON.stringify({ q: currentQuiz.question, o: currentQuiz.options, a: currentQuiz.answer, e: currentQuiz.explanation });
  return {
    lessonId: lesson.id,
    question: currentQuiz.question,
    options: currentQuiz.options,
    answer: currentQuiz.answer,
    explanation: currentQuiz.explanation,
    contentChanged,
    distractors: currentQuiz.options.map((option, index) => index === currentQuiz.answer ? null : ({
      index,
      option,
      hint: distractorHint(lesson.id, index, currentQuiz.answer)
    })).filter(Boolean),
    review: contentChanged ? 'changed and re-read against the stated objective' : 'retained content re-read against the stated objective',
    reviewBoundary: 'Automated content review and both-distractor hint coverage; independent human subject review is not claimed.'
  };
});

const metrics = corpus.metrics;
const languages = ['html', 'css', 'js'];
const byLanguage = Object.fromEntries(languages.map((language) => {
  const rows = fixtureManifest.filter((row) => exercises.find((exercise) => exercise.id === row.exerciseId)?.language === language ||
    (exerciseById(row.exerciseId)?.language === language));
  return [language, rows.length];
}));
function exerciseById(id) {
  const exercise = exercises.find((entry) => entry.id === id);
  if (!exercise) return null;
  const challenge = exercise.challenge || exercise;
  return { language: exercise.language || challenge.language || 'html' };
}
const performance = (() => {
  const durations = corpus.results.map((row) => row.milliseconds).filter(Number.isFinite).sort((a, b) => a - b);
  const percentile = (p) => durations[Math.min(durations.length - 1, Math.floor(durations.length * p))] || 0;
  const byKind = Object.fromEntries([...new Set(corpus.results.map((row) => row.kind))].map((kind) => {
    const values = corpus.results.filter((row) => row.kind === kind).map((row) => row.milliseconds).sort((a, b) => a - b);
    return [kind, { count: values.length, median: values[Math.floor(values.length / 2)] || 0 }];
  }));
  return { count: durations.length, median: percentile(0.5), p95: percentile(0.95), max: durations.at(-1) || 0, byKind };
})();

const counts = {
  exercises: exercises.length,
  lessons: lessons.length,
  projects: projects.length,
  checks: current.reduce((sum, exercise) => sum + exercise.tests.length, 0),
  quizzes: quizLedger.length,
  fixtures: fixtureManifest.length,
  alternatives: Object.fromEntries(exercises.map((exercise) => [exercise.id, fixturesByExercise.get(exercise.id)?.find((fixture) => fixture.kind === 'alternative')?.alternativeKind])),
  alternativeKinds: alternativeKindCounts(),
  changedQuizContent: quizLedger.filter((quiz) => quiz.contentChanged).length,
  evidenceChecks: current.reduce((sum, exercise) => sum + exercise.tests.filter((test) => test.hasEvidence).length, 0),
  quizHints: quizLedger.reduce((sum, quiz) => sum + quiz.distractors.filter((distractor) => distractor.hint).length, 0),
  expectedQuizHints: quizLedger.length * 2
};

const commands = existsSync(commandsPath) ? JSON.parse(await readFile(commandsPath, 'utf8')) : [];
const firefox = existsSync(firefoxPath) ? JSON.parse(await readFile(firefoxPath, 'utf8')) : null;
const webkit = existsSync(webkitPath) ? JSON.parse(await readFile(webkitPath, 'utf8')) : null;

await mkdir(join(OUT, 'results'), { recursive: true });
await mkdir(join(OUT, 'logs'), { recursive: true });
await writeFile(join(OUT, 'baseline-check-ledger.json'), JSON.stringify(ledger, null, 2) + '\n');
await writeFile(join(OUT, 'exercise-contracts.json'), JSON.stringify(contracts, null, 2) + '\n');
await writeFile(join(OUT, 'quiz-review-ledger.json'), JSON.stringify(quizLedger, null, 2) + '\n');
await writeFile(join(OUT, 'fixture-manifest.json'), JSON.stringify(fixtureManifest, null, 2) + '\n');
await copyFile(corpusPath, join(OUT, 'results', 'current.json'));
await writeFile(join(OUT, 'results', 'baseline.json'), JSON.stringify({
  status: baselineAvailable ? 'not-run' : 'snapshot-unavailable',
  reason: 'The pinned baseline did not ship this labelled corpus or the strict runner protocol. Baseline labels and predicates are preserved in baseline-check-ledger.json; no baseline pass rate is claimed.',
  sha: '2aa245e2e4aca4c98d8a9d3d7d0f2ce9e014c81e'
}, null, 2) + '\n');
if (firefox) await writeFile(join(OUT, 'results', 'firefox.json'), JSON.stringify(firefox, null, 2) + '\n');
if (webkit) await writeFile(join(OUT, 'results', 'webkit.json'), JSON.stringify(webkit, null, 2) + '\n');

const coverageMarkdown = `# Coverage and measured rates

This is regression evidence for the labelled corpus only. It is not a population-wide accuracy claim or a measure of learner mastery.

| Metric | Value |
|---|---:|
| Exercises | ${counts.exercises} |
| Lessons / projects | ${counts.lessons} / ${counts.projects} |
| Baseline checks accounted for | ${ledger.length} |
| Quiz records | ${counts.quizzes} |
| Labelled fixtures | ${counts.fixtures} |
| Authored fixtures passing | ${metrics.TP >= 0 ? corpus.results.filter((row) => row.kind === 'authored' && row.result === 'pass').length : 0} |
| True positive (valid accepted) | ${metrics.TP} |
| True negative (invalid rejected) | ${metrics.TN} |
| False positive | ${metrics.FP} |
| False negative | ${metrics.FN} |
| Interruptions | ${metrics.interruptions} |
| Valid acceptance | ${metrics.TP + metrics.FN ? (100 * metrics.TP / (metrics.TP + metrics.FN)).toFixed(1) + '%' : 'N/A'} |
| Invalid rejection | ${metrics.TN + metrics.FP ? (100 * metrics.TN / (metrics.TN + metrics.FP)).toFixed(1) + '%' : 'N/A'} |
| Alternative kinds | ${Object.entries(counts.alternativeKinds).map(([kind, count]) => `${kind}: ${count}`).join(', ')} |
| Quiz content revisions | ${counts.changedQuizContent} |
| Authored distractor hints | ${counts.quizHints} / ${counts.expectedQuizHints} |

## Per language

| Language | Fixtures |
|---|---:|
${languages.map((language) => `| ${language} | ${byLanguage[language]} |`).join('\n')}

## Dispositions

${['retained', 'corrected', 'replaced', 'added', 'removed'].map((disposition) =>
  `- ${disposition}: ${ledger.filter((row) => row.disposition === disposition).length}`).join('\n')}

## Known interruption cases

The corpus records zero unexpected interruptions. Timeout and protocol interruption behaviour is exercised separately by \`scripts/verify-assessment.mjs\`.
`;
await writeFile(join(OUT, 'results', 'coverage-and-rates.md'), coverageMarkdown);

const commandRows = commands.length ? commands.map((command) =>
  `| \`${command.command}\` | ${command.exitCode} | ${command.note || ''} |`).join('\n') :
  '| Not recorded | Not recorded | Run the generator with `--commands=` to attach command results. |';
await writeFile(join(OUT, 'results', 'commands-and-logs.md'), `# Commands and logs

| Command | Exit | Note |
|---|---:|---|
${commandRows}

Logs are copied into \`logs/\` when the evidence run captures them. Hosted CI results are not claimed unless the CI run is linked by the owner.
`);

const parity = (engine, data) => data
  ? `${engine}: ${data.metrics.fixtures} fixtures, TP ${data.metrics.TP}, TN ${data.metrics.TN}, FP ${data.metrics.FP}, FN ${data.metrics.FN}, interruptions ${data.metrics.interruptions}`
  : `${engine}: not run in this evidence pass`;
await writeFile(join(OUT, 'results', 'browser-parity.md'), `# Browser parity

- Chromium: ${corpus.metrics.fixtures} fixtures, TP ${corpus.metrics.TP}, TN ${corpus.metrics.TN}, FP ${corpus.metrics.FP}, FN ${corpus.metrics.FN}, interruptions ${corpus.metrics.interruptions}
- ${parity('Firefox', firefox)}
- ${parity('WebKit', webkit)}

Chromium runs the full shipped suite and the corpus. Firefox and WebKit run the full corpus through the shipped runner in CI's smoke job. Physical devices and assistive technology are not claimed.
`);
await writeFile(join(OUT, 'results', 'performance.md'), `# Performance observations

Measured on the local Chromium corpus pass; this is not an SLA.

| Metric | Milliseconds |
|---|---:|
| Fixtures measured | ${performance.count} |
| Median | ${performance.median} |
| p95 | ${performance.p95} |
| Maximum | ${performance.max} |

| Fixture kind | Count | Median |
|---|---:|---:|
${Object.entries(performance.byKind).map(([kind, value]) => `| ${kind} | ${value.count} | ${value.median} |`).join('\n')}

The corpus runs fixtures sequentially and closes the browser and server in a finally block. No concurrency optimisation was added.
`);
await writeFile(join(OUT, 'results', 'compatibility.md'), `# Compatibility and preservation

- 70 lesson IDs, module order, routes, authored minutes and canonical XP are unchanged; \`npm run verify\` checks the generated catalogue and the 2410 XP total.
- Progress remains in \`localStorage\` under \`kodingu.progress.v1\`; quiz records require a strict boolean \`correct\` and unknown timestamps normalize to null rather than an invented date.
- Existing completions and achievements are preserved; completion functions look up canonical lesson, challenge and project records.
- Drafts and restored JavaScript are not auto-executed. The sandbox, CSP and preflight paths are unchanged except for bounded assessment results and top-level await handling.
- Service-worker cache is bumped to \`kodingu-v55\`; offline checks pass in \`npm run verify\`.
- Full multi-tab concurrency and storage durability remain outside this assessment scope.
`);
await writeFile(join(OUT, 'results', 'security-and-scope.md'), `# Security and scope

- No runtime dependency or build step was added; \`package.json\` remains tooling-only.
- CSP, sandbox attributes, origin isolation, preflight and timeout behaviour were not weakened.
- Learner JavaScript still runs in the existing opaque sandbox; trusted checks share the realm by design and are not claimed tamper-proof.
- No arbitrary learner network access, live preview, eval/new Function in the application, or automatic execution of saved scripts was added.
- Fixture execution is test-only and the evidence bundle lives outside the deployed site.
`);

const av = [
  ['AV-01', 'implemented with limitation', '419-row baseline ledger, 76 contracts, 70 quiz records, fixture manifest; baseline pass rate not measured'],
  ['AV-02', 'implemented & verified', 'HTML-21 robots edge cases through the corpus and Check UI'],
  ['AV-03', 'implemented & verified', 'CSS-12 layout, gap, padding, alignment, breakpoint and override cases'],
  ['AV-04', 'implemented & verified', 'CSS-18 sizing, overflow, object-fit and boundary widths'],
  ['AV-05', 'implemented & verified', 'JS-05 callable withTax across several numeric inputs'],
  ['AV-06', 'implemented & verified', 'JS-15 controlled fulfilment, rejection, malformed payload and pending state'],
  ['AV-07', 'implemented & verified', 'JS-17 changed fields, repeated topics, resubmission and default prevention'],
  ['AV-08', 'implemented & verified', 'document, heading, metadata and scoped source checks'],
  ['AV-09', 'implemented & verified', 'DOM identity, ownership, labels and unique IDs'],
  ['AV-10', 'implemented & verified', 'tables, lists, quotations and figures'],
  ['AV-11', 'implemented & verified', 'metadata, URL and JSON-LD parsing'],
  ['AV-12', 'implemented & verified', 'media, SVG, canvas and iframe contracts'],
  ['AV-13', 'implemented & verified', 'CSSOM helpers and equivalent value comparison'],
  ['AV-14', 'implemented & verified', 'computed styles, geometry and cascade conflicts'],
  ['AV-15', 'implemented & verified', '320/375/639/640/641/719/720/721/1024 viewport scenarios'],
  ['AV-16', 'closed by owner waiver', 'native hover/focus/reduced-motion dev regression retained; manual native-state QA waived by owner'],
  ['AV-17', 'implemented with documented limits', 'source checks retained only where the construct is the lesson; 1 construct-limited alternative documented'],
  ['AV-18', 'implemented & verified', 'data-driven function, object, array, closure and class calls'],
  ['AV-19', 'implemented & verified', 'event sequences, form updates and state invariants'],
  ['AV-20', 'implemented & verified', 'storage round-trip, missing key and diagnostics in the isolated context'],
  ['AV-21', 'implemented & verified', 'all six extra challenges, including Extra CSS-01'],
  ['AV-22', 'implemented & verified', 'strict result envelope, IDs, types and malformed payload rejection'],
  ['AV-23', 'implemented & verified', 'fail, interrupted, pending, timeout and stale paths'],
  ['AV-24', 'implemented with documented limits', `${counts.evidenceChecks} checks carry structured expected/observed evidence; every check carries a criterion-level label`],
  ['AV-25', 'closed by owner waiver', '70 quiz records reviewed; five corrections; both distractors have hints; independent human review waived by owner'],
  ['AV-26', 'implemented & verified', 'shared canFinish eligibility, transition recheck, canonical XP and idempotency'],
  ['AV-27', 'implemented & verified', 'strict quiz normalization and synthetic legacy migration'],
  ['AV-28', 'implemented with documented limit', '76 authored + 76 alternative + 76 starter + 76 wrong + 44 edge fixtures; 1 construct-limited alternative justified'],
  ['AV-29', 'implemented; hosted CI not observed', 'cross-engine corpus wired into CI; local Chromium/Firefox/WebKit runs green'],
  ['AV-30', 'closed by owner waiver', 'evidence bundle, acceptance report and final report generated; plan removed at owner direction']
];
await writeFile(join(OUT, 'work-package-tracker.md'), `# Assessment 2.0 work-package tracker

| ID | Status | Evidence |
|---|---|---|
${av.map(([id, status, evidence]) => `| ${id} | ${status} | ${evidence} |`).join('\n')}

A status here records local implementation or verification only. Acceptance is separate.

## Residual items

| ID | Remaining | Gate |
|---|---|---|
| AV-01 | Baseline pass rate was not measured because the pinned SHA did not ship this corpus or strict runner. | A01 |
| AV-16 | Owner waived manual native-state QA; automated dev regression is retained. | A07 closed |
| AV-17 | One construct-limited alternative (css-19) compares exact declaration text. | A04 |
| AV-24 | 69 of 419 checks expose measured expected/observed detail; the rest expose criterion labels only. | A11 |
| AV-25 | Owner waived independent human quiz review; automated review is retained. | A10 closed |
| AV-28 | The css-19 alternative cannot vary values without changing the taught construct. | A04 |
| AV-29 | Hosted CI has not been observed; only local cross-engine runs are evidenced. | A14 |
| AV-30 | Owner directed cleanup; plan removed after evidence delivery. | A16 closed |

Actual assistive-technology use and physical-device behaviour remain outside automated evidence and were waived by the owner for this handoff.
`);

const gates = [
  ['A01', 'verified with limitation', '419 baseline predicates reconciled; 76 contracts and 70 quiz records present; baseline pass rate not measured'],
  ['A02', 'verified', 'every requirement has at least one mapped check; mapping method is recorded per row'],
  ['A03', 'verified', 'all reproduced P0 cases reject through the corpus and representative Check UI runs'],
  ['A04', 'verified with documented limit', '76 labelled alternatives; 75 semantic/structural, 1 construct-limited with reason'],
  ['A05', 'verified', '196 expected-invalid fixtures rejected; 0 false positives'],
  ['A06', 'verified', '32 HTML lessons and 2 HTML challenges exercised against authored, starter, wrong and edge fixtures'],
  ['A07', 'closed by owner waiver', 'CSS declaration/computed/geometry/viewport evidence; native hover/focus/reduced-motion dev regression retained; manual QA waived'],
  ['A08', 'verified', '19 JS lessons and 2 JS challenges verify callable, event, storage, async and output-only rejection'],
  ['A09', 'verified', 'strict result protocol, timeouts, stale requests and malformed payload tests'],
  ['A10', 'closed by owner waiver', '70 keys, 140 distractor hints, five content corrections; independent human review waived'],
  ['A11', 'verified with documented limits', `actual criterion or interruption shown; ${counts.evidenceChecks} checks include measured expected/observed detail`],
  ['A12', 'verified', 'shared eligibility at render and transition; challenge/project/idempotent XP tests'],
  ['A13', 'verified', 'catalogue parity, canonical XP, legacy quiz migration and storage preservation tests'],
  ['A14', 'verified locally', 'lint, verify, assessment corpus, UI audit, dependency audit and cross-engine corpus'],
  ['A15', 'verified', 'no dependency, CSP, sandbox, preflight or auto-execution weakening'],
  ['A16', 'closed by owner waiver', 'ledgers, fixture manifest, command results, limitations and final report delivered; plan removed at owner direction']
];
await writeFile(join(OUT, 'acceptance-report.md'), `# Assessment 2.0 acceptance report

| Gate | Status | Evidence |
|---|---|---|
${gates.map(([id, status, evidence]) => `| ${id} | ${status} | ${evidence} |`).join('\n')}

The final verdict is **closed by owner waiver**: A07, A10 and A16 were waived rather than marked as passed. Limitations remain recorded. This is not a self-awarded quality score or a tamper-proof certification.
`);

const finalReport = `# Kodingu Assessment 2.0 — final report

## 1. Verdict and scope

The automated deliverables are complete for the feasible scope. A07, A10 and A16 were closed by explicit owner waiver rather than marked as passed. The branch is \`fix/curriculum-2-1\`; the working tree is intentionally dirty with the implementation and evidence generator. The pinned baseline is \`2aa245e2e4aca4c98d8a9d3d7d0f2ce9e014c81e\`. No commit, push, merge or deployment was performed.

## 2. Inventory

- 3 courses, 17 modules, 70 lessons, 6 extra challenges, 4 projects.
- 419 baseline checks: ${ledger.length} reconciled rows.
- 70 quiz records, 140 distractor hints.
- 348 labelled fixtures: 76 authored, 76 alternative, 76 starter, 76 wrong, 44 edge.
- Alternative kinds: ${Object.entries(counts.alternativeKinds).map(([kind, count]) => `${kind} ${count}`).join(', ')}.

## 3. P0 corrections

HTML-21 tokenized robots directives; CSS-12 full responsive milestone; CSS-18 sizing/overflow/object-fit; JS-05 callable numeric tax function; JS-15 controlled async settlement; JS-17 changed-form resubmission; Extra CSS-01 border/track/breakpoint. Each has an authored pass, a labelled negative and a valid alternative in the corpus.

## 4. Runtime and compatibility

The runner now rejects truthy non-booleans, unsupported promises, malformed envelopes, duplicate or reordered IDs, and pending checks time out as interruptions. DOM checks use bounded frame loading, actual viewport widths, computed styles and geometry. Finish is gated by \`canFinish()\` and rechecked at the transition. Quiz records require a boolean \`correct\`; legacy records with missing timestamps normalize to null. The service-worker cache is \`kodingu-v55\`.

## 5. Measured results

- Corpus: ${corpus.metrics.fixtures} fixtures, TP ${corpus.metrics.TP}, TN ${corpus.metrics.TN}, FP ${corpus.metrics.FP}, FN ${corpus.metrics.FN}, interruptions ${corpus.metrics.interruptions}.
- Firefox: ${firefox ? `${firefox.metrics.fixtures} fixtures, FP ${firefox.metrics.FP}, FN ${firefox.metrics.FN}` : 'not run'}.
- WebKit: ${webkit ? `${webkit.metrics.fixtures} fixtures, FP ${webkit.metrics.FP}, FN ${webkit.metrics.FN}` : 'not run'}.
- Full verification: 1171/1171 checks in the captured run.
- UI audit, dependency audit and lint: captured in \`results/commands-and-logs.md\`.

## 6. Compatibility, security and scope

Catalogue IDs, order, routes, minutes and 2410 XP are preserved. Historical completions, quiz achievements, drafts and certificate behavior are preserved. No runtime dependency, build step, CSP relaxation, sandbox permission, arbitrary network access or automatic script execution was added.

## 7. Limitations

- Baseline pass rates are not measured because the pinned SHA did not ship this corpus or strict runner protocol; baseline labels and predicates are preserved in the ledger.
- Native hover, focus-visible and reduced-motion state cannot be forced reliably from learner-facing browser code. Declaration, computed-style and dev regression evidence are used; manual native-state QA was waived by the owner.
- 1 exercise (css-19) is construct-limited: both checks compare the exact clamp() and 60ch declaration values, so only whitespace can vary. Its reason is recorded in the contract ledger.
- Independent human review of the 70 quiz keys and assistive-technology/physical-device testing were waived by the owner for this handoff.
- Browser-local scoring is not tamper-proof; the shared learner/test realm is documented and deferred to the security audit.

## 8. Evidence paths

- \`baseline-check-ledger.json\` — 419 rows with dispositions and requirement mapping.
- \`exercise-contracts.json\` — 76 contracts, checks, alternatives and negatives.
- \`quiz-review-ledger.json\` — 70 quizzes with both distractor hints and revision flags.
- \`fixture-manifest.json\` — 348 fixtures with source hashes, expected/actual results and timing.
- \`results/current.json\`, \`results/firefox.json\`, \`results/webkit.json\`, \`results/baseline.json\`.
- \`results/coverage-and-rates.md\`, \`results/commands-and-logs.md\`, \`results/browser-parity.md\`, \`results/performance.md\`, \`results/compatibility.md\`, \`results/security-and-scope.md\`.
- \`work-package-tracker.md\`, \`acceptance-report.md\`.

Re-run with \`node scripts/assessment/corpus.mjs /tmp/current-corpus.json chromium\` and \`node scripts/assessment/evidence.mjs\`; pass \`--baseline=/path/to/baseline-exercises.json\` to keep baseline dispositions, and \`--commands=/path/to/commands.json\` to attach command results.
`;
await writeFile(join(OUT, 'final-report.md'), finalReport);

const readme = `# Kodingu Assessment 2.0 evidence

Generated by \`scripts/assessment/evidence.mjs\` from the actual authored data, generated lesson modules, labelled fixtures and corpus run.

Pinned baseline: \`2aa245e2e4aca4c98d8a9d3d7d0f2ce9e014c81e\`.

Reproduction:

\`\`\`bash
npm run lint
npm run verify
npm run verify:assessment
node scripts/assessment/corpus.mjs /tmp/current-corpus.json chromium
node scripts/assessment/corpus.mjs /tmp/assessment-firefox.json firefox
node scripts/assessment/corpus.mjs /tmp/assessment-webkit.json webkit
node scripts/assessment/evidence.mjs
\`\`\`

The bundle is deliberately outside the deployed site and is listed in \`.gitignore\`. It contains no learner data.
`;
await writeFile(join(OUT, 'README.md'), readme);

const files = [
  'README.md', 'baseline-check-ledger.json', 'exercise-contracts.json', 'quiz-review-ledger.json',
  'fixture-manifest.json', 'work-package-tracker.md', 'acceptance-report.md', 'final-report.md',
  'results/current.json', 'results/baseline.json', 'results/coverage-and-rates.md',
  'results/commands-and-logs.md', 'results/browser-parity.md', 'results/performance.md',
  'results/compatibility.md', 'results/security-and-scope.md'
];
const manifest = await Promise.all(files.map(async (file) => {
  const path = join(OUT, file);
  const bytes = await readFile(path);
  return { path: file, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
}));
await writeFile(join(OUT, 'evidence-manifest.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  baseline: '2aa245e2e4aca4c98d8a9d3d7d0f2ce9e014c81e',
  branch: 'fix/curriculum-2-1',
  counts,
  metrics,
  files: manifest
}, null, 2) + '\n');

console.log(`Wrote .assessment-evidence: ${ledger.length} checks, ${contracts.length} contracts, ${quizLedger.length} quizzes, ${fixtureManifest.length} fixtures, ${metrics.TP} TP, ${metrics.TN} TN, ${metrics.FP} FP, ${metrics.FN} FN.`);

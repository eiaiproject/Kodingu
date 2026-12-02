import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { courses, getAllLessons } from '../../assets/js/data/data.js';
import { extraChallenges } from '../../assets/js/data/data-challenges.js';
import { distractorHint } from '../../assets/js/data/quiz-feedback.js';
import { criticalFixtures } from './fixtures.mjs';
import { writeGateReports } from './gates.mjs';

const arg = (name, fallback) => process.argv.find((value) =>
  value.startsWith('--' + name + '='))?.slice(name.length + 3) || fallback;
const out = arg('out', '.assessment-evidence');
const input = arg('inputs', join(out, 'inputs'));
const read = async (file) => JSON.parse(await readFile(file, 'utf8'));
const local = async (file) => read(new URL(file, import.meta.url));
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const json = (file, value) => writeFile(join(out, file), JSON.stringify(value, null, 2) + '\n');
const baselineSha = '2aa245e2e4aca4c98d8a9d3d7d0f2ce9e014c81e';
const engines = ['chromium', 'firefox', 'webkit'];
const [
  requirements, lineage, baseline, baselineRun, commands, ...runs
] = await Promise.all([
  local('./requirements.json'), local('./baseline-lineage.json'),
  read(join(input, 'baseline-exercises.json')), read(join(input, 'baseline-raw.json')),
  read(join(input, 'commands.json')), ...engines.map((engine) => read(join(input, engine + '.json')))
]);
assert.equal(baselineRun.baseline, baselineSha);
const lessons = courses.flatMap(getAllLessons);
const exercises = [...lessons, ...extraChallenges];
const oldById = new Map(baseline.map((entry) => [entry.id, entry]));
const fixtures = exercises.flatMap(criticalFixtures);
const fixtureById = new Map(fixtures.map((fixture) => [fixture.id, fixture]));
assert.equal(fixtureById.size, fixtures.length, 'Fixture IDs must be unique.');
const checkOf = (row, label) => row?.checks.find((check) => check.label === label)?.passed;
const indexes = runs.map((run, index) => {
  assert.equal(run.engine, engines[index]);
  assert.equal(run.baseline, null);
  assert.equal(run.results.length, fixtures.length);
  const rows = new Map(run.results.map((row) => [row.id, row]));
  assert.equal(rows.size, fixtures.length);
  for (const fixture of fixtures) {
    const row = rows.get(fixture.id);
    assert.equal(row?.sourceHash, sha256(fixture.source), fixture.id);
    assert.equal(row.expected, fixture.expected, fixture.id);
    assert.deepEqual(row.expectedFailedChecks, fixture.expectedFailedChecks, fixture.id);
    assert.deepEqual(row.missedCriteria, (fixture.expectedFailedChecks || []).filter((label) =>
      checkOf(row, label) !== false), fixture.id);
    const exercise = exercises.find(({ id }) => id === fixture.exerciseId);
    assert.deepEqual(row.checks.map(({ label }) => label),
      (exercise.challenge || exercise).tests.map(({ label }) => label), fixture.id);
  }
  return rows;
});
const oldRows = new Map(baselineRun.results.map((row) => [row.id, row]));
assert.equal(baselineRun.results.length, fixtures.length);
assert.equal(oldRows.size, fixtures.length);
const all = (id, predicate) => indexes.every((index) => predicate(index.get(id)));
const evidenceLimits = {
  'html-03.req-4': 'Reading aloud is manual reflection.',
  'html-24.req-6': 'This text defines the markup-only scope of the exercise.',
  'html-25.req-1': 'The mapped check verifies controls. It does not require the crossorigin attribute.',
  'html-25.req-5': 'The check preserves legacy in-player fallback markup as well as the current after-player example.',
  'js-03.req-1': 'The displayed count and branch results are indirect evidence of the two initial bindings.',
  'js-04.req-1': 'The check observes the list and loop construct. It does not inspect the actual steps array.',
  'js-06.req-2': 'A qualifying selector call returns both actual note nodes. The output criteria separately verify the changes.',
  'js-07.req-1': 'Initial display and click sequence are observable. The initial lexical binding is inferred.',
  'js-09.req-1': 'The heading and source access are checked. The lesson binding itself is not read.',
  'js-09.req-3': 'Computed access and its output are checked. The field binding itself is not read.',
  'js-13.req-3': 'The returned function is invoked. Its arrow syntax is not enforced by the callable check.',
  'js-16.req-1': 'The destructuring pattern and outputs are checked separately.',
  'extra-js-01.req-1': 'Tab selection is inferred from both click paths.',
  'extra-js-01.req-2': 'The selected tab alone has tabindex 0; click paths verify its state.',
  'extra-js-01.req-6': 'The learner checker dispatches keyboard events and verifies state; native focus is tested on the authored reference in verify-projects.mjs.'
};
const contracts = exercises.map((entry) => {
  const challenge = entry.challenge || entry;
  const declared = requirements[entry.id];
  const labels = challenge.tests.map((test) => test.label);
  const idFor = (label) => entry.id + '.check-' + String(labels.indexOf(label) + 1).padStart(2, '0');
  const scoped = fixtures.filter((fixture) => fixture.exerciseId === entry.id);
  assert.deepEqual(Object.keys(declared), challenge.requirements, entry.id);
  assert.equal(new Set(labels).size, labels.length, entry.id);
  return {
    exerciseId: entry.id,
    language: entry.language || 'html',
    requirements: Object.entries(declared).map(([text, related], index) => {
      assert(related === null || related.length > 0 && related.every((label) => labels.includes(label)), text);
      const observed = (related || []).map((label) => ({
        checkId: idFor(label),
        label,
        authoredPassAllEngines: all(entry.id + '.authored', (row) =>
          row.result === 'pass' && checkOf(row, label) === true),
        rejectingFixtures: scoped.filter(({ expected, id }) => expected === 'fail' &&
          all(id, (row) => row.result === 'fail' && !row.missedCriteria.length && checkOf(row, label) === false))
          .map(({ id }) => id)
      }));
      const id = entry.id + '.req-' + (index + 1);
      return {
        id,
        text,
        limitation: evidenceLimits[id] || (['css-15', 'css-17'].includes(entry.id) &&
          !(entry.id === 'css-17' && index === 3) ? 'The learner checker inspects declarations. Native states are measured in development.' : null),
        mandatory: related !== null,
        measured: observed.some((check) => check.authoredPassAllEngines && check.rejectingFixtures.length > 0),
        checks: observed
      };
    }),
    checks: challenge.tests.map((test, index) => ({
      id: idFor(test.label),
      label: test.label,
      index,
      observation: test.observation || null,
      evidence: test.evidence?.kind || (test.observe ? 'custom detail' : null),
      run: test.run?.toString()
    }))
  };
});

function reconcile(contract) {
  const { exerciseId: id, checks } = contract;
  const old = oldById.get(id);
  assert(old, id);
  const labels = new Map(checks.map((check) => [check.label, check]));
  const renamed = lineage[id] || {};
  const oldByLabel = new Map(old.tests.map((test) => [test.label, test]));
  assert.equal(oldByLabel.size, old.tests.length, id);
  for (const [label, successors] of Object.entries(renamed)) {
    assert(oldByLabel.has(label) && successors.every((successor) => labels.has(successor)), id + ': ' + label);
  }
  const matched = new Set();
  const rows = old.tests.map((test, index) => {
    const successors = renamed[test.label] || (labels.has(test.label) ? [test.label] : []);
    const current = successors.map((label) => labels.get(label));
    successors.forEach((label) => matched.add(label));
    const retirement = {
      'html-01': 'The body-existence row was retired. Body h1 evidence remains separate from the added charset check.',
      'css-12': 'Source order was retired in favor of the viewport outcome checks.',
      'js-02': 'Script health is handled by the runner and has no successor rubric predicate.',
      'js-13': 'The original arrow check was removed. The callable test does not establish arrow syntax.'
    };
    let disposition = 'removed';
    if (renamed[test.label]) {
      disposition = 'replaced';
    } else if (current.length) {
      disposition = test.run === current[0].run ? 'same label and predicate source' : 'same criterion, revised predicate';
    }
    return {
      exerciseId: id,
      baselineCheckId: id + ':' + String(index + 1).padStart(2, '0'),
      baselineLabel: test.label,
      baselinePredicate: test.run,
      disposition,
      note: current.length ? null : retirement[id] || null,
      currentChecks: current.map(({ run: _run, index: _index, ...check }) => check),
      baselineAuthoredCheck: checkOf(oldRows.get(id + '.authored'), test.label) ?? null
    };
  });
  rows.push(...checks.filter(({ label }) => !matched.has(label)).map(({ run: _run, index: _index, ...check }) => ({
    exerciseId: id, baselineCheckId: null, disposition: 'added', currentChecks: [check]
  })));
  return rows;
}
const ledger = contracts.flatMap(reconcile);
const quizLedger = lessons.filter(({ quiz }) => quiz).map(({ id, quiz }) => ({
  lessonId: id,
  ...quiz,
  changedSinceBaseline: JSON.stringify(quiz) !== JSON.stringify(oldById.get(id)?.quiz),
  distractorHints: quiz.options.flatMap((_, index) =>
    index === quiz.answer ? [] : [{ index, hint: distractorHint(id, index, quiz.answer) }])
}));

const parity = (rows) => ({
  fixtures: rows.length,
  TP: rows.filter((row) => row.expected === 'pass' && row.result === 'pass').length,
  TN: rows.filter((row) => row.expected === 'fail' && row.result === 'fail').length,
  FP: rows.filter((row) => row.expected === 'fail' && row.result === 'pass').length,
  FN: rows.filter((row) => row.expected === 'pass' && row.result === 'fail').length,
  interruptions: rows.filter((row) => row.result === 'interrupted').length,
  criterionMismatches: rows.reduce((sum, row) => sum + row.missedCriteria.length, 0)
});
const comparisons = baselineRun.results.map((row) => {
  const current = indexes[0].get(row.id);
  assert.equal(current?.sourceHash, row.sourceHash, row.id);
  const entry = exercises.find(({ id }) => id === row.exerciseId);
  const contract = entry.challenge || entry;
  const old = oldById.get(row.exerciseId);
  assert.deepEqual(row.checks.map(({ label }) => label), old.tests.map(({ label }) => label));
  let exclusion = null;
  if (row.result === 'interrupted') exclusion = 'Legacy runner interrupted for this source.';
  else if (JSON.stringify(old.requirements) !== JSON.stringify(contract.requirements) ||
           old.preview !== entry.preview || old.solution !== contract.solution || old.starter !== contract.starter) {
    exclusion = 'Published contract, preview, or supplied code differs.';
  } else if (row.kind === 'criterion') {
    exclusion = 'Current-only criterion fixture. Exact labels were not asserted on the legacy runner.';
  }
  return {
    id: row.id, expected: row.expected, exclusion, sourceHash: row.sourceHash,
    baseline: row.result, current: current.result
  };
});
const comparable = comparisons.filter(({ exclusion }) => exclusion === null);
const pairedCounts = (side) => parity(comparable.map((row) =>
  ({ expected: row.expected, result: row[side], missedCriteria: [] })));
const baselineReport = {
  sha: baselineSha, engine: baselineRun.engine, attempted: comparisons.length,
  comparable: comparable.length,
  baseline: pairedCounts('baseline'), current: pairedCounts('current'),
  exclusions: Object.fromEntries([...new Set(comparisons.flatMap(({ exclusion }) => exclusion ? [exclusion] : []))]
    .map((reason) => [reason, comparisons.filter(({ exclusion }) => reason === exclusion).length])),
  rows: comparisons
};

const perEngine = Object.fromEntries(runs.map((run) => [run.engine, parity(run.results)]));
const mandatory = contracts.flatMap((contract) => contract.requirements).filter((requirement) => requirement.mandatory);
const targeted = fixtures.filter((fixture) => fixture.expectedFailedChecks?.length);
const measured = mandatory.filter((requirement) => requirement.measured).length;
const summary = {
  baseline: baselineReport,
  checks: contracts.flatMap((contract) => contract.checks).length,
  baselineChecks: ledger.filter((row) => row.baselineCheckId).length,
  contracts: contracts.length,
  quizzes: quizLedger.length,
  hints: quizLedger.flatMap((quiz) => quiz.distractorHints).filter(({ hint }) => hint).length,
  structuredDetails: contracts.flatMap((contract) => contract.checks).filter(({ evidence }) => evidence).length,
  requirements: mandatory.length,
  measured,
  unmeasured: mandatory.filter((requirement) => !requirement.measured).map(({ id, text }) => ({ id, text })),
  targeted: targeted.length,
  notedRequirements: mandatory.filter(({ limitation }) => limitation).length,
  durationMs: Object.fromEntries(runs.map(({ engine, results }) => {
    const times = results.map(({ milliseconds }) => milliseconds).sort((a, b) => a - b);
    return [engine, { median: times[Math.floor(times.length * 0.5)], p95: times[Math.ceil(times.length * 0.95) - 1] }];
  })),
  engines: perEngine,
  commands: commands.map(({ log, ...command }) => ({ ...command, log: 'logs/' + basename(log) }))
};

await Promise.all(['results', 'logs'].map((dir) => mkdir(join(out, dir), { recursive: true })));
await Promise.all([
  json('baseline-check-ledger.json', ledger), json('exercise-contracts.json', contracts),
  json('quiz-review-ledger.json', quizLedger), json('results/baseline.json', baselineReport),
  json('results/baseline-raw.json', baselineRun),
  json('results/baseline-exercises.json', baseline),
  json('fixture-manifest.json', fixtures.map(({ source, ...fixture }) => ({
    ...fixture, sourceHash: sha256(source),
    results: Object.fromEntries(engines.map((engine, index) => {
      const { checks, result, error, missedCriteria, milliseconds } = indexes[index].get(fixture.id);
      return [engine, { result, error, missedCriteria, milliseconds, failedChecks: checks.filter((check) => !check.passed).map((check) => check.label) }];
    }))
  }))),
  ...runs.map((run) => json('results/' + run.engine + '.json', run)),
  ...commands.map(({ log }) => copyFile(log, join(out, 'logs', basename(log))))
]);
await json('summary.json', summary);
await writeGateReports(out, summary, {
  fixtures,
  perEngine,
  all,
  contracts
});

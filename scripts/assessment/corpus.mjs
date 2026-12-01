import { chromium, firefox, webkit } from 'playwright';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { startServer } from '../dev-server.mjs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { runSeries } from '../series.mjs';
import { courses, getAllLessons } from '../../assets/js/data/data.js';
import { extraChallenges } from '../../assets/js/data/data-challenges.js';
import { criticalFixtures } from './fixtures.mjs';

const engines = { chromium, firefox, webkit };
const [output, engine = 'chromium', baselineRoot] = process.argv.slice(2);
const exercises = [...courses.flatMap(getAllLessons), ...extraChallenges];
const fixtures = exercises.flatMap((exercise) => criticalFixtures(exercise));
const baselineSha = '2aa245e2e4aca4c98d8a9d3d7d0f2ce9e014c81e';
let serve = startServer;
if (baselineRoot) {
  const git = (...args) => execFileSync('/usr/bin/git', ['-C', baselineRoot, ...args], {
    encoding: 'utf8',
    env: { ...process.env, PATH: '/usr/bin:/bin' }
  }).trim();
  if (git('rev-parse', 'HEAD') !== baselineSha || git('status', '--porcelain')) {
    throw new Error('Use a clean checkout of the pinned baseline.');
  }
  const fromBaseline = (path) => import(pathToFileURL(join(resolve(baselineRoot), path)));
  const [serverModule, data, challenges] = await Promise.all([
    fromBaseline('scripts/dev-server.mjs'),
    fromBaseline('assets/js/data/data.js'),
    fromBaseline('assets/js/data/data-challenges.js')
  ]);
  serve = serverModule.startServer;
  const snapshot = [...data.courses.flatMap(data.getAllLessons), ...challenges.extraChallenges].map((entry) => {
    const { requirements, starter, solution, tests } = entry.challenge || entry;
    return {
      id: entry.id, preview: entry.preview, quiz: entry.quiz, requirements, starter, solution,
      tests: tests.map(({ label, run }) => ({ label, run: run.toString() }))
    };
  });
  if (output) await writeFile(join(dirname(output), 'baseline-exercises.json'), JSON.stringify(snapshot, null, 2) + '\n');
}
const server = await serve({ port: 0 });
const browser = await engines[engine].launch();
const results = [];
try {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  await page.goto(server.url);
  await runSeries(fixtures, async (fixture) => {
    const started = performance.now();
    const observation = await page.evaluate(async ({ exerciseId, source }) => {
      const moduleUrl = (path) => new URL(path, document.baseURI).href;
      const { runChecks } = await import(moduleUrl('assets/js/editor/workspace.js'));
      const { extraChallenges: challenges } = await import(moduleUrl('assets/js/data/data-challenges.js'));
      const entry = challenges.find((item) => item.id === exerciseId) ||
        (await import(moduleUrl('assets/js/data/lessons/' + exerciseId + '.js'))).lesson;
      const { tests } = entry.challenge || entry;
      const result = await runChecks({
        language: entry.language || 'html',
        preview: entry.preview,
        tests,
        raw: source
      });
      let status = 'fail';
      if (result.error) status = 'interrupted';
      else if (result.results.length === tests.length && tests.length > 0 &&
        result.results.every((value) => value === true)) status = 'pass';
      return {
        result: status,
        error: result.error ? { name: result.error.name, message: result.error.message } : null,
        checks: tests.map((test, index) => ({ label: test.label, passed: result.results[index] === true }))
      };
    }, fixture);
    const sourceHash = createHash('sha256').update(fixture.source).digest('hex');
    const missedCriteria = (baselineRoot ? [] : fixture.expectedFailedChecks || []).filter((label) =>
      !observation.checks.some((check) => check.label === label && !check.passed));
    results.push({ ...fixture, sourceHash, ...observation, missedCriteria, milliseconds: Math.round(performance.now() - started) });
  });
} finally {
  await browser.close();
  await server.close();
}

const metrics = { fixtures: results.length, TP: 0, TN: 0, FP: 0, FN: 0, interruptions: 0, criterionMismatches: 0 };
for (const { expected, result, missedCriteria } of results) {
  metrics.criterionMismatches += missedCriteria.length;
  if (result === 'interrupted') metrics.interruptions += 1;
  else if (expected === 'pass') metrics[result === 'pass' ? 'TP' : 'FN'] += 1;
  else metrics[result === 'fail' ? 'TN' : 'FP'] += 1;
}
if (output) await writeFile(output, JSON.stringify({ engine, baseline: baselineRoot ? baselineSha : null, metrics, results }, null, 2) + '\n');
console.log(JSON.stringify(metrics));
for (const mismatch of results.filter((entry) => entry.expected !== entry.result || entry.missedCriteria.length)) {
  console.log(mismatch.id, mismatch.expected, mismatch.result, mismatch.error?.message || mismatch.missedCriteria.join(' / ') ||
    mismatch.checks.filter((check) => !check.passed).map((check) => check.label).join(' / '));
}
if (!baselineRoot && (metrics.FP || metrics.FN || metrics.interruptions || metrics.criterionMismatches)) process.exitCode = 1;

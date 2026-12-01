import { chromium, firefox, webkit } from 'playwright';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { startServer } from '../dev-server.mjs';
import { runSeries } from '../series.mjs';
import { courses, getAllLessons } from '../../assets/js/data/data.js';
import { extraChallenges } from '../../assets/js/data/data-challenges.js';
import { criticalFixtures } from './fixtures.mjs';

const engines = { chromium, firefox, webkit };
const [output, engine = 'chromium'] = process.argv.slice(2);
const exercises = [...courses.flatMap(getAllLessons), ...extraChallenges];
const fixtures = exercises.flatMap((exercise) => criticalFixtures(exercise));
const server = await startServer({ port: 0 });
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
      else if (result.results.every((value) => value === true)) status = 'pass';
      return {
        result: status,
        error: result.error ? { name: result.error.name, message: result.error.message } : null,
        checks: tests.map((test, index) => ({ label: test.label, passed: result.results[index] === true }))
      };
    }, fixture);
    const sourceHash = createHash('sha256').update(fixture.source).digest('hex');
    results.push({ ...fixture, sourceHash, ...observation, milliseconds: Math.round(performance.now() - started) });
  });
} finally {
  await browser.close();
  await server.close();
}

const metrics = { fixtures: results.length, TP: 0, TN: 0, FP: 0, FN: 0, interruptions: 0 };
for (const { expected, result } of results) {
  if (result === 'interrupted') metrics.interruptions += 1;
  else if (expected === 'pass') metrics[result === 'pass' ? 'TP' : 'FN'] += 1;
  else metrics[result === 'fail' ? 'TN' : 'FP'] += 1;
}
if (output) await writeFile(output, JSON.stringify({ engine, metrics, results }, null, 2) + '\n');
console.log(JSON.stringify(metrics));
for (const mismatch of results.filter((entry) => entry.expected !== entry.result)) {
  console.log(mismatch.id, mismatch.expected, mismatch.result, mismatch.error?.message ||
    mismatch.checks.filter((check) => !check.passed).map((check) => check.label).join(' / '));
}
if (metrics.FP || metrics.FN || metrics.interruptions) process.exitCode = 1;

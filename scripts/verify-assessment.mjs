export async function verifyAssessment(browser, base, assert) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    await page.goto(base);
    const results = await page.evaluate(async () => {
      const moduleUrl = (path) => new URL(path, document.baseURI).href;
      const { runChecks } = await import(moduleUrl('assets/js/editor/workspace.js'));
      const { validateRunnerResult } = await import(moduleUrl('assets/js/editor/js-runner.js'));
      const { cssHas } = await import(moduleUrl('assets/js/data/data-helpers.js'));
      const declarations = cssHas('[aria-label="one, .note, two"], .real { color: blue }', '.real', 'color', 'blue') &&
        !cssHas('[aria-label="one, .note, two"], .real { color: blue }', '.note', 'color', 'blue') &&
        cssHas(':is(.one, .two), .real { color: blue }', '.real', 'color', 'blue') &&
        cssHas('.real { color: red !important } .real { color: blue }', '.real', 'color', 'red');
      const { migrateProgress, completeLesson, completeProject, resetProgress } = await import(moduleUrl('assets/js/core/storage.js'));
      const test = (language, run) => runChecks({
        language, tests: [{ label: 'Synthetic protocol test', run }],
        raw: language === 'js' ? 'const assessmentFixture = 1;' : '<p>fixture</p>'
      });
      const interrupted = (result) => result.error?.name === 'AssessmentError' && result.results[0] === false;
      const responses = await Promise.all([
        test('html', () => 'truthy'),
        test('html', () => { throw new Error('broken check'); }),
        test('js', () => ({ passed: true })),
        test('js', () => Promise.resolve(true)),
        test('js', () => false)
      ]);
      const envelope = (results) => ({ html: '<p>fixture</p>', error: null, results });
      const valid = [{ id: 0, passed: true }, { id: 1, passed: false }];
      const rejected = [
        envelope(valid.slice(0, 1)),
        envelope(new Array(2)),
        envelope([...valid].reverse()),
        envelope([valid[0], valid[0]]),
        envelope([...valid, { id: 2, passed: true }]),
        envelope([valid[0], { id: 1, passed: 'true' }]),
        { ...envelope(valid), error: 'not an error record' },
        { ...envelope(valid), html: {} }
      ];
      const pending = await runChecks({
        language: 'js',
        tests: [{ label: 'Pending scenario', async: true, run: () => new Promise(() => {}) }],
        raw: 'const assessmentFixture = 1;'
      });
      const timeout = pending.error?.name === 'TimeoutError' && pending.results[0] === false;
      const protocol = validateRunnerResult(envelope(valid), 2) &&
        rejected.every((response) => !validateRunnerResult(response, 2));
      const quizRecords = migrateProgress({ version: 2, quizzes: {
        'html-01': { correct: true, at: 'invalid' },
        'html-02': { correct: 'false' },
        'html-03': { correct: 1 },
        'html-04': { correct: true, at: '2026-11-30T12:00:00Z' },
        'html-05': [],
        'unknown': { correct: true }
      } }).quizzes;
      const canonical = completeLesson({ id: 'html-01', xp: 999, title: 'Changed title' });
      const repeated = completeLesson({ id: 'html-01', xp: 999 });
      const unknown = completeLesson({ id: 'not-a-lesson', xp: 999 });
      const incompleteProject = completeProject({ id: 'project-recipe', xp: 999, requirements: [] });
      resetProgress();
      return {
        strict: responses.slice(0, 4).map(interrupted),
        falseIsFailure: responses[4].error === null && responses[4].results[0] === false,
        quizRecords,
        declarations,
        protocol,
        timeout,
        canonical: canonical.xpEarned === 25 && repeated.completed === false && unknown.completed === false,
        projectBlocked: incompleteProject.completed === false
      };
    });
    assert(results.declarations, 'CSS declarations: selector lists preserve functional and quoted commas and important priority');
    assert(results.timeout, 'assessment interruption: a pending asynchronous scenario times out and cannot pass');
    assert(results.protocol, 'assessment protocol: wrong count, duplicate or reordered IDs and malformed values are rejected');
    assert(results.strict.every(Boolean) && results.falseIsFailure,
      'assessment protocol: truthy, thrown and unsupported pending results interrupt, while explicit false fails');
    assert(Object.keys(results.quizRecords).length === 2 &&
      results.quizRecords['html-01']?.at === null &&
      results.quizRecords['html-04']?.at === '2026-11-30T12:00:00Z',
    'quiz migration: strict boolean achievements survive and unknown dates stay unknown');
    assert(results.projectBlocked, 'completion: projects require the canonical self-checklist');
    assert(results.canonical, 'completion: lesson XP comes from the catalog and cannot be awarded twice');

    await page.goto(base + '/lesson.html?course=html&lesson=html-01#complete');
    await page.locator('#finish-lesson').waitFor();
    await page.locator('#finish-lesson').dispatchEvent('click');
    assert(await page.locator('#finish-lesson').isDisabled() && !await page.locator('#finish-panel.is-complete').count(),
      'completion: a dispatched click before quiz and Check cannot award XP');

    await page.goto(base + '/challenge.html?challenge=extra-css-01');
    await page.locator('#finish-challenge').waitFor();
    await page.locator('#finish-challenge').dispatchEvent('click');
    assert(await page.locator('#finish-challenge').isDisabled() && !await page.locator('#finish-panel.is-complete').count(),
      'completion: a dispatched challenge Finish without a settled Check cannot award XP');

    await page.goto(base + '/lesson.html?course=css&lesson=css-12#code');
    const solution = await page.evaluate(async () => {
      const moduleUrl = (path) => new URL(path, document.baseURI).href;
      return (await import(moduleUrl('assets/js/data/lessons/css-12.js'))).lesson.challenge.solution;
    });
    const editor = page.locator('#editor-code');
    await editor.fill(solution.replace('align-items: center;', 'align-items: start;'));
    await page.locator('#check-code').click();
    const observation = page.locator('.check-item.is-fail [data-check-observation]').filter({ hasText: 'align-items start' });
    await observation.waitFor();
    assert((await observation.textContent()).includes('row gap 16px'), 'assessment feedback: failed CSS criterion reports its measured style');
    await editor.fill(solution);
    assert(await observation.count() === 0, 'assessment feedback: edits clear the previous observation');
  } finally {
    await context.close();
  }
}

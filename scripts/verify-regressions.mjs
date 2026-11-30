import { readFile } from 'node:fs/promises';
import { courses, getAllLessons } from '../assets/js/data/data.js';
import { startServer } from './dev-server.mjs';
import { runSeries } from './series.mjs';

const lessonById = new Map(courses.flatMap(getAllLessons).map((lesson) => [lesson.id, lesson]));
const lessonPath = (id) => `/lesson.html?course=${id.split('-')[0]}&lesson=${id}`;
const progressKey = 'kodingu.progress.v1';

async function openLesson(page, base, id) {
  await page.goto(base + lessonPath(id));
  await page.locator('#lesson-main .stage-tabs').waitFor();
  await openStage(page, 'code');
  await page.locator('#editor-code').waitFor();
}

async function openStage(page, stage) {
  const tab = page.locator(`.stage-tab[data-stage="${stage}"]`);
  if (await tab.count() && await tab.getAttribute('aria-selected') !== 'true') {
    await tab.click();
  }
}

async function openMore(page) {
  const menu = page.locator('.editor-menu').first();
  if (await menu.count() && !(await menu.evaluate((el) => el.open))) {
    await menu.locator('summary').first().click();
  }
}

async function previewSolution(page, base, id) {
  await openLesson(page, base, id);
  await page.locator('#editor-code').fill(lessonById.get(id).challenge.solution);
  await page.locator('#run-code').click();
  await page.waitForFunction(
    () => document.querySelector('[data-preview-status]')?.dataset.state === 'current',
    { timeout: 15000 }
  );
  return page.frameLocator('#editor-frame');
}

async function checkEditor(page, base, assert) {
  await openLesson(page, base, 'html-01');
  const stale = await page.context().newPage();
  await openLesson(stale, base, 'html-01');
  const text = '<h1>My saved draft</h1>';
  await page.locator('#editor-code').fill(text);
  await page.locator('#run-code').click();
  await page.goto('about:blank');
  await stale.goto('about:blank');
  await stale.close();
  await openLesson(page, base, 'html-01');
  assert(await page.locator('#editor-code').inputValue() === text, 'draft: leaving an untouched second tab preserves saved edits');

  await openLesson(page, base, 'js-01');
  const lesson = lessonById.get('js-01');
  await openStage(page, 'quiz');
  await page.locator(`input[name=quiz][value="${lesson.quiz.answer}"]`).check();
  await page.locator('#quiz-check').click();
  await openStage(page, 'code');
  await page.locator('#editor-code').fill(lesson.challenge.solution + '\nthrow new Error("The lesson stopped");');
  await page.locator('#check-code').click();
  await page.locator('#script-error').filter({ hasText: 'The lesson stopped' }).waitFor();
  const noXp = await page.evaluate((key) => !JSON.parse(localStorage.getItem(key)).xp, progressKey);
  assert(noXp && await page.locator('#finish-lesson').isDisabled() &&
    await page.locator('.check-state').first().textContent() === 'Interrupted', 'runner: a runtime error blocks completion after a correct quiz');

  await page.locator('#editor-code').fill(lesson.challenge.solution);
  await page.evaluate(() => {
    document.querySelector('#check-code').click();
    const editor = document.querySelector('#editor-code');
    editor.value += '\n';
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForFunction(() => !document.querySelector('#check-code').disabled);
  assert(await page.locator('#checks-summary').textContent() === 'Code changed. Check again.' &&
    await page.locator('#finish-lesson').isDisabled(), 'checking: editing during a run clears the pending summary and finish state');

  const checks = await page.evaluate(async (origin) => {
    const { runChecks } = await import(new URL('/assets/js/editor/workspace.js', origin).href);
    const { extraChallenges } = await import(new URL('/assets/js/data/data-challenges.js', origin).href);
    const { lesson } = await import(new URL('/assets/js/data/lessons/css-04.js', origin).href);
    const grade = async (exercise, raw) => (await runChecks({
      language: 'css', preview: exercise.preview, tests: (exercise.challenge || exercise).tests, raw
    })).results;
    const split = 'body { color: #1f1d1a } body { background-color: #f3efe6 } a { color: #b23a2f }';
    const ids = ['css-11', 'css-12', 'extra-css-01', 'extra-css-02'];
    const compact = await Promise.all(ids.map(async (id) => {
      const exercise = extraChallenges.find((item) => item.id === id) ||
        (await import(new URL(`/assets/js/data/lessons/${id}.js`, origin).href)).lesson;
      const raw = (exercise.challenge || exercise).solution.replace(/(width):\s*/g, '$1:');
      return (await grade(exercise, raw)).every(Boolean);
    }));
    return {
      split: await grade(lesson, split),
      overridden: await grade(lesson, split + ' html body { color: #f3efe6 }'),
      linkBackground: await grade(lesson, split + ' main { background: #b23a2f }'),
      important: await grade(lesson, split + ' body { color: #1f1d1a !important } body { color: white }'),
      compact
    };
  }, base);
  assert(checks.split.every(Boolean) && checks.important.every(Boolean) && !checks.overridden[3] && !checks.linkBackground[4],
    'CSS: split rules, specificity and !important match the rendered contrast', JSON.stringify(checks));
  assert(checks.compact.every(Boolean), 'CSS: compact media queries pass in both lessons and both challenges');

  const frame = await previewSolution(page, base, 'html-11');
  await frame.locator('#name').waitFor();
  await page.locator('#editor-code').focus();
  const stops = [];
  await runSeries(Array.from({ length: 5 }), async () => {
    await page.keyboard.press('Tab');
    stops.push(await page.evaluate(() => document.activeElement.tagName));
  });
  await page.keyboard.type('Mira');
  const name = await frame.locator('#name').inputValue();
  await page.keyboard.press('Tab');
  assert(
    stops[0] === 'SELECT' &&
      stops.slice(1, 4).every((tag) => tag === 'BUTTON') &&
      stops[4] === 'IFRAME' &&
      name === 'Mira' &&
      await page.evaluate(() => document.activeElement.tagName === 'BUTTON'),
    'keyboard: the preview controls, preview form, and workspace are all reachable by Tab',
    JSON.stringify(stops)
  );
}

async function checkCheckerFailure(page, base, assert) {
  await page.route('**/preflight-worker.js', (route) => route.abort());
  await openLesson(page, base, 'js-01');
  await page.locator('#editor-code').fill(lessonById.get('js-01').challenge.solution);
  await page.locator('#check-code').click();
  await page.locator('#script-error').filter({ hasText: 'Try Run or Check again' }).waitFor();
  assert(!await page.locator('.check-item.is-pass').count() && await page.locator('#finish-lesson').isDisabled(),
    'preflight: an unavailable checker blocks the run and gives a retry action');
  await page.unroute('**/preflight-worker.js');
  await page.locator('#check-code').click();
  await page.waitForFunction(() => document.querySelector('#checks-summary').textContent.startsWith('All '));
  assert(await page.locator('#script-error').isHidden(), 'preflight: retry succeeds after the checker becomes available');
}

async function checkStorage(page, base, assert) {
  const at = new Date().toISOString();
  await page.goto(base + '/progress');
  await page.evaluate(({ key, at }) => {
    localStorage.setItem(key, JSON.stringify({ xp: 25, completed: { 'html-01': { xp: 25, at } } }));
  }, { key: progressKey, at });
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this.getItem(key) === null) throw new DOMException('Storage is full', 'QuotaExceededError');
      write.call(this, key, value);
    };
  });
  await page.reload();
  const download = page.waitForEvent('download');
  await page.locator('#export-progress').click();
  const backup = JSON.parse(await readFile(await (await download).path(), 'utf8'));
  assert(backup.progress.xp === 25 && (await page.locator('#stats').innerText()).includes('25'),
    'storage: a full store still displays and exports saved XP');
  await page.locator('#reset-progress').click();
  await page.locator('#confirm-dialog[open]').waitFor();
  await page.locator('#confirm-action').click();
  await page.waitForFunction((key) => localStorage.getItem(key) === null, progressKey, { timeout: 5000 });
  assert(true, 'storage: reset can delete saved progress when new writes fail');
}

async function checkPartialImport(page, base, assert) {
  await page.goto(base + '/progress');
  await page.evaluate(async (origin) => {
    const app = await import(new URL('/assets/js/core/app.js', origin).href);
    const { projects } = await import(new URL('/assets/js/data/data-projects.js', origin).href);
    app.recordQuiz('css-01', true);
    app.toggleProjectRequirement(projects[0], projects[0].requirements[0], true);
  }, base);
  const backup = { format: 'kodingu-progress', version: 2, progress: {} };
  const file = { name: 'empty.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) };
  await page.locator('#import-file').setInputFiles(file);
  await page.locator('#confirm-dialog[open]').waitFor();
  await page.locator('#confirm-cancel').click();
  await page.locator('#data-status').filter({ hasText: 'cancelled' }).waitFor();
  const partial = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), progressKey);
  assert(partial.quizzes['css-01'].correct && Object.values(partial.projectChecks)[0].length === 1,
    'import: cancelling preserves a quiz and project checklist at zero XP');
  await page.locator('#import-file').setInputFiles(file);
  await page.locator('#confirm-dialog[open]').waitFor();
  await page.locator('#confirm-action').click();
  await page.locator('#data-status').filter({ hasText: 'Restored' }).waitFor();
  assert(await page.evaluate((key) => Object.keys(JSON.parse(localStorage.getItem(key)).quizzes).length === 0, progressKey),
    'import: confirming replaces the saved partial progress');
  await page.evaluate(() => {
    Storage.prototype.removeItem = () => { throw new DOMException('Storage is blocked', 'SecurityError'); };
  });
  await page.locator('#reset-progress').click();
  await page.locator('#confirm-dialog[open]').waitFor();
  await page.locator('#confirm-action').click();
  await page.locator('#data-status').filter({ hasText: 'Delete could not finish' }).waitFor({ timeout: 5000 });
  assert(true, 'reset: failure to delete is reported to the learner');
}

async function checkMedia(page, base, assert) {
  await runSeries(['html-24', 'html-32'], async (id) => {
    const frame = await previewSolution(page, base, id);
    await frame.locator('img').evaluate((img) => img.decode());
    assert(await frame.locator('img').evaluate((img) => img.naturalWidth > 0), `${id}: the exercise image decodes in the preview`);
    if (id === 'html-32') {
      await frame.locator('a[href="notes/field-notes.html"]').click();
      await frame.getByText(/north path/).waitFor();
      assert(true, 'relative paths: the field notes link opens the supplied reading inside the preview');
    }
  });
  const frame = await previewSolution(page, base, 'html-25');
  const video = frame.locator('video:has(track)');
  await video.evaluate(async (player) => {
    player.muted = true;
    player.textTracks[0].mode = 'showing';
    await player.play();
  });
  await frame.locator('track').evaluate((track) => track.readyState === 2 || new Promise((resolve, reject) => {
    track.addEventListener('load', resolve, { once: true });
    track.addEventListener('error', reject, { once: true });
  }));
  const media = await video.evaluate((v) => ({
    width: v.videoWidth, seconds: v.duration, cues: v.textTracks[0].cues.length
  }));
  assert(media.width > 0 && media.seconds > 0 && media.cues > 0 && await frame.getByRole('link', { name: /download/i }).isVisible(),
    'video: the MP4 plays with English cues and a visible download link', JSON.stringify(media));
  const download = page.waitForEvent('download', { timeout: 8000 });
  await frame.getByRole('link', { name: /download/i }).click();
  const file = await download;
  assert(file.suggestedFilename() === 'tour.mp4' && (await readFile(await file.path())).length > 0,
    'video: the fallback link downloads the clip from the sandboxed preview');
}

async function checkNavigation(browser, base, assert) {
  const context = await browser.newContext({ javaScriptEnabled: false, serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    await runSeries(['/', '/catalog'], async (path) => {
      await page.goto(base + path);
      await runSeries(['html', 'css', 'js'], async (id) => {
        await page.locator(`a[href="/lessons/${id}-01"]`).click();
        await page.getByRole('heading', { level: 1, name: lessonById.get(id + '-01').title }).waitFor();
        await page.goBack();
      });
      assert(true, `${path}: readers can reach all three courses with JavaScript disabled`);
    });
    await runSeries(courses, async (course) => {
      const path = '/course-' + course.id;
      await page.goto(base + path);
      const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
      assert((await page.title()).includes(course.title) && canonical.endsWith(path) &&
        (await page.locator('meta[property="og:title"]').getAttribute('content')).includes(course.title) &&
        (await page.locator('meta[name="description"]').getAttribute('content')) === course.description &&
        await page.locator('a[href^="/lessons/"]').count() === getAllLessons(course).length,
        `${course.title}: the initial HTML provides course-specific metadata and all reading links`);
    });
  } finally {
    await context.close();
  }
}

async function checkProjectsAndResume(page, base, assert) {
  await page.goto(base + '/project?project=project-recipe');
  const boxes = page.locator('.checklist input');
  await boxes.first().waitFor();
  const count = await boxes.count();
  await runSeries(await boxes.all(), (input) => input.check());
  await page.locator('#finish-project').click();
  await page.locator('#finish-panel.is-complete').waitFor();
  await page.locator('#project-editor').fill('<h1>My recipe</h1>');
  await openMore(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#reset-project').click();
  await page.reload();
  await page.locator('#finish-panel.is-complete').waitFor();
  assert(await page.locator('.checklist input:disabled:checked').count() === count,
    'project: resetting completed code preserves the locked checklist after reload');

  await page.goto(base + '/project?project=project-counter');
  const source = (await page.locator('#project-editor').inputValue())
    .replace('// Add the behavior here.', "document.querySelector('#add').addEventListener('click', () => { document.querySelector('#count').textContent = '1 note' });");
  await page.locator('#project-editor').fill(source);
  const received = page.waitForEvent('download');
  await page.locator('#download-project').click();
  const saved = await readFile(await (await received).path(), 'utf8');
  const downloadedPage = await page.context().newPage();
  await downloadedPage.setContent(saved);
  await downloadedPage.locator('#add').click();
  assert(await downloadedPage.locator('#count').textContent() === '1 note' &&
    (await page.locator('#project-main').innerText()).includes('downloaded page'),
    'project: the downloaded HTML retains click handlers and the checklist directs learners there');
  await downloadedPage.close();

  await page.goto(base + '/');
  await page.evaluate(async (url) => {
    const app = await import(url);
    app.resetProgress();
    app.completeLesson({ id: 'css-01', xp: 25, title: 'A CSS rule' });
  }, new URL('/assets/js/core/app.js', base).href);
  await page.reload();
  assert((await page.locator('#hero-cta').getAttribute('href')).includes('lesson=css-02'),
    'resume: finishing a CSS lesson continues in CSS');
  await openLesson(page, base, 'js-03');
  await openLesson(page, base, 'html-02');
  await openLesson(page, base, 'js-03');
  await page.goto(base + '/');
  assert((await page.locator('#hero-cta').getAttribute('href')).includes('lesson=js-03'),
    'resume: revisiting an unfinished lesson updates the destination even on the same day');
}

async function checkRedirectedOffline(browser, assert) {
  const server = await startServer({ port: 0, canonicalRedirects: true });
  const requests = [];
  server.server.on('request', (req) => requests.push(req.url));
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(server.url + '/robots.txt');
    await page.evaluate(async () => {
      const old = await caches.open('kodingu-v1');
      await old.addAll(['/lessons/html-01.html', '/assets/js/data/lessons/html-01.js']);
      await (await caches.open('unrelated-app')).put('/keep', new Response('kept'));
    });
    await page.goto(server.url + '/');
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    const migrated = await page.evaluate(async () => {
      const keys = await caches.keys();
      const current = await caches.open(keys.find((key) => /^kodingu-v\d+$/.test(key)));
      const catalog = await current.match('/catalog.html');
      return !keys.includes('kodingu-v1') && keys.includes('unrelated-app') &&
        catalog?.ok && !catalog.redirected &&
        Boolean(await current.match('/lessons/html-01.html')) &&
        Boolean(await current.match('/assets/js/data/lessons/html-01.js'));
    });
    assert(migrated, 'offline: activation migrates visited reading and module, preserving unrelated caches');

    requests.length = 0;
    await openLesson(page, server.url, 'html-02');
    const modulePath = '/assets/js/data/lessons/html-02.js';
    await page.waitForFunction(async (path) => Boolean(await caches.match(path)), modulePath);
    await page.waitForLoadState('networkidle');
    const documentRequests = requests.filter((path) => path === '/lesson?course=html&lesson=html-02').length;
    assert(documentRequests === 1 && requests.filter((path) => path === modulePath).length === 1,
      'offline: a controlled lesson reaches the server once for its document and once for its data', JSON.stringify(requests));

    await context.setOffline(true);
    const coursePaths = ['/catalog.html', '/course?course=html', '/course.html?course=html', '/course-html'];
    await runSeries(coursePaths, async (path) => {
      await page.goto(server.url + path);
      const title = path.includes('catalog') ? 'One language at a time.' : 'HTML';
      await page.getByRole('heading', { name: title, level: 1 }).waitFor();
    });
    assert(true, 'offline: catalog and both legacy course aliases open offline on a server with 308 redirects');
    await page.goto(server.url + '/lessons/html-01');
    await page.getByRole('heading', { name: lessonById.get('html-01').title, exact: true }).waitFor();
    await openLesson(page, server.url, 'html-01');
    assert((await page.locator('#lesson-title').textContent()).includes(lessonById.get('html-01').title),
      'offline: the migrated reading and interactive lesson both open without a connection');
    await page.goto(server.url + '/lessons/missing/deeper');
    await page.getByRole('link', { name: 'Open the catalog' }).click();
    await page.getByRole('heading', { level: 1, name: 'One language at a time.' }).waitFor();
    await context.setOffline(false);
    await page.goto(server.url + '/lessons/missing/deeper');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Learn' }).click();
    assert(new URL(page.url()).pathname === '/catalog', 'navigation: nested offline and 404 pages recover to the real catalog');
  } finally {
    await context.close();
    await server.close();
  }
}

async function checkResponsiveWorkspace(page, base, assert) {
  await page.setViewportSize({ width: 390, height: 500 });
  await openLesson(page, base, 'html-01');
  const editor = page.locator('#editor-code');
  await editor.fill('<style>@media(min-width:700px){p{color:rgb(0,128,0)}}</style><p>Responsive</p>');
  await editor.evaluate((node) => node.setSelectionRange(2, 8));
  await page.locator('#run-code').click();
  const panel = page.locator('[data-preview-width]');
  const frame = page.frameLocator('#editor-frame');
  await frame.getByText('Responsive').waitFor();
  await runSeries([375, 768, 1024], async (width) => {
    await panel.selectOption(String(width));
    const viewport = await frame.locator('body').evaluate((body) => ({
      width: innerWidth,
      desktop: getComputedStyle(body.querySelector('p')).color === 'rgb(0, 128, 0)'
    }));
    assert(viewport.width === width && viewport.desktop === (width >= 700),
      `mobile preview: ${width}px changes the actual iframe and evaluates learner media queries`);
  });
  await page.locator('[data-ws-tab="code"]').click();
  assert(await editor.evaluate((node) => node.selectionStart === 2 && node.selectionEnd === 8),
    'mobile workspace: switching panels preserves the selection');
  await editor.fill('abc\ndef');
  await editor.evaluate((node) => node.setSelectionRange(0, node.value.length, 'backward'));
  await editor.press('Control+]');
  assert(await editor.evaluate((node) => node.value === '  abc\n  def' && node.selectionStart === 2 &&
    node.selectionEnd === node.value.length && node.selectionDirection === 'backward'),
    'editor: indent preserves a backward multi-line selection');
  await editor.press('Control+[');
  assert(await editor.evaluate((node) => node.value === 'abc\ndef' && node.selectionStart === 0 &&
    node.selectionEnd === node.value.length), 'editor: outdent preserves the original selection');
  await openStage(page, 'quiz');
  await page.locator('input[name=quiz]').nth((lessonById.get('html-01').quiz.answer + 1) % 3).check();
  await page.locator('#quiz-check').click();
  assert(!await page.locator('#quiz-explanation p').isVisible(), 'quiz: explanation starts collapsed after an incorrect answer');
  await page.locator('#quiz-explanation summary').click();
  assert(await page.locator('#quiz-explanation p').innerText() === lessonById.get('html-01').quiz.explanation,
    'quiz: explanation is available on request after an incorrect answer');

  await openLesson(page, base, 'js-01');
  await editor.fill('const value = ;');
  await page.locator('#run-code').click();
  await page.locator('[data-preview-error]').filter({ hasText: 'Unexpected token' }).waitFor();
  assert(await page.locator('[data-preview-status]').getAttribute('data-state') === 'error',
    'mobile preview: syntax errors appear in preview chrome with error status');
  await page.locator('#check-code').click();
  await page.locator('[data-check-error]').filter({ hasText: 'Unexpected token' }).waitFor();
  assert((await page.locator('#checks-summary').textContent()).includes('interrupted'),
    'mobile checks: syntax errors appear in the visible Checks panel');

  const revisions = await page.evaluate(async (url) => {
    const { createPreviewRunner } = await import(url);
    const editor = document.createElement('textarea');
    const frame = document.createElement('iframe');
    const builds = new Map();
    let status;
    const runner = createPreviewRunner({
      editor,
      frame,
      build: (value) => new Promise((resolve) => builds.set(value, resolve)),
      onStatus: (value) => { status = value; }
    });
    editor.value = 'first';
    const first = runner.runPreview();
    editor.value = 'second';
    const second = runner.runPreview();
    builds.get('second')('<p>second</p>');
    await second;
    builds.get('first')('<p>first</p>');
    await first;
    const latest = frame.srcdoc === '<p>second</p>' && status === 'current';
    editor.value = 'third';
    const third = runner.runPreview();
    editor.value = 'fourth';
    runner.markStale();
    builds.get('third')('<p>third</p>');
    await third;
    return { latest, editWins: frame.srcdoc === '<p>second</p>' && status === 'stale' };
  }, new URL('/assets/js/editor/workspace.js', base).href);
  assert(revisions.latest && revisions.editWins, 'preview: late renders cannot replace newer output or override an edit');
}

async function checkWorkspaceAccessibility(page, base, assert) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, base, 'html-01');
  await openStage(page, 'learn');
  const readingWidths = await page.locator('#panel-learn .theory > p').first().evaluate((paragraph) => ({
    paragraph: paragraph.getBoundingClientRect().width,
    column: paragraph.closest('.stage-panels').getBoundingClientRect().width
  }));
  assert(readingWidths.column > 760 && Math.abs(readingWidths.paragraph - readingWidths.column) < 1,
    'lesson: desktop paragraphs fill the full lesson column');
  await openStage(page, 'code');
  await page.locator('[data-preview-expand]').click();
  assert(!await page.locator('#editor-code').isVisible(), 'desktop preview: Expand brings the preview across the workspace');
  await page.locator('[data-preview-expand]').click();
  await page.locator('[data-preview-hide]').click();
  assert(!await page.locator('#editor-frame').isVisible() &&
    await page.locator('[data-preview-show]').evaluate((node) => node === document.activeElement),
  'desktop preview: hiding the pane focuses its restore action');
  await page.locator('[data-preview-show]').press('Enter');
  assert(await page.locator('#editor-frame').isVisible() &&
    await page.locator('[data-preview-hide]').evaluate((node) => node === document.activeElement),
  'desktop preview: keyboard restore returns focus to the preview toolbar');

  const theme = page.getByRole('combobox', { name: 'Color theme' });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await theme.selectOption('light');
  assert(await page.locator('html').getAttribute('data-theme') === 'light', 'theme: explicit Light pins the scheme');
  await theme.selectOption('system');
  assert(await page.locator('html').getAttribute('data-theme') === 'dark', 'theme: System restores the system scheme');

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32 } });
  await page.reload();
  await page.locator('#editor-code').waitFor();
  assert(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize === '32px' &&
    document.documentElement.scrollWidth <= innerWidth), 'accessibility: 200% default text size keeps the desktop workspace in the viewport');
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: 16 } });
  await page.setViewportSize({ width: 320, height: 480 });
  await openStage(page, 'learn');
  const learnTab = page.getByRole('tab', { name: 'Learn' });
  await learnTab.focus();
  await learnTab.press('ArrowRight');
  const quiz = page.getByRole('tabpanel', { name: 'Quiz' });
  assert(await quiz.getByRole('group', { name: lessonById.get('html-01').quiz.question }).isVisible() &&
    !await page.locator('#editor-code').isVisible(), 'accessibility: keyboard stages expose their named quiz group and hide inactive panels');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'accessibility: the quiz reflows at 320 CSS pixels');
}

async function checkEditorHistory(page, base, assert) {
  await openLesson(page, base, 'html-01');
  const editor = page.locator('#editor-code');
  await editor.fill('');
  await editor.pressSequentially('abc');
  await editor.press('Control+]');
  await editor.press('ControlOrMeta+z');
  const afterIndentUndo = await editor.inputValue();
  await editor.press('ControlOrMeta+z');
  assert(afterIndentUndo === 'abc' && await editor.inputValue() === '',
    'editor history: Undo reverses indentation before the preceding typing group');
  await editor.press('ControlOrMeta+Shift+z');
  await editor.press('ControlOrMeta+Shift+z');
  assert(await editor.inputValue() === '  abc', 'editor history: Redo replays typing and indentation in order');

  await editor.fill('  if (ready) {');
  await editor.press('End');
  await editor.press('Enter');
  assert(await editor.inputValue() === '  if (ready) {\n    ', 'editor history: Enter inserts an indented line');
  await openMore(page);
  await page.locator('[data-editor-undo]').click();
  assert(await editor.inputValue() === '  if (ready) {' && await editor.evaluate((node) => node === document.activeElement),
    'editor history: the Undo control restores the line and returns focus to the editor');
  await editor.press('a');
  await openMore(page);
  assert(await page.locator('[data-editor-redo]').isDisabled(), 'editor history: a new edit discards the redo branch');

  await editor.press('Escape');
  await editor.focus();
  await openMore(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#reset-code').click();
  const starter = await editor.inputValue();
  await editor.press('ControlOrMeta+z');
  assert(await editor.inputValue() === starter, 'editor history: Reset clears earlier edits from Undo');
}

async function checkDraftRecovery(page, base, assert) {
  await openLesson(page, base, 'css-07');
  await page.locator('#editor-code').fill('p { color: teal; }');
  await page.waitForFunction(() => document.querySelector('[data-save-status]').dataset.state === 'saved');
  await page.locator('#editor-code').fill('p { color: red; }');
  await page.locator('#editor-code').fill('p { color: teal; }');
  await page.waitForFunction(() => document.querySelector('[data-save-status]').dataset.state === 'saved');
  assert(true, 'draft: reverting to the saved revision settles the save status');

  await page.goto(base + '/catalog.html');
  assert((await page.locator('[data-course="css"] .catalog-actions a').getAttribute('href')).includes('css-07'),
    'catalog: a first saved draft is resumable');
  await page.goto(base + '/course-css');
  assert((await page.locator('.course-side a.button-primary').getAttribute('href')).includes('css-07'),
    'course: resume matches the catalog without a finished lesson');
  await page.goto(base + '/progress.html');
  assert((await page.locator('.resume-card .button-primary').getAttribute('href')).includes('css-07'),
    'progress: the last visit matches the course resume target');
  await page.locator('#reset-progress').click();
  assert((await page.locator('#confirm-body').innerText()).includes('deletes any saved lesson, challenge, and project code drafts'),
    'progress: delete confirmation includes drafts even without a finished lesson');
  await page.locator('#confirm-action').click();
  await page.waitForFunction(() => !localStorage.getItem('kodingu.draft.css-07'));
  assert(await page.evaluate(() => localStorage.getItem('kodingu.ui.lastLesson') === null),
    'progress: deletion clears the last visit with the drafts');

  await page.goto(base + '/project.html?project=project-recipe');
  const box = page.locator('.checklist input').first();
  await box.check();
  await openMore(page);
  let explained = false;
  page.once('dialog', async (dialog) => {
    explained = dialog.message().includes('clears your self-checks');
    await dialog.dismiss();
  });
  await page.locator('#reset-project').click();
  assert(explained && await box.isChecked(), 'project: declining a checklist-only reset retains the checklist');
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#reset-project').click();
  assert(!await box.isChecked(), 'project: confirming a checklist-only reset clears the checklist');

  await runSeries(await page.locator('.checklist input').all(), (input) => input.check());
  const source = '<h1>Draft available in memory</h1>';
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith('kodingu.projectDraft.')) throw new DOMException('Storage is full', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.locator('#project-editor').fill(source);
  await page.locator('#finish-project').click();
  assert(await page.locator('#project-editor').inputValue() === source &&
    await page.locator('#finish-heading').evaluate((node) => node === document.activeElement) &&
    await page.locator('[data-download-draft]').isVisible(),
  'project: completing with a failed draft write keeps the code, offers download and focuses the finish heading');

  await openLesson(page, base, 'html-25');
  const legacy = '<video controls width="640" poster="cover.jpg"><source src="tour.mp4" type="video/mp4">' +
    '<track kind="captions" src="tour-en.vtt" srclang="en" label="English">' +
    '<p>Download <a href="tour.mp4">the video</a>.</p></video>';
  await page.locator('#editor-code').fill(legacy);
  await page.locator('#check-code').click();
  await page.getByText('All 5 passed', { exact: true }).waitFor();
  assert(true, 'HTML-25: the legacy video solution still passes all five checks');
}

export async function verifyRegressions(browser, base, assert) {
  const groups = [
    checkEditor, checkCheckerFailure, checkStorage, checkPartialImport, checkMedia,
    checkProjectsAndResume, checkResponsiveWorkspace, checkDraftRecovery, checkWorkspaceAccessibility,
    checkEditorHistory
  ];
  await runSeries(groups, async (group) => {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      await group(page, base, assert);
    } finally {
      await context.close();
    }
  });
  await checkNavigation(browser, base, assert);
  await checkRedirectedOffline(browser, assert);
}

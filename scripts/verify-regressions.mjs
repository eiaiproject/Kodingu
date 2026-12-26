import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { courses, getAllLessons } from '../assets/js/data/data.js';
import { lessonReviews } from '../assets/js/data/quiz-feedback.js';
import { startServer } from './dev-server.mjs';
import { runSeries } from './series.mjs';

const proseLinesScript = fileURLToPath(new URL('./lib/prose-lines.js', import.meta.url));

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
    await page.locator('[data-check-guidance]').textContent() === 'Code changed. Check again to test the current draft.' &&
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
  await runSeries(Array.from({ length: 6 }), async () => {
    await page.keyboard.press('Tab');
    stops.push(await page.evaluate(() => document.activeElement.tagName));
  });
  await frame.locator('#name').focus();
  await page.keyboard.type('Mira');
  const name = await frame.locator('#name').inputValue();
  await page.keyboard.press('Tab');
  const formTabLeavesInput = await frame.locator('#name').evaluate((input) => document.activeElement !== input);
  assert(
    stops.slice(0, 2).every((tag) => tag === 'SELECT') &&
      stops.slice(2, 5).every((tag) => tag === 'BUTTON') &&
      stops[5] === 'IFRAME' &&
      name === 'Mira' && formTabLeavesInput,
    'keyboard: the split, viewport controls, preview form, and workspace are all reachable by Tab',
    JSON.stringify(stops)
  );
}

async function checkCheckerFailure(page, base, assert) {
  await page.route('**/preflight-worker.js', (route) => route.abort());
  await openLesson(page, base, 'js-01');
  await page.locator('#editor-code').fill(lessonById.get('js-01').challenge.solution);
  await page.locator('#check-code').click();
  await page.locator('#script-error').filter({ hasText: 'Try Run or Check again' }).waitFor();
  assert(!await page.locator('.check-item.is-pass').count() && await page.locator('[data-check-retry]').isVisible() &&
    await page.locator('[data-check-guidance]').textContent() === 'Fix the error, then choose Check code again.' &&
    await page.locator('#finish-lesson').isDisabled(),
  'preflight: an unavailable checker blocks the run and offers a retry action with a next step');
  await page.unroute('**/preflight-worker.js');
  await page.locator('[data-check-retry]').click();
  await page.waitForFunction(() => document.querySelector('#checks-summary').textContent.startsWith('All '));
  assert(await page.locator('#script-error').isHidden() && await page.locator('[data-check-retry]').isHidden() &&
    await page.locator('[data-check-guidance]').textContent() === 'All checks passed. Review the remaining criteria, then finish.',
  'preflight: the explicit retry succeeds, clears the error state, and names the next step');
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
  const dialogBounds = await page.locator('#confirm-dialog').evaluate((dialog) => {
    const rect = dialog.getBoundingClientRect();
    return {
      left: rect.left,
      right: window.innerWidth - rect.right,
      top: rect.top,
      bottom: window.innerHeight - rect.bottom,
      width: rect.width,
      height: rect.height
    };
  });
  assert(Math.abs(dialogBounds.left - dialogBounds.right) <= 2 && dialogBounds.top > 0 &&
    dialogBounds.bottom > 0 && dialogBounds.width <= 544,
  'dialog: the confirmation is centered, within the viewport, and keeps its measured width', JSON.stringify(dialogBounds));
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
    const project = projects[0];
    app.toggleProjectRequirement(project, project.requirements[0], true, project.starter);
  }, base);
  const before = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), progressKey);
  assert(before.projectChecks['project-recipe']?.length === 1, 'import: fixture starts with one project check');
  const backup = { format: 'kodingu-progress', version: 2, progress: {} };
  const file = { name: 'empty.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) };
  await page.locator('#import-file').setInputFiles(file);
  await page.locator('#confirm-dialog[open]').waitFor();
  await page.locator('#confirm-cancel').click();
  await page.locator('#data-status').filter({ hasText: 'cancelled' }).waitFor();
  const partial = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), progressKey);
  assert(partial.quizzes['css-01'].correct && partial.projectChecks['project-recipe']?.length === 1,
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

    await page.goto(base + '/lessons/html-01');
    const staticNav = await page.locator('.static-nav a').allTextContents();
    const staticCrumb = await page.locator('.static-article .breadcrumb a').first().textContent();
    assert(staticNav[0] === 'Learn' && staticCrumb === 'Learn',
      'static reading: the generated navigation and breadcrumb use the public Learn label',
      JSON.stringify({ staticNav, staticCrumb }));
  } finally {
    await context.close();
  }
}

async function checkProjectReviewIsolation(page, base, assert) {
  const other = await page.context().newPage();
  const url = base + '/project?project=project-recipe';
  try {
    await Promise.all([page.goto(url), other.goto(url)]);
    await page.locator('#project-editor').fill('<main>Draft A</main>');
    const boxes = page.locator('.checklist input');
    await boxes.first().check();
    await other.locator('#project-editor').fill('<main>Draft B</main>');
    await runSeries(await other.locator('.checklist input').all(), (input) => input.check());
    await boxes.nth(1).check();
    assert(await page.locator('.checklist input:checked').count() === 2 &&
      await page.locator('#finish-project').isDisabled() && await other.locator('#finish-project').isEnabled(),
    'project: reviews in two tabs stay bound to their respective drafts');
    await page.locator('#finish-project').dispatchEvent('click');
    const progress = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), progressKey);
    assert(progress.xp === 0 && !progress.completedProjects['project-recipe'],
      'project: another tab’s checks cannot authorize completion');
    await other.reload();
    await other.locator('#finish-project').waitFor();
    assert(await other.locator('#finish-project').isDisabled() &&
      await other.locator('.checklist input:checked').count() === 0,
    'project: reloading an unfinished draft requires a fresh review');
  } finally {
    await other.close();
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
    .replace('</script>', "document.querySelector('#add').addEventListener('click', () => { document.querySelector('#count').textContent = '1 note' });</script>");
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

async function checkCurriculumUpgrade(browser, base, assert) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    const lesson = lessonById.get('js-15');
    const draft = "document.querySelector('#status').textContent = 'My saved draft ran';";
    const at = '2026-11-30T12:00:00.000Z';
    const progress = {
      version: 2,
      xp: lesson.xp,
      completed: { 'js-15': { at, xp: lesson.xp, title: lesson.title } },
      quizzes: { 'js-15': { at, correct: true } }
    };
    await page.goto(base + '/robots.txt');
    await page.evaluate(async ({ draft, progress, at }) => {
      const old = await caches.open('kodingu-v53');
      await old.addAll(['/lessons/js-15.html', '/assets/js/data/lessons/js-15.js']);
      localStorage.setItem('kodingu.progress.v1', JSON.stringify(progress));
      localStorage.setItem('kodingu.draft.js-15', draft);
      localStorage.setItem('kodingu.ui.lastLesson', JSON.stringify({ course: 'js', lesson: 'js-15', at }));
    }, { draft, progress, at });
    await page.goto(base + '/');
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    const cacheName = (await readFile(new URL('../sw.js', import.meta.url), 'utf8'))
      .match(/const CACHE = '([^']+)'/)[1];
    assert(await page.evaluate(async (current) => {
      const keys = await caches.keys();
      return keys.includes(current) && !keys.includes('kodingu-v53') &&
        Boolean(await caches.match('/assets/js/data/lessons/js-15.js'));
    }, cacheName), 'curriculum upgrade: v53 visited JS-15 is migrated to the new cache');
    await openLesson(page, base, 'js-15');
    const state = await page.evaluate(() => ({
      completed: JSON.parse(localStorage.getItem('kodingu.progress.v1')),
      preview: document.querySelector('[data-preview-status]').dataset.state
    }));
    assert(await page.locator('#editor-code').inputValue() === draft && state.preview === 'idle' &&
      state.completed.xp === lesson.xp && state.completed.completed['js-15'].at === at &&
      state.completed.quizzes['js-15'].correct && state.completed.quizzes['js-15'].at === at,
    'curriculum upgrade: JS-15 completion, XP, quiz and draft survive without running the draft');

    const assets = lessonById.get('html-24').previewAssets;
    const dimensions = await page.evaluate(async (paths) => Promise.all(paths.map(async (path) => {
      const response = await fetch('/' + path);
      const image = await createImageBitmap(await response.blob());
      const width = image.width;
      image.close();
      return width;
    })), assets);
    assert(dimensions.every((width, index) => width === [720, 480, 960][index]),
      'html-24: all supplied URLs decode at their expected intrinsic widths', JSON.stringify(dimensions));
    await previewSolution(page, base, 'html-24');
    // Online responses now precede the background cache write.
    await page.waitForFunction(async (paths) =>
      (await Promise.all(paths.map((path) => caches.match('/' + path)))).every(Boolean), assets);
    await context.setOffline(true);
    const frame = await previewSolution(page, base, 'html-24');
    const image = await frame.locator('img').evaluate(async (node) => {
      await node.decode();
      return { source: node.currentSrc.startsWith('data:'), width: node.naturalWidth,
        embedded: node.srcset.match(/data:image/g)?.length };
    });
    assert(image.source && image.width > 0 && image.embedded === 2,
      'html-24: warmed offline preview decodes an embedded image and includes both embedded candidates');
    await runSeries(['/guides/your-own-website', '/guides/your-own-website.html'], async (route) => {
      const response = await page.goto(base + route);
      assert(response?.ok() && await page.locator('code[data-example-file]').count() === 3,
        `guide: ${route} is available from the shell cache offline`);
    });
  } finally {
    await context.close();
  }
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
      const old = await caches.open('kodingu-v44');
      await old.addAll(['/lessons/html-01.html', '/assets/js/data/lessons/html-01.js']);
      await (await caches.open('unrelated-app')).put('/keep', new Response('kept'));
      localStorage.setItem('kodingu.progress.v1', JSON.stringify({ version: 2, xp: 0 }));
      localStorage.setItem('kodingu.draft.html-01', '<h1>A draft kept during the upgrade</h1>');
    });
    await page.goto(server.url + '/');
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    const migrated = await page.evaluate(async () => {
      const keys = await caches.keys();
      const current = await caches.open(keys.find((key) => /^kodingu-v\d+$/.test(key)));
      const catalog = await current.match('/catalog.html');
      return !keys.includes('kodingu-v44') && keys.includes('unrelated-app') &&
        catalog?.ok && !catalog.redirected &&
        Boolean(await current.match('/lessons/html-01.html')) &&
        Boolean(await current.match('/assets/js/data/lessons/html-01.js')) &&
        localStorage.getItem('kodingu.progress.v1') === JSON.stringify({ version: 2, xp: 0 }) &&
        localStorage.getItem('kodingu.draft.html-01') === '<h1>A draft kept during the upgrade</h1>';
    });
    assert(migrated, 'offline: a v44 upgrade preserves saved reading, module, progress, draft and unrelated cache');

    const probe = await page.evaluate(async (origin) => {
      const { probeCachedPaths } = await import(new URL('/assets/js/core/offline.js', origin).href);
      return probeCachedPaths(['/catalog.html', '/lessons/html-01.html', '/lessons/html-30']);
    }, server.url);
    assert(probe.supported && probe.cached.includes('/catalog.html') &&
      probe.cached.includes('/lessons/html-01.html') && !probe.cached.includes('/lessons/html-30'),
    'offline: the cache probe reports real saved paths and never invents an unavailable one',
    JSON.stringify(probe));

    requests.length = 0;
    await openLesson(page, server.url, 'html-02');
    const modulePath = '/assets/js/data/lessons/html-02.js';
    await page.waitForFunction(async (path) => Boolean(await caches.match(path)), modulePath);
    await page.waitForLoadState('networkidle');
    const documentRequests = requests.filter((path) => path === '/lesson?course=html&lesson=html-02').length;
    assert(documentRequests === 1 && requests.filter((path) => path === modulePath).length === 1,
      'offline: a controlled lesson reaches the server once for its document and once for its data', JSON.stringify(requests));

    await page.goto(server.url + '/lessons/html-02');
    await page.waitForFunction(async () => Boolean(await caches.match('/lessons/html-02')));
    await context.setOffline(true);
    await page.goto(server.url + '/offline.html');
    await page.locator('#offline-status a[href="/catalog.html"]').waitFor({ timeout: 8000 });
    const offlineStatus = await page.locator('#offline-status').innerText();
    const offlineLinks = await page.locator('#offline-status a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    const offlineLast = await page.evaluate(() => localStorage.getItem('kodingu.ui.lastLesson'));
    assert(offlineStatus.includes('Saved on this device') &&
      offlineLinks.includes('/catalog.html') &&
      (offlineLinks.includes('/lesson?course=html&lesson=html-02') ||
       offlineLinks.includes('/lesson.html?course=html&lesson=html-02')) &&
      (offlineLinks.includes('/course-html') ||
       offlineLinks.includes('/course-html.html')),
    'offline: the fallback lists only entry points that the cache actually holds, including the last lesson',
    JSON.stringify({ offlineStatus, offlineLinks, offlineLast }));
    await page.locator('#offline-status').getByRole('link', { name: 'Last lesson', exact: true }).click();
    await page.locator('#lesson-title').waitFor();
    await page.evaluate(async (path) => {
      const keys = await caches.keys();
      const active = await caches.open(keys.find((key) => /^kodingu-v\d+$/.test(key)));
      const module = await active.match(path);
      const unclaimed = await caches.open('kodingu-v99999');
      await unclaimed.put(path, module);
      await active.delete(path);
    }, modulePath);
    await page.goto(server.url + '/offline.html');
    await page.locator('#offline-status a[href="/catalog.html"]').waitFor();
    assert(await page.locator('#offline-status').getByRole('link', { name: 'Last lesson', exact: true }).count() === 0,
      'offline: a cached lesson shell and a module in an inactive cache do not imply readiness');
    await page.goto(server.url + '/lesson?course=html&lesson=html-02');
    const savedReading = page.locator('#lesson-cache-status').getByRole('link', { name: 'Open the saved reading' });
    await savedReading.click();
    assert(await page.locator('.static-article h1').innerText() === lessonById.get('html-02').title,
      'offline: a failed interactive lesson links to cached no-JavaScript reading');
    await page.evaluate(async (path) => {
      const activeName = (await caches.keys()).find((key) => /^kodingu-v\d+$/.test(key) && key !== 'kodingu-v99999');
      await (await caches.open(activeName)).put(path, await (await caches.open('kodingu-v99999')).match(path));
      await caches.delete('kodingu-v99999');
    }, modulePath);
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
    await page.goto(server.url + '/lesson?course=html&lesson=html-99');
    await page.getByRole('heading', { name: 'You are offline.' }).waitFor();
    assert(true, 'offline: an unknown lesson query does not reuse the cached lesson shell');
    await page.goto(server.url + '/lessons/missing/deeper');
    await page.getByRole('link', { name: 'Open the catalog' }).click();
    await page.getByRole('heading', { level: 1, name: 'One language at a time.' }).waitFor();
    await page.goto(server.url + '/lessons/html-32');
    await page.getByRole('heading', { name: 'You are offline.' }).waitFor();
    await context.setOffline(false);
    await page.getByRole('button', { name: 'Retry', exact: true }).click();
    const retryTitle = await page.getByRole('main').getByRole('heading', { level: 1 }).innerText();
    assert(retryTitle === lessonById.get('html-32').title,
      'offline: Retry reopens the originally requested page after reconnecting', retryTitle);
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
  await openStage(page, 'learn');
  const mobileReading = await page.locator('#panel-learn .theory > p').first().evaluate((paragraph) => ({
    paragraph: paragraph.getBoundingClientRect().width,
    panel: paragraph.closest('.stage-panel').getBoundingClientRect().width
  }));
  assert(mobileReading.paragraph >= mobileReading.panel - 2 && mobileReading.paragraph <= mobileReading.panel + 1,
    'mobile reading: prose uses the available width at 390px', JSON.stringify(mobileReading));
  await openStage(page, 'code');
  const editor = page.locator('#editor-code');
  await editor.focus();
  const actionsWhileEditing = await page.locator('.workspace-actions').evaluate((node) => getComputedStyle(node).position);
  await editor.evaluate((node) => node.blur());
  const actionsWhenIdle = await page.locator('.workspace-actions').evaluate((node) => getComputedStyle(node).position);
  await page.locator('#check-code').scrollIntoViewIfNeeded();
  const checkReachable = await page.locator('#check-code').evaluate((button) => {
    const rect = button.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    return Boolean(hit && (hit === button || button.contains(hit)));
  });
  assert(actionsWhileEditing === 'static' && actionsWhenIdle === 'sticky' && checkReachable,
    'mobile keyboard: focus releases the sticky bar, idle actions stay reachable, and Check code is not covered',
    JSON.stringify({ actionsWhileEditing, actionsWhenIdle, checkReachable }));
  await openMore(page);
  await page.locator('[data-editor-size-select]').selectOption('small');
  const mobileFont = await editor.evaluate((node) => getComputedStyle(node).fontSize);
  await page.locator('[data-editor-size-select]').selectOption('normal');
  await page.keyboard.press('Escape');
  assert(mobileFont === '16px', 'mobile editor: the text size stays at 16px to avoid focus zoom', mobileFont);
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
  assert((await page.locator('#quiz-feedback').innerText()).startsWith('That choice is incorrect. Try again. ') &&
    await page.getByText(lessonById.get('html-01').quiz.explanation, { exact: true }).count() === 0,
    'quiz: incorrect feedback offers a retry without disclosing the explanation');
  await page.locator('input[name=quiz]').nth(lessonById.get('html-01').quiz.answer).check();
  await page.locator('#quiz-check').click();
  assert(await page.locator('#quiz-feedback').innerText() === 'Correct. ' + lessonById.get('html-01').quiz.explanation,
    'quiz: the explanation appears after the correct answer');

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
  assert(await page.locator('.ws-task').isVisible() &&
    await page.locator('.ws-task .requirements li').count() > 0,
  'mobile workspace: the task summary is reachable from the Checks panel');
  await page.getByRole('button', { name: 'Return to code' }).click();
  assert(!await page.locator('.ws-task').isVisible() &&
    await page.locator('[data-ws-tab="code"]').evaluate((tab) => tab === document.activeElement) &&
    await editor.inputValue() === 'const value = ;',
    'mobile workspace: Return to code restores the tab and preserves the draft');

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

  await page.goto(base + '/progress.html');
  await page.locator('#reset-progress').click();
  await page.locator('#confirm-dialog[open]').waitFor();
  const actionOrder = await page.locator('#confirm-dialog .confirm-actions .button:not([hidden])').evaluateAll(
    (buttons) => buttons.map((button) => ({ id: button.id, top: button.getBoundingClientRect().top }))
  );
  const cancelTop = actionOrder.find((button) => button.id === 'confirm-cancel')?.top || 0;
  const deleteTop = actionOrder.find((button) => button.id === 'confirm-action')?.top || 0;
  assert(actionOrder.length >= 2 && cancelTop < deleteTop,
    'mobile dialog: cancel and backup are visually ordered before the destructive action', JSON.stringify(actionOrder));
  await page.keyboard.press('Escape');

  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(base + '/index.html');
  await openLesson(page, base, 'css-01');
  const landscape = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    tabs: getComputedStyle(document.querySelector('.ws-tabs')).display,
    runHeight: document.querySelector('#run-code').getBoundingClientRect().height
  }));
  assert(landscape.overflow <= 1 && landscape.tabs === 'flex' && landscape.runHeight >= 44,
    'mobile landscape: the workspace reflows with reachable controls and no page overflow', JSON.stringify(landscape));
}

async function checkWorkspaceAccessibility(page, base, assert) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + '/index.html');
  await page.keyboard.press('Tab');
  const skipLink = await page.evaluate(() => ({
    text: document.activeElement?.textContent?.trim(),
    className: document.activeElement?.className
  }));
  await page.keyboard.press('Enter');
  const mainFocused = await page.evaluate(() => document.activeElement?.id === 'main');
  assert(skipLink.text === 'Skip to content' && skipLink.className === 'skip-link' && mainFocused,
    'keyboard: the first Tab reaches the skip link and Enter moves focus to main', JSON.stringify({ skipLink, mainFocused }));
  await openLesson(page, base, 'html-01');
  await openStage(page, 'learn');
  const readingWidths = await page.locator('#panel-learn .theory > p').first().evaluate((paragraph) => {
    const measure = (node) => {
      const probe = document.createElement('span');
      probe.textContent = '0';
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:inherit';
      node.append(probe);
      const ch = probe.getBoundingClientRect().width;
      probe.remove();
      const widths = globalThis.__kodinguProseLineWidths(node, ch);
      return {
        chars: Math.max(0, ...widths),
        lines: widths.length,
        worst: widths.filter((width) => width > 76).length
      };
    };
    const panel = paragraph.closest('.stage-panel').getBoundingClientRect();
    const initial = measure(paragraph);
    const style = document.createElement('style');
    style.textContent = '#panel-learn .theory > p { max-inline-size: none }';
    document.head.append(style);
    const uncapped = measure(paragraph);
    style.remove();
    return {
      paragraph: paragraph.getBoundingClientRect().width,
      column: paragraph.closest('.stage-panels').getBoundingClientRect().width,
      panel: panel.width,
      leftAligned: Math.abs(paragraph.getBoundingClientRect().left - panel.left) < 2,
      measure: getComputedStyle(paragraph).maxInlineSize,
      initial,
      uncapped
    };
  });
  assert(readingWidths.column > 900 && readingWidths.panel === readingWidths.column &&
    readingWidths.paragraph < readingWidths.column - 100 && readingWidths.leftAligned &&
    readingWidths.initial.lines >= 2 && readingWidths.initial.chars >= 45 &&
    readingWidths.initial.chars <= 78 && readingWidths.initial.worst === 0,
  'lesson: desktop prose uses its own readable column inside the full-width stage', JSON.stringify(readingWidths));
  assert(readingWidths.uncapped.chars > 90 && readingWidths.uncapped.worst > 0,
    'lesson: removing the reading column is detected as an overlong line regression', JSON.stringify(readingWidths.uncapped));
  await openStage(page, 'code');
  const codeWidths = await page.evaluate(() => ({
    workspace: document.querySelector('.workspace').getBoundingClientRect().width,
    editor: document.querySelector('.ws-editor').getBoundingClientRect().width
  }));
  assert(codeWidths.workspace > 900 && codeWidths.editor > 400,
    'lesson: the workspace and editor keep their width instead of inheriting the reading measure', JSON.stringify(codeWidths));
  assert(await page.getByRole('region', { name: 'Code editor: index.html' }).isVisible() &&
    await page.getByRole('region', { name: 'Preview', exact: true }).isVisible() &&
    await page.getByRole('region', { name: 'Checks', exact: true }).isVisible(),
  'desktop workspace: simultaneous panes have names independent of the mobile tabs');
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

async function checkEditorErgonomics(page, base, assert) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openLesson(page, base, 'html-01');
  const editor = page.locator('#editor-code');
  await editor.fill(Array.from({ length: 80 }, (_, index) => `line ${index + 1}`).join('\n'));
  await page.waitForFunction(() => document.querySelector('[data-editor-gutter]').textContent.endsWith('80'));
  const gutterState = await page.evaluate(() => ({
    hidden: document.querySelector('[data-editor-gutter]').getAttribute('aria-hidden'),
    numbers: document.querySelector('[data-editor-gutter]').textContent.split('\n').length,
    sourceLines: document.querySelector('#editor-code').value.split('\n').length
  }));
  assert(gutterState.hidden === 'true' && gutterState.numbers === gutterState.sourceLines,
    'editor: the decorative gutter numbers every line without changing the source', JSON.stringify(gutterState));

  await editor.evaluate((node) => { node.scrollTop = 160; node.dispatchEvent(new Event('scroll')); });
  const scrolled = await page.evaluate(() => ({
    gutter: document.querySelector('[data-editor-gutter]').scrollTop,
    editor: document.querySelector('#editor-code').scrollTop
  }));
  assert(Math.abs(scrolled.gutter - scrolled.editor) <= 1 && scrolled.editor > 0,
    'editor: the gutter follows the textarea scroll', JSON.stringify(scrolled));

  await openMore(page);
  const downloadButton = page.locator('.editor-menu-list [data-download-draft]');
  assert(await downloadButton.isVisible(), 'editor: source download is available before any failure');
  const download = page.waitForEvent('download');
  await downloadButton.click();
  const file = await download;
  assert(['index.html', 'kodingu-code.txt'].includes(file.suggestedFilename()),
    'editor: the always-available download uses the real filename', file.suggestedFilename());

  const widths = () => page.evaluate(() => ({
    editor: document.querySelector('.ws-editor').getBoundingClientRect().width,
    preview: document.querySelector('.ws-preview').getBoundingClientRect().width
  }));
  const equal = await widths();
  await page.locator('[data-split-select]').selectOption('code');
  const moreCode = await widths();
  await page.locator('[data-split-select]').selectOption('preview');
  const morePreview = await widths();
  assert(moreCode.editor > equal.editor + 20 && moreCode.preview < equal.preview - 20 &&
    morePreview.preview > equal.preview + 20,
  'workspace: the split control changes real panel widths', JSON.stringify({ equal, moreCode, morePreview }));

  await page.locator('[data-split-select]').selectOption('code');
  await page.reload();
  await openStage(page, 'code');
  assert(await page.locator('[data-split-select]').inputValue() === 'code' &&
    await page.locator('.workspace').getAttribute('data-split') === 'code',
  'workspace: a valid split preference survives reload');
  await page.evaluate(() => localStorage.setItem('kodingu.ui.split', 'impossible'));
  await page.reload();
  await openStage(page, 'code');
  assert(await page.locator('[data-split-select]').inputValue() === 'equal' &&
    await page.locator('.workspace').getAttribute('data-split') === null,
  'workspace: an invalid stored split falls back to Equal');

  await openMore(page);
  await page.locator('[data-editor-size-select]').selectOption('large');
  const large = await editor.evaluate((node) => getComputedStyle(node).fontSize);
  await page.reload();
  await openStage(page, 'code');
  const restoredSize = await page.locator('[data-editor-size-select]').inputValue();
  assert(large === '16px' && restoredSize === 'large',
    'editor: the text-size preference applies and survives reload', `${large} ${restoredSize}`);
  await openMore(page);
  await page.locator('[data-editor-size-select]').selectOption('normal');

  await page.evaluate(() => localStorage.setItem('kodingu.draft.js-01', 'console.log("saved draft");'));
  await openLesson(page, base, 'js-01');
  assert(await page.locator('[data-preview-empty]').isVisible() &&
    await page.locator('[data-preview-status]').getAttribute('data-state') === 'idle',
  'preview: restored JavaScript waits with an explicit not-run empty state');
  await page.locator('#run-code').click();
  await page.waitForFunction(() => document.querySelector('[data-preview-status]')?.dataset.state === 'current');
  assert(await page.locator('[data-preview-empty]').isHidden(),
    'preview: the empty guidance yields to real output');
}

async function checkResetRecovery(page, base, assert) {
  await openLesson(page, base, 'html-01');
  const editor = page.locator('#editor-code');
  const custom = '<h1>My own draft</h1>';
  await editor.fill(custom);
  await openMore(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#reset-code').click();
  await page.locator('[data-reset-recovery]').waitFor();
  assert(await editor.inputValue() !== custom && await page.locator('[data-reset-restore]').isVisible(),
    'reset: a confirmed reset offers a persistent restore action');
  await page.locator('[data-reset-restore]').click();
  const checks = await page.locator('.check-state').allTextContents();
  assert(await editor.inputValue() === custom && await page.locator('[data-reset-recovery]').isHidden() &&
    checks.every((text) => text === 'Not run') && await page.locator('#finish-lesson').isDisabled(),
  'reset: restore returns the exact source and never revives checks or completion');
  assert(await page.locator('[data-preview-status]').getAttribute('data-state') === 'stale',
    'reset: restored code asks for a fresh run instead of reusing preview output');

  const keep = '<h1>Keep this</h1>';
  await editor.fill(keep);
  await openMore(page);
  page.once('dialog', (dialog) => dialog.dismiss());
  await page.locator('#reset-code').click();
  assert(await editor.inputValue() === keep && await page.locator('[data-reset-recovery]').isHidden(),
    'reset: cancelling keeps the source and does not create a recovery');

  await openMore(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#reset-code').click();
  await page.locator('[data-reset-restore]').waitFor();
  await editor.press('End');
  await editor.type('x');
  assert(await page.locator('[data-reset-recovery]').isHidden(),
    'reset: the recovery expires on the next edit');

  await page.goto(base + '/project.html?project=project-recipe');
  await page.locator('#project-editor').waitFor();
  await page.locator('#project-editor').fill('<h1>Project change</h1>');
  await openMore(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#reset-project').click();
  assert(await page.locator('[data-reset-recovery]').count() === 0,
    'project: reset is explicitly irreversible because it also clears the self-check');

  await openLesson(page, base, 'js-01');
  await page.locator('#editor-code').fill(lessonById.get('js-01').challenge.solution + '\n// restored marker');
  await page.locator('#run-code').click();
  await page.waitForFunction(() => document.querySelector('[data-preview-status]')?.dataset.state === 'current');
  await openMore(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#reset-code').click();
  await page.locator('[data-reset-restore]').waitFor();
  await page.locator('[data-reset-restore]').click();
  const jsFrame = page.frameLocator('#editor-frame');
  await page.waitForTimeout(200);
  assert(await page.locator('[data-preview-status]').getAttribute('data-state') === 'stale' &&
    !(await jsFrame.locator('body').innerText()).includes('Field notes'),
  'reset: restoring JavaScript does not execute it or reuse the previous preview');
}

async function checkWorkspaceBreakpoints(page, base, assert) {
  await page.setViewportSize({ width: 901, height: 900 });
  await openLesson(page, base, 'html-01');
  await openStage(page, 'code');
  const wide = await page.evaluate(() => ({
    tabs: getComputedStyle(document.querySelector('.ws-tabs')).display,
    split: getComputedStyle(document.querySelector('.split-control')).display,
    editor: document.querySelector('.ws-editor').getBoundingClientRect().width,
    preview: document.querySelector('.ws-preview').getBoundingClientRect().width
  }));
  assert(wide.tabs === 'none' && wide.split !== 'none' && wide.editor > 0 && wide.preview > 0,
    'breakpoints: 901px keeps two panes and the split control', JSON.stringify(wide));

  await page.setViewportSize({ width: 900, height: 900 });
  const narrow = await page.evaluate(() => ({
    tabs: getComputedStyle(document.querySelector('.ws-tabs')).display,
    split: getComputedStyle(document.querySelector('.split-control')).display,
    editor: document.querySelector('.ws-editor').getBoundingClientRect().width,
    preview: document.querySelector('.ws-preview').getBoundingClientRect().width
  }));
  assert(narrow.tabs === 'flex' && narrow.split === 'none' && narrow.editor > 0 && narrow.preview === 0,
    'breakpoints: 900px switches to one panel with tabs', JSON.stringify(narrow));
  await page.locator('.ws-body').getByRole('tabpanel', { name: 'Code', exact: true }).locator('#editor-code').waitFor();
  assert(await page.locator('.ws-body').getByRole('tabpanel').count() === 1,
    'breakpoints: only the selected workspace tab panel is exposed after resizing');

  await page.locator('#editor-code').fill('');
  await page.locator('#run-code').click();
  await page.locator('[data-preview-status][data-state="empty"]').waitFor();
  assert(await page.locator('[data-preview-status]').innerText() === 'Up to date · empty page' &&
    await page.frameLocator('#editor-frame').locator('body').innerText() === '',
  'preview: a blank HTML draft renders successfully with guidance outside the iframe');

  await page.setViewportSize({ width: 1081, height: 900 });
  await openLesson(page, base, 'html-01');
  const outlineWide = await page.evaluate(() => ({
    toggle: getComputedStyle(document.querySelector('.outline-toggle')).display,
    sidebar: getComputedStyle(document.querySelector('.lesson-sidebar')).position
  }));
  await page.setViewportSize({ width: 1080, height: 900 });
  const outlineNarrow = await page.evaluate(() => ({
    toggle: getComputedStyle(document.querySelector('.outline-toggle')).display,
    sidebar: getComputedStyle(document.querySelector('.lesson-sidebar')).position
  }));
  assert(outlineWide.toggle !== 'none' && outlineWide.sidebar === 'sticky' &&
    outlineNarrow.toggle === 'none' && outlineNarrow.sidebar === 'static',
  'breakpoints: the sticky outline becomes a disclosure at 1080px',
  JSON.stringify({ outlineWide, outlineNarrow }));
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
  assert(await page.locator('#finish-project').isDisabled() && !await box.isChecked(),
    'project: editing clears review before awarding XP');
  await runSeries(await page.locator('.checklist input').all(), (input) => input.check());
  await page.locator('#finish-project').click();
  assert(await page.locator('#project-editor').inputValue() === source &&
    await page.locator('#finish-heading').evaluate((node) => node === document.activeElement) &&
    await page.locator('.save-recovery [data-download-draft]').isVisible(),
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

async function checkProtectedProgress(page, base, assert) {
  await page.goto(base + '/progress');
  await page.locator('#data-status').waitFor({ state: 'attached' });
  const result = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
    const key = 'kodingu.progress.v1';
    const saved = JSON.stringify({ version: 2, completed: {
      'html-01': { at: new Date().toISOString(), xp: 25 }
    } });
    localStorage.setItem(key, saved);
    const read = Storage.prototype.getItem;
    Storage.prototype.getItem = function (name) {
      if (name === key) throw new DOMException('Read blocked', 'SecurityError');
      return read.call(this, name);
    };
    try {
      app.recordQuiz('css-01', true);
    } finally {
      Storage.prototype.getItem = read;
    }
    app.recordQuiz('js-01', true);
    const protectedRead = localStorage.getItem(key) === saved &&
      app.getProgress().quizzes['css-01']?.correct === true &&
      app.getProgress().quizzes['js-01']?.correct === true &&
      !app.storageAvailable() && Boolean(app.getProgressReadError());
    localStorage.removeItem(key);
    app.recordQuiz('html-02', true);
    const recoveredEmpty = JSON.parse(localStorage.getItem(key)).quizzes['html-02']?.correct === true &&
      app.storageAvailable();
    const future = JSON.stringify({ version: 99, futureField: 'keep me' });
    localStorage.setItem(key, future);
    app.recordQuiz('html-03', true);
    const futurePreserved = localStorage.getItem(key) === future &&
      app.createProgressExport().recovery?.raw === future;
    return { protectedRead, recoveredEmpty, futurePreserved };
  });
  assert(result.protectedRead, 'storage: failed reads never overwrite unknown nonempty progress');
  assert(result.recoveredEmpty, 'storage: an empty slot can recover pending session progress');
  assert(result.futurePreserved, 'storage: future schema records remain intact and exportable');
}

async function checkRecoveryCollision(page, base, assert) {
  await page.goto(base + '/progress');
  const result = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
    const key = 'kodingu.progress.v1';
    const recoveryKey = 'kodingu.progress.corrupt.v1';
    const older = JSON.stringify({ savedAt: null, raw: '{older' });
    localStorage.setItem(recoveryKey, older);
    localStorage.setItem(key, '{newer');
    app.recordQuiz('html-01', true);
    return localStorage.getItem(recoveryKey) === older &&
      localStorage.getItem(key) === '{newer' &&
      app.createProgressExport().recovery?.raw === '{newer' &&
      !app.storageAvailable();
  });
  assert(result, 'storage: distinct corrupt records are not silently replaced');
}

async function checkProgressRevisionConflict(page, base, assert) {
  await page.goto(base + '/progress');
  await page.locator('#header-stats').waitFor({ state: 'attached' });
  const other = await page.context().newPage();
  try {
    await other.goto(base + '/progress');
    await other.locator('#header-stats').waitFor({ state: 'attached' });
    await other.evaluate(async () => {
      const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
      app.completeLesson({ id: 'html-01' });
    });
    await page.waitForFunction(() => document.querySelector('#header-stats [data-stat="xp"]')?.textContent.includes('25'));
    assert(true, 'progress: header totals refresh after another tab saves');
    await page.evaluate(async () => {
      const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'kodingu.progress.v1') throw new DOMException('Full', 'QuotaExceededError');
        return write.call(this, key, value);
      };
      try { app.recordQuiz('css-01', true); } finally { Storage.prototype.setItem = write; }
    });
    await other.evaluate(async () => {
      const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
      app.completeLesson({ id: 'html-02' });
    });
    const result = await page.evaluate(async () => {
      const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
      app.recordQuiz('js-01', true);
      const stored = JSON.parse(localStorage.getItem('kodingu.progress.v1'));
      const pending = app.createProgressExport().progress;
      return {
        stored: stored.xp === 50 && Boolean(stored.completed['html-02']) && !stored.quizzes['css-01'],
        pending: pending.quizzes['css-01']?.correct === true && pending.quizzes['js-01']?.correct === true,
        warning: app.getProgressReadError()?.includes('another tab') && !app.storageAvailable()
      };
    });
    assert(result.stored && result.pending && result.warning, 'progress: pending memory never overwrites a newer tab revision');
    await other.evaluate(async () => {
      const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
      app.resetProgress();
    });
    const deletion = await page.evaluate(async () => {
      const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
      app.recordQuiz('html-03', true);
      return localStorage.getItem('kodingu.progress.v1') === null &&
        app.createProgressExport().progress.quizzes['html-03']?.correct === true;
    });
    assert(deletion, 'progress: pending memory does not resurrect a record deleted by another tab');
  } finally {
    await other.close();
  }
}

async function checkRestoreCommitOrder(page, base, assert) {
  await page.goto(base + '/progress');
  const result = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
    const key = 'kodingu.progress.v1';
    const nameKey = 'kodingu.certificate.name';
    const recoveryKey = 'kodingu.progress.corrupt.v1';
    app.completeLesson({ id: 'html-01' });
    localStorage.setItem(nameKey, 'Original');
    const recovery = JSON.stringify({ savedAt: null, raw: '{old record' });
    localStorage.setItem(recoveryKey, recovery);
    const backup = { format: 'kodingu-progress', version: 2, progress: {}, profile: { certificateName: 'Restored' } };
    const before = app.readProgressRevision();
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new DOMException('Full', 'QuotaExceededError');
      return write.call(this, name, value);
    };
    let failed = false;
    try { await app.importProgressPayload(backup); } catch { failed = true; }
    finally { Storage.prototype.setItem = write; }
    const unchanged = failed && localStorage.getItem(key) === before.progress &&
      localStorage.getItem(nameKey) === 'Original' && localStorage.getItem(recoveryKey) === recovery &&
      app.getProgress().xp === 25;
    localStorage.setItem(nameKey, 'Other tab');
    let staleRejected = false;
    try { await app.importProgressPayload(backup, { expectedRevision: before }); } catch { staleRejected = true; }
    const stalePreserved = staleRejected && localStorage.getItem(key) === before.progress && localStorage.getItem(nameKey) === 'Other tab';
    Storage.prototype.setItem = function (name, value) {
      if (name === nameKey) throw new DOMException('Full', 'QuotaExceededError');
      return write.call(this, name, value);
    };
    let restored;
    try { restored = await app.importProgressPayload(backup); } finally { Storage.prototype.setItem = write; }
    const partial = restored.restoreWarning?.includes('certificate name') &&
      JSON.parse(localStorage.getItem(key)).xp === 0 && localStorage.getItem(nameKey) === 'Other tab' &&
      localStorage.getItem(recoveryKey) === recovery;
    return { unchanged, stalePreserved, partial };
  });
  assert(result.unchanged, 'restore: failed progress write leaves prior progress, profile and recovery intact');
  assert(result.stalePreserved, 'restore: changed revision rejects a stale confirmation');
  assert(result.partial, 'restore: failed certificate write reports partial success and preserves recovery');
}

async function checkInvalidProgressRecord(page, base, assert) {
  await page.goto(base + '/progress');
  const result = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
    localStorage.setItem('kodingu.progress.v1', '[]');
    app.recordQuiz('html-01', true);
    const backup = app.createProgressExport();
    return backup.recovery?.raw === '[]' && backup.progress.quizzes['html-01']?.correct === true;
  });
  assert(result, 'storage: non-object JSON is preserved as unreadable recovery');
}

async function checkStorageClosure(page, base, assert) {
  await page.goto(base + '/progress');
  const result = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
    const key = 'kodingu.progress.v1';
    const recoveryKey = 'kodingu.progress.corrupt.v1';
    const draftKey = 'kodingu.draft.html-01';
    const second = 'kodingu.challengeDraft.extra-html-01';
    const third = 'kodingu.projectDraft.project-recipe';
    localStorage.setItem(draftKey, '<script>throw Error("not executed")</script>');
    localStorage.setItem(second, '');
    localStorage.setItem(third, '<main>Project</main>');
    const backup = app.createDraftExport();
    const roundtrip = backup.drafts.length === 3 && backup.drafts.some(({ key, source }) => key === second && source === '');
    localStorage.setItem(draftKey, 'different');
    localStorage.removeItem(second);
    localStorage.removeItem(third);
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === third) throw new DOMException('Full', 'QuotaExceededError');
      return write.call(this, name, value);
    };
    let restored;
    try { restored = app.importDraftPayload(backup); } finally { Storage.prototype.setItem = write; }
    const partial = restored.restored === 1 && restored.conflicts === 1 && restored.failed === 1 &&
      localStorage.getItem(draftKey) === 'different' && localStorage.getItem(second) === '';
    let invalid = false;
    try { app.importDraftPayload({ ...backup, drafts: [...backup.drafts, { key, source: 'bad' }] }); }
    catch { invalid = true; }
    const validation = invalid && localStorage.getItem(key) === null && localStorage.getItem(third) === null;
    localStorage.setItem(key, JSON.stringify({ version: 0, xp: 100 }));
    const before = localStorage.getItem(key);
    const legacy = app.getProgress().xp === 100;
    app.recordQuiz('html-01', true);
    const canonical = legacy && app.getProgress().xp === 0 && app.createRecoveryExport().records[0]?.raw === before;
    localStorage.setItem(recoveryKey, '{old recovery');
    localStorage.setItem(key, '{new recovery');
    const recovery = new Set(app.createRecoveryExport().records.map(({ raw }) => raw));
    const both = recovery.has('{old recovery') && recovery.has('{new recovery');
    const revision = app.readDeletionRevision();
    localStorage.setItem(draftKey, 'newer');
    const stale = !app.resetProgress({ expectedRevision: revision }) && localStorage.getItem(draftKey) === 'newer';
    const remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function (name) {
      if (name === draftKey) throw new DOMException('Blocked', 'SecurityError');
      return remove.call(this, name);
    };
    let deletion;
    try { deletion = !app.resetProgress() && app.getDeletionWarning()?.includes('Some learning data') &&
      localStorage.getItem(second) === null && localStorage.getItem(key) === '{new recovery'; }
    finally { Storage.prototype.removeItem = remove; }
    return { roundtrip, partial, validation, canonical, both, stale, deletion };
  });
  for (const [name, pass] of Object.entries(result)) assert(pass, 'storage closure: ' + name);
}

async function checkCrossTabRestoreReview(page, base, assert) {
  await page.goto(base + '/project?project=project-recipe');
  const other = await page.context().newPage();
  try {
    await other.goto(base + '/progress');
    await page.locator('#project-editor').fill('<main>Review this source</main>');
    await runSeries(await page.locator('.checklist input').all(), (input) => input.check());
    assert(await page.locator('#finish-project').isEnabled(), 'review boundary: original local review is ready');
    await other.evaluate(async () => {
      const app = await import(new URL('/assets/js/core/app.js', location.origin).href);
      await app.importProgressPayload({ format: 'kodingu-progress', version: 2, progress: {} });
    });
    await page.waitForFunction(() => document.querySelector('#finish-project')?.disabled &&
      !document.querySelector('.checklist input:checked'));
    assert(true, 'review boundary: restore in another tab invalidates the unfinished review');
  } finally { await other.close(); }
}

async function checkBackupDownloads(page, base, assert) {
  await page.goto(base + '/progress');
  await page.evaluate(() => {
    localStorage.setItem('kodingu.draft.html-01', '');
    localStorage.setItem('kodingu.progress.v1', '{' + 'x'.repeat(1024 * 1024));
    localStorage.setItem('kodingu.progress.corrupt.v1', '{older');
  });
  await page.reload();
  const progressDownload = page.waitForEvent('download');
  await page.locator('#export-progress').click();
  const progressText = await readFile(await (await progressDownload).path(), 'utf8');
  assert(Buffer.byteLength(progressText) <= 1024 * 1024 && !JSON.parse(progressText).recovery,
    'backup: oversized recovery does not make progress backup unrestorable');
  const recoveryDownload = page.waitForEvent('download');
  await page.locator('#export-recovery').click();
  const evidence = JSON.parse(await readFile(await (await recoveryDownload).path(), 'utf8'));
  assert(evidence.records.length === 2 && evidence.records.some(({ raw }) => raw === '{older'),
    'backup: separate evidence download keeps both raw recovery records');
  const draftDownload = page.waitForEvent('download');
  await page.locator('#export-drafts').click();
  const drafts = await readFile(await (await draftDownload).path(), 'utf8');
  await page.evaluate(() => localStorage.removeItem('kodingu.draft.html-01'));
  await page.locator('#draft-file').setInputFiles({ name: 'drafts.json', mimeType: 'application/json', buffer: Buffer.from(drafts) });
  await page.locator('#data-status').filter({ hasText: '1 restored' }).waitFor();
  assert(await page.evaluate(() => localStorage.getItem('kodingu.draft.html-01') === ''),
    'backup: saved empty draft survives UI download and restore');
}

export async function waitForWorkerState(page, predicate, arg, deadline = Date.now() + 30000) {
  if (await page.evaluate(predicate, arg)) return;
  if (Date.now() >= deadline) throw new Error('Timed out waiting for service worker state.');
  await new Promise((resolve) => setTimeout(resolve, 50));
  await waitForWorkerState(page, predicate, arg, deadline);
}

export async function checkWorkerLifecycle(browser, assert) {
  // A dedicated same-origin fixture with an observer outside the controlled
  // scope lets us inspect a waiting worker without keeping it waiting.
  const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const version = Number(source.match(/const CACHE = 'kodingu-v(\d+)'/)[1]);
  let servedVersion = version;
  let releaseLabel = 'first';
  let broken = false;
  const types = { '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const block = /const RELEASE_HASHES = \{[\s\S]*?\n\};/;
  const paths = Object.keys(JSON.parse(source.match(block)[0].slice('const RELEASE_HASHES = '.length, -1)));
  const typeOf = (path) => types[/\.[a-z0-9]+$/.exec(path)?.[0]] || 'text/html';
  const bodyOf = (path) => typeOf(path) === 'text/html'
    ? '<!doctype html><title>Lifecycle fixture</title><p>' + releaseLabel + '</p>'
    : 'fixture ' + releaseLabel;
  const fixtureHashes = () => Object.fromEntries(paths.map((path) => {
    const body = bodyOf(path);
    return [path, createHash('sha256').update(body).digest('hex')];
  }));
  const server = createServer((request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (path === '/sw.js') {
      response.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' });
      response.end(source.replace(/const CACHE = 'kodingu-v\d+'/,
        `const CACHE = 'kodingu-v${servedVersion}'`).replace(block, 'const RELEASE_HASHES = ' + JSON.stringify(fixtureHashes()) + ';'));
      return;
    }
    const ext = /\.[a-z0-9]+$/.exec(path)?.[0];
    const type = broken && path === '/offline' ? 'text/javascript' : types[ext] || 'text/html';
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'max-age=0' });
    response.end(bodyOf(path));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const context = await browser.newContext();
  try {
    const observer = await context.newPage();
    await observer.goto(base + '/observer');
    await observer.evaluate(() => navigator.serviceWorker.register('/sw.js', { scope: '/controlled/' }));
    await waitForWorkerState(observer, async () =>
      (await navigator.serviceWorker.getRegistration('/controlled/'))?.active?.state === 'activated');
    const first = await context.newPage();
    const second = await context.newPage();
    await Promise.all([first.goto(base + '/controlled/one'), second.goto(base + '/controlled/two')]);
    await first.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await second.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

    servedVersion = version + 1;
    broken = true;
    await observer.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration('/controlled/');
      await registration.update();
    });
    await waitForWorkerState(observer, async (next) => {
      const registration = await navigator.serviceWorker.getRegistration('/controlled/');
      return !registration?.installing && !registration?.waiting && !(await caches.keys()).includes(next);
    }, `kodingu-v${version + 1}`);
    assert(await observer.evaluate(async (name) => (await caches.keys()).includes(name), `kodingu-v${version}`),
      'worker lifecycle: a failed update keeps the previous active cache');

    servedVersion = version + 2;
    releaseLabel = 'second';
    broken = false;
    await observer.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration('/controlled/');
      await registration.update();
    });
    await waitForWorkerState(observer, async () =>
      (await navigator.serviceWorker.getRegistration('/controlled/'))?.waiting?.state === 'installed');
    const names = await observer.evaluate(() => caches.keys());
    assert(names.includes(`kodingu-v${version}`) && names.includes(`kodingu-v${version + 2}`),
      'worker lifecycle: a complete update waits while old tabs remain controlled');
    assert(await first.evaluate(async () => (await fetch('/assets/js/core/app.js')).text()) === 'fixture first',
      'worker lifecycle: a controlled old tab keeps its pinned release code during a waiting update');
    await first.close();
    assert(await observer.evaluate(async () =>
      (await navigator.serviceWorker.getRegistration('/controlled/'))?.waiting?.state === 'installed'),
      'worker lifecycle: closing one of two tabs does not force activation');
    await second.close();
    await waitForWorkerState(observer, async ({ old, next }) => {
      const registration = await navigator.serviceWorker.getRegistration('/controlled/');
      const keys = await caches.keys();
      return registration?.active?.state === 'activated' && !registration.waiting &&
        keys.includes(next) && !keys.includes(old);
    }, { old: `kodingu-v${version}`, next: `kodingu-v${version + 2}` });
    assert(true, 'worker lifecycle: after both tabs close the complete update activates and retires the old cache');

    const upgraded = await context.newPage();
    await upgraded.goto(base + '/controlled/three');
    await upgraded.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    assert(await upgraded.evaluate(async () => (await fetch('/assets/js/core/app.js')).text()) === 'fixture second',
      'worker lifecycle: activated update uses the new release bytes');
    // Roll back content using a fresh monotonically increasing cache version.
    servedVersion = version + 3;
    releaseLabel = 'first';
    await observer.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration('/controlled/');
      await registration.update();
    });
    await waitForWorkerState(observer, async () =>
      (await navigator.serviceWorker.getRegistration('/controlled/'))?.waiting?.state === 'installed');
    await upgraded.close();
    await waitForWorkerState(observer, async ({ old, next }) => {
      const registration = await navigator.serviceWorker.getRegistration('/controlled/');
      const keys = await caches.keys();
      return registration?.active?.state === 'activated' && !registration.waiting &&
        keys.includes(next) && !keys.includes(old);
    }, { old: `kodingu-v${version + 2}`, next: `kodingu-v${version + 3}` });
    const rolledBack = await context.newPage();
    await rolledBack.goto(base + '/controlled/four');
    await rolledBack.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    assert(await rolledBack.evaluate(async () => (await fetch('/assets/js/core/app.js')).text()) === 'fixture first',
      'worker lifecycle: rollback content activates under a fresh cache version');
  } finally {
    await context.close();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

export async function checkOfflineRepair(browser, base, assert) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(base + '/');
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await page.goto(base + '/offline.html');
    await page.locator('#offline-repair').waitFor();
    const key = 'kodingu.draft.html-01';
    await page.evaluate(async (key) => {
      localStorage.setItem(key, '<p>Keep this draft</p>');
      const names = await caches.keys();
      const active = await caches.open(names.find((name) => /^kodingu-v\d+$/.test(name)));
      await active.delete('/assets/js/core/diagram.js');
    }, key);
    const missing = await page.evaluate(async () => {
      const { probeCachedPaths } = await import(new URL('/assets/js/core/offline.js', location.origin).href);
      return probeCachedPaths(['/assets/js/core/diagram.js', '/assets/css/app.css']);
    });
    assert(missing.supported && missing.cached.includes('/assets/css/app.css') && !missing.cached.includes('/assets/js/core/diagram.js'),
      'offline readiness: missing modules are not reported as saved');
    await page.locator('#offline-repair').click();
    await page.locator('#offline-repair-status').filter({ hasText: 'Required offline resources are available' }).waitFor({ timeout: 60000 });
    assert(await page.evaluate(async (key) =>
      Boolean(await caches.match('/assets/js/core/diagram.js')) && localStorage.getItem(key) === '<p>Keep this draft</p>', key),
      'offline repair: missing shell resource is restored without clearing a saved draft');
    assert(await page.locator('#worker-update-status').getAttribute('role') === 'status' &&
      await page.locator('#worker-update-status').getAttribute('aria-live') === 'polite',
      'offline update: a polite status region is mounted without forcing navigation');
  } finally { await context.close(); }
}

export async function checkAccessibilityInteractions(page, base, assert) {
  await page.setViewportSize({ width: 390, height: 650 });
  await page.goto(base + '/catalog.html');
  const toggle = page.getByRole('button', { name: 'Menu', exact: true });
  await toggle.press('Enter');
  const nav = page.getByRole('navigation', { name: 'Main', exact: true });
  assert(await nav.getByRole('link', { name: 'Learn', exact: true }).evaluate((node) => node === document.activeElement),
    'AX navigation: opening the mobile disclosure focuses its first link');
  await page.getByRole('combobox', { name: 'Color theme' }).focus();
  assert(await toggle.getAttribute('aria-expanded') === 'false',
    'AX navigation: leaving the menu with keyboard focus closes the disclosure');
  await toggle.press('Enter');
  await page.keyboard.press('Escape');
  assert(await toggle.getAttribute('aria-expanded') === 'false' &&
    await toggle.evaluate((node) => node === document.activeElement),
    'AX navigation: Escape restores the menu trigger');

  await openLesson(page, base, 'html-01');
  const editor = page.locator('#editor-code');
  const codeTab = page.getByRole('tab', { name: 'Code', exact: true }).first();
  assert(await editor.getAttribute('aria-describedby') === 'editor-code-keyboard-help' &&
    (await page.locator('#editor-code-keyboard-help').textContent()).includes('Tab moves to the next control'),
    'AX editor: keyboard exit and run shortcuts are associated with the native textarea');
  await editor.fill('composition');
  const ime = await editor.evaluate((node) => {
    node.focus();
    node.setSelectionRange(node.value.length, node.value.length);
    node.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    const accepted = ['Enter', ']', 'z'].map((key, index) => node.dispatchEvent(new KeyboardEvent('keydown', {
      key, ctrlKey: index > 0, bubbles: true, cancelable: true, isComposing: false
    })));
    const runAccepted = node.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true, isComposing: false
    }));
    node.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    return { accepted, runAccepted, value: node.value };
  });
  assert(ime.accepted.every(Boolean) && ime.runAccepted && ime.value === 'composition',
    'AX editor: composition state prevents indentation, history and run shortcuts from intercepting IME keys');
  await editor.press('Tab');
  assert(!await editor.evaluate((node) => node === document.activeElement),
    'AX editor: Tab exits the textarea without a keyboard trap');
  await codeTab.focus();
  await codeTab.press('ArrowLeft');
  await page.getByRole('tabpanel', { name: 'Quiz', exact: true }).waitFor();
  assert(await page.getByRole('tab', { name: 'Quiz', exact: true }).evaluate((node) => node === document.activeElement),
    'AX stages: arrow activation preserves focus on the selected tab');
  await codeTab.click();
  assert(await codeTab.evaluate((node) => node === document.activeElement),
    'AX stages: direct activation preserves tab focus');
  await page.setViewportSize({ width: 1280, height: 900 });
  await editor.focus();
  await page.setViewportSize({ width: 390, height: 320 });
  await page.waitForFunction(() => document.querySelector('.workspace').dataset.wsPanel === 'code');
  assert(await editor.isVisible() && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'AX reflow: short viewport preserves the active editor without document overflow');
  const positions = await page.evaluate(() => ['#site-header', '.stage-bar', '.workspace-actions']
    .map((selector) => getComputedStyle(document.querySelector(selector)).position));
  assert(positions[0] === 'relative' && positions.slice(1).every((position) => position === 'static'),
    'AX reflow: short viewport does not stack sticky controls over the learning surface');
  await page.setViewportSize({ width: 640, height: 360 });
  assert(await editor.isVisible() && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'AX reflow: landscape viewport preserves editor access without document overflow');
}

export async function checkAccessibilityClosure(page, base, assert) {
  await page.setViewportSize({ width: 390, height: 650 });
  await page.goto(base + '/progress');
  const trigger = page.locator('#reset-progress');
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Delete learning data?' });
  await dialog.waitFor();
  assert(await dialog.getAttribute('aria-describedby') === 'confirm-body' &&
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).evaluate((node) => node === document.activeElement),
    'AX closure: modal exposes destructive scope and starts on Cancel');
  const snapshot = await dialog.ariaSnapshot();
  assert(snapshot.includes('Delete learning data?') && snapshot.includes('Cancel') && snapshot.includes('Back up first'),
    'AX closure: browser accessibility snapshot exposes modal name and actions');
  const downloaded = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Back up first' }).click();
  await downloaded;
  assert((await dialog.getByRole('status').textContent()).includes('Backup downloaded'),
    'AX closure: backup feedback is announced inside the active modal');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('#confirm-dialog').open &&
    document.activeElement?.id === 'reset-progress');
  assert(true, 'AX closure: Escape restores the destructive action trigger');
  await trigger.click();
  await dialog.waitFor();
  assert(await dialog.locator('#confirm-status').textContent() === '',
    'AX closure: reopening the dialog clears stale backup feedback');
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await page.locator('#data-status').filter({ hasText: 'Delete cancelled' }).waitFor();
  // Unsupported dialogs must not silently offer a scope-free confirmation.
  await page.evaluate(() => {
    localStorage.setItem('kodingu.draft.html-01', 'keep');
    document.querySelector('#confirm-dialog').showModal = undefined;
  });
  await trigger.click();
  await page.locator('#data-status').filter({ hasText: 'cannot open the confirmation' }).waitFor();
  assert(await page.evaluate(() => localStorage.getItem('kodingu.draft.html-01') === 'keep'),
    'AX closure: unavailable modal fails closed without deleting drafts');

  await openLesson(page, base, 'html-01');
  const editor = page.locator('#editor-code');
  await editor.fill('alpha');
  await editor.evaluate((node) => {
    node.focus();
    node.setSelectionRange(0, 5, 'backward');
    node.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    node.setRangeText('日本', 0, 5, 'end');
    node.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertCompositionText', isComposing: true }));
    node.blur();
  });
  // The blur fallback is a next-task recovery, not a native IME test.
  await page.waitForFunction(() => {
    const event = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true });
    const node = document.querySelector('#editor-code');
    return !node.dispatchEvent(event);
  });
  assert(await editor.inputValue() === 'alpha' &&
    await editor.evaluate((node) => node.selectionStart === 0 && node.selectionEnd === 5 && node.selectionDirection === 'backward'),
    'AX closure: missing compositionend recovers shortcut handling and backward selection on undo');
  await editor.press('ControlOrMeta+Shift+z');
  assert(await editor.inputValue() === '日本', 'AX closure: composition redo restores committed source');

  const more = page.locator('.editor-menu').first();
  await more.locator(':scope > summary').press('Enter');
  const shortcuts = more.locator('.shortcuts summary');
  await shortcuts.waitFor();
  await shortcuts.press('Enter');
  await more.locator('.shortcuts[open]').waitFor();
  await shortcuts.press('Escape');
  assert(await more.evaluate((node) => node.open && !node.querySelector('.shortcuts').open &&
    node.querySelector('.shortcuts summary') === document.activeElement),
    'AX closure: Escape closes the nested disclosure before the editor menu');
  await editor.focus();
  assert(!await more.evaluate((node) => node.open), 'AX closure: keyboard focus leaving More closes the disclosure');

  // Scoped WCAG text spacing fixture for the workspace and learning task.
  // Native code/preview scrolling and full-page manual review remain separate.
  await page.evaluate(() => {
    for (const node of document.querySelectorAll('.workspace, .workspace *, [data-stage-panel="code"] p')) {
      if (!(node instanceof HTMLElement) || node.closest('.editor-shell, pre, code')) continue;
      node.style.setProperty('line-height', '1.5', 'important');
      node.style.setProperty('letter-spacing', '0.12em', 'important');
      node.style.setProperty('word-spacing', '0.16em', 'important');
      if (node.matches('p')) node.style.setProperty('margin-block-end', '2em', 'important');
    }
  });
  assert(await editor.isVisible() && await page.locator('#run-code').isVisible() &&
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'AX closure: spaced text retains editor and run controls without document overflow');
  await page.locator('#run-code').click();
  await page.locator('[data-ws-panel="preview"].ws-pane').waitFor();
  assert(await page.getByRole('tab', { name: 'Preview', exact: true }).getAttribute('aria-selected') === 'true',
    'AX closure: run remains operable after text spacing override');

  await page.goto(base + '/project?project=project-recipe');
  const checks = page.locator('.checklist input');
  await checks.first().waitFor();
  await checks.first().check();
  const count = page.locator('#finish-checks');
  assert(await count.getAttribute('role') === 'status' && (await count.textContent()).startsWith('1 of '),
    'AX closure: manual project review count is exposed as a live status');
  await page.locator('#project-editor').fill('<p>Changed source</p>');
  assert((await count.textContent()).startsWith('0 of ') && await page.locator('#finish-project').isDisabled(),
    'AX closure: source change invalidates the review and announces the new count');
}

export async function checkPedagogicalReview(page, base, assert) {
  await page.setViewportSize({ width: 390, height: 650 });
  await runSeries(['html-08', 'css-06', 'js-12'], async (id) => {
    await page.goto(base + lessonPath(id) + '#learn');
    const review = page.locator('.lesson-review');
    const prompt = review.locator('[data-recall-prompt]');
    const answer = review.locator('[data-recall-answer]');
    await review.waitFor();
    assert(!await prompt.isVisible() && !await answer.isVisible(),
      'PV: ' + id + ' optional review does not reveal the prompt or answer until requested');
    const storageSnapshot = () => page.evaluate((lessonId) => ({
      progress: localStorage.getItem('kodingu.progress.v1'),
      draft: localStorage.getItem('kodingu.draft.' + lessonId)
    }), id);
    const before = await storageSnapshot();
    const trigger = review.locator(':scope > summary');
    await trigger.press('Enter');
    assert(await prompt.isVisible() && !await answer.isVisible() &&
      await prompt.textContent() === lessonReviews[id].prompt,
      'PV: ' + id + ' native keyboard disclosure reveals a separate recall prompt');
    const cue = review.locator('[data-recall-cue]');
    assert(await cue.count() === 1 && !await cue.isVisible(), 'PV closure: ' + id + ' cue starts hidden');
    await review.getByText('Get a small hint', { exact: true }).press('Enter');
    assert(await cue.isVisible() && await cue.textContent() === lessonReviews[id].cue && !await answer.isVisible(),
      'PV closure: ' + id + ' cue supports recall without revealing the full answer');
    const compare = review.locator('[data-recall-explanation] > summary');
    await compare.press('Enter');
    assert(await answer.isVisible() && await answer.textContent() === lessonReviews[id].answer &&
      await answer.locator('*').count() === 0,
      'PV: ' + id + ' reference explanation appears only on request and is rendered as text');
    assert(JSON.stringify(await storageSnapshot()) === JSON.stringify(before),
      'PV: ' + id + ' recall and reveal do not write progress or drafts');
    await compare.press('Enter');
    assert(!await answer.isVisible(), 'PV: ' + id + ' explanation can be hidden for another attempt');
    await openStage(page, 'complete');
    assert(await page.locator('#finish-lesson').isDisabled(),
      'PV: ' + id + ' recall cannot unlock lesson completion');
    await openStage(page, 'quiz');
    assert(await page.locator('input[name="quiz"]:checked').count() === 0 &&
      await page.locator('#quiz-check').isDisabled(),
      'PV: ' + id + ' scored quiz remains unanswered');
    await page.goto(base + lessonPath(id) + '#learn');
    await page.reload();
    await review.waitFor();
    assert(!await prompt.isVisible() && !await answer.isVisible(),
      'PV: ' + id + ' a fresh document starts with the optional review closed');
  });
}

export async function checkStaticRecall(browser, base, assert) {
  const context = await browser.newContext({ javaScriptEnabled: false, serviceWorkers: 'block', viewport: { width: 390, height: 650 } });
  try {
    const page = await context.newPage();
    await runSeries(['html-08', 'css-06', 'js-12'], async (id) => {
      await page.goto(base + '/lessons/' + id + '.html');
      const review = page.locator('.lesson-review');
      const prompt = review.locator('[data-recall-prompt]');
      const answer = review.locator('[data-recall-answer]');
      const cue = review.locator('[data-recall-cue]');
      assert(!await prompt.isVisible() && !await answer.isVisible() && !await cue.isVisible(),
        'PV closure: ' + id + ' static reading starts with recall closed without JavaScript');
      await review.locator(':scope > summary').press('Enter');
      assert(await prompt.isVisible() && await prompt.textContent() === lessonReviews[id].prompt &&
        !await answer.isVisible(), 'PV closure: ' + id + ' static prompt is keyboard accessible and matches interactive content');
      await review.getByText('Get a small hint', { exact: true }).press('Enter');
      assert(await cue.isVisible() && await cue.textContent() === lessonReviews[id].cue && !await answer.isVisible(),
        'PV closure: ' + id + ' static cue is separate from the answer');
      await review.locator('[data-recall-explanation] > summary').press('Enter');
      assert(await answer.isVisible() && await answer.textContent() === lessonReviews[id].answer &&
        await answer.locator('*').count() === 0, 'PV closure: ' + id + ' static explanation is escaped and available without JavaScript');
    });
  } finally { await context.close(); }
}

// Exercise representative authored examples in isolated about:blank documents.
// These are trusted repository examples, not arbitrary learner source.
export async function checkPedagogicalExamples(browser, assert) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    const example = (id) => lessonById.get(id).theory.find((block) => block.type === 'code').code;
    await page.setContent(example('html-17'));
    assert(await page.locator('#summary').count() === 1 &&
      await page.locator('.note').count() === 2 &&
      await page.locator('a').getAttribute('href') === '#summary',
    'PV closure: authored HTML example has one fragment target and two shared-class notes');
    // Check the invalid duplicate case separately from the valid example.
    await page.evaluate(() => {
      const first = document.querySelector('#summary');
      const second = first.cloneNode(true);
      second.textContent = 'Duplicate';
      first.after(second);
      location.hash = 'summary';
    });
    await page.waitForFunction(() => document.querySelector(':target')?.textContent === 'Summary');
    assert(await page.locator(':target').textContent() === 'Summary',
      'PV closure: the duplicate-ID fragment resolves to the first matching element');

    await page.goto('about:blank');
    await page.setContent(lessonById.get('css-06').preview);
    const [contentBox, borderBox] = example('css-06').split('/* border-box:');
    await page.addStyleTag({ content: contentBox });
    const width = () => page.locator('.card').evaluate((node) => node.getBoundingClientRect().width);
    assert(await width() === 244, 'PV closure: authored content-box example measures 244px');
    await page.addStyleTag({ content: '/* border-box:' + borderBox });
    assert(await width() === 200, 'PV closure: authored border-box override measures 200px');

    await page.goto('about:blank');
    await page.setContent(lessonById.get('js-01').preview);
    await page.addScriptTag({ content: example('js-01') });
    assert(await page.locator('#title').textContent() === 'Reading list' &&
      await page.locator('#summary').textContent() === '4 saved',
    'PV closure: authored variables example writes the expected values into its supplied HTML');
    assert(await page.evaluate(() => {
      const missing = document.querySelector('#missing');
      try { missing.textContent = 'Missing'; } catch (error) { return error instanceof TypeError; }
      return false;
    }), 'PV closure: assigning textContent to a missing match throws a TypeError');
  } finally { await context.close(); }
}

export async function verifyRegressions(browser, base, assert) {
  const groups = [
    checkEditor, checkCheckerFailure, checkStorage, checkProtectedProgress, checkRecoveryCollision,
    checkProgressRevisionConflict, checkRestoreCommitOrder, checkInvalidProgressRecord, checkPartialImport, checkMedia,
    checkStorageClosure, checkCrossTabRestoreReview, checkBackupDownloads,
    checkProjectReviewIsolation, checkProjectsAndResume, checkResponsiveWorkspace, checkDraftRecovery, checkWorkspaceAccessibility,
    checkEditorHistory, checkEditorErgonomics, checkResetRecovery, checkWorkspaceBreakpoints, checkAccessibilityInteractions, checkAccessibilityClosure, checkPedagogicalReview
  ];
  await runSeries(groups, async (group) => {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    await context.addInitScript({ path: proseLinesScript });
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
  await checkCurriculumUpgrade(browser, base, assert);
  await checkWorkerLifecycle(browser, assert);
  await checkOfflineRepair(browser, base, assert);
  await checkStaticRecall(browser, base, assert);
  await checkPedagogicalExamples(browser, assert);
}

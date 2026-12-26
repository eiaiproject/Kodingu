import { readFile, readdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { collectHeaders, startServer } from './dev-server.mjs';
import { runSeries } from './series.mjs';
import { curriculumCases, verifyCurriculum } from './verify-curriculum.mjs';
import { verifyPedagogy } from './verify-pedagogy.mjs';
import cumulativeReviews from '../assets/js/data/cumulative-reviews.json' with { type: 'json' };
import { lessonReviews } from '../assets/js/data/quiz-feedback.js';
import { verifyEngine } from './verify-engine.mjs';
import { verifyAssessment } from './verify-assessment.mjs';
import { criticalFixtures } from './assessment/fixtures.mjs';
import { verifyProjects } from './verify-projects.mjs';
import { verifyRegressions, waitForWorkerState } from './verify-regressions.mjs';
import { courses, getAllLessons } from '../assets/js/data/data.js';
import { courses as indexCourses } from '../assets/js/data/course-index.js';
import { projects } from '../assets/js/data/data-projects.js';
import { extraChallenges } from '../assets/js/data/data-challenges.js';
import { buildCoursePages, buildLessonPages, ORIGIN } from './make-pages.mjs';
import { buildLessonData } from './make-lesson-data.mjs';

const filters = process.argv
  .slice(2)
  .filter((argument) => argument.startsWith('--only='))
  .flatMap((argument) => argument.slice('--only='.length).split(','))
  .filter(Boolean);
const only = new Set(filters);
const wants = (group) => only.size === 0 || only.has(group) || only.has('all');

let checks = 0;
let failures = 0;

function pass(message) {
  checks += 1;
  console.log(`  ok    ${message}`);
}

function fail(message, detail = '') {
  checks += 1;
  failures += 1;
  const suffix = detail ? ` :: ${detail}` : '';
  console.log(`  FAIL  ${message}${suffix}`);
}

function assert(condition, message, detail) {
  if (condition) pass(message);
  else fail(message, detail);
}

const lessons = courses.flatMap((course) =>
  getAllLessons(course).map((lesson) => ({ course, lesson }))
);
const lessonFilter = process.argv
  .filter((argument) => argument.startsWith('--lesson='))
  .flatMap((argument) => argument.slice('--lesson='.length).split(','))
  .filter(Boolean);
const selectedLessons = lessonFilter.length
  ? lessons.filter(({ lesson }) => lessonFilter.includes(lesson.id))
  : lessons;
const everything = [
  ...lessons.map((entry) => entry.lesson),
  ...projects,
  ...extraChallenges
];

const EXPECTED_TOTALS = {
  html: { lessons: 32, xp: 815 },
  css: { lessons: 19, xp: 490 },
  js: { lessons: 19, xp: 490 }
};

const DIAGRAM_NAMES = new Set(['tree', 'box-model', 'flex-axes', 'event-flow']);

const NEGATIVE_CASES = {
  'js-01': {
    from: 'count = count + 1;',
    to: 'count = count;',
    label: 'The summary says "4 notes".'
  },
  'js-10': {
    from: 'item.textContent = topic;',
    to: 'item.innerHTML = topic;',
    label: 'The markup-like topic stays text instead of becoming an element.'
  },
  'js-17': {
    from: "checked.join(' + ')",
    to: "checked.join(', ')",
    label: 'The checked topics are collected, not overwritten.'
  },
  'css-18': {
    from: '  max-width: 100%;\n',
    to: '',
    label: 'The frame never exceeds its container.'
  }
};

function heroCountsText() {
  const counts = courses.map((course) => {
    const count = getAllLessons(course).length;
    return `${count} ${course.title} ${count === 1 ? 'lesson' : 'lessons'}`;
  });
  const list = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' });
  return `${list.format(counts)} are open now.`;
}

function courseMinutes(course) {
  return getAllLessons(course).reduce((total, lesson) => total + lesson.minutes, 0);
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}

function courseIndexShape(list) {
  return list.map((course) => ({
    id: course.id,
    title: course.title,
    subtitle: course.subtitle,
    description: course.description,
    status: course.status,
    level: course.level,
    language: course.language || null,
    modules: course.modules.map((module) => ({
      id: module.id,
      title: module.title,
      description: module.description,
      review: module.review || null,
      lessons: module.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        minutes: lesson.minutes,
        xp: lesson.xp,
        language: lesson.language || null
      }))
    }))
  }));
}

function checkCourseIndex() {
  assert(
    JSON.stringify(courseIndexShape(courses)) === JSON.stringify(courseIndexShape(indexCourses)),
    'course index matches the full lesson data'
  );
}

function checkCatalog() {
  console.log('\nData integrity');

  const seen = new Set();
  const duplicates = [];
  for (const item of everything) {
    if (seen.has(item.id)) duplicates.push(item.id);
    seen.add(item.id);
  }
  assert(!duplicates.length, 'IDs are unique across lessons, projects, and challenges', duplicates.join(', '));
  assert(lessons.length === 70, `70 lessons in the catalog (found ${lessons.length})`);
  assert(projects.length === 4, `4 guided projects (found ${projects.length})`);
  assert(extraChallenges.length === 6, `6 extra challenges (found ${extraChallenges.length})`);

  let lessonXp = 0;
  for (const course of courses) {
    const list = getAllLessons(course);
    const xp = list.reduce((sum, lesson) => sum + lesson.xp, 0);
    lessonXp += xp;
    const expected = EXPECTED_TOTALS[course.id];
    assert(
      expected && list.length === expected.lessons && xp === expected.xp,
      `${course.title}: ${list.length} lessons and ${xp} XP`,
      expected ? `expected ${expected.lessons} and ${expected.xp}` : 'no expected total'
    );
  }
  assert(lessonXp === 1795, `lesson XP totals 1795 (found ${lessonXp})`);

  const projectXp = projects.reduce((sum, project) => sum + project.xp, 0);
  const challengeXp = extraChallenges.reduce((sum, challenge) => sum + challenge.xp, 0);
  assert(projectXp === 430, `project XP totals 430 (found ${projectXp})`);
  assert(challengeXp === 185, `challenge XP totals 185 (found ${challengeXp})`);
}

function theoryProblems(theory) {
  const problems = [];
  for (const block of theory || []) {
    if (!['p', 'h3', 'note', 'list', 'code', 'diagram'].includes(block.type)) {
      problems.push(`unknown theory block ${block.type}`);
    }
    if (block.type === 'diagram' &&
      (!DIAGRAM_NAMES.has(block.name) || !block.caption?.trim() || !block.text?.trim())) {
      problems.push('incomplete concept diagram');
    }
  }
  return problems;
}

function quizProblems(quiz) {
  const problems = [];
  if (!quiz || !Array.isArray(quiz.options)) {
    problems.push('quiz');
  } else if (!(quiz.answer >= 0 && quiz.answer < quiz.options.length)) {
    problems.push('quiz answer out of range');
  }
  if (!quiz?.explanation) problems.push('quiz explanation');
  return problems;
}

function lessonShapeProblems(lesson, language) {
  const problems = [];
  if (!lesson.title) problems.push('title');
  if (!lesson.objective) problems.push('objective');
  if (!lesson.minutes) problems.push('minutes');
  if (!lesson.xp) problems.push('xp');
  if (!Array.isArray(lesson.theory) || !lesson.theory.length) problems.push('theory');
  problems.push(...theoryProblems(lesson.theory), ...quizProblems(lesson.quiz));
  if ((language === 'css' || language === 'js') && !lesson.preview) problems.push('preview');
  return problems;
}

function challengeShapeProblems(challenge) {
  const problems = [];
  if (!challenge.prompt) problems.push('challenge prompt');
  if (!Array.isArray(challenge.requirements) || !challenge.requirements.length) problems.push('requirements');
  if (!challenge.starter) problems.push('starter');
  if (!challenge.solution) problems.push('solution');
  if (!challenge.hint) problems.push('hint');
  if (!Array.isArray(challenge.tests) || !challenge.tests.length) problems.push('tests');
  for (const test of challenge.tests || []) {
    if (typeof test.run !== 'function') problems.push('a test has no run function');
    if (!test.label) problems.push('a test has no label');
  }
  return problems;
}

function checkCurriculumContract() {
  console.log('\nCurriculum contract');
  const expectedLessonIds = [
    ...Array.from({ length: 32 }, (_, index) => `html-${String(index + 1).padStart(2, '0')}`),
    ...Array.from({ length: 19 }, (_, index) => `css-${String(index + 1).padStart(2, '0')}`),
    ...Array.from({ length: 19 }, (_, index) => `js-${String(index + 1).padStart(2, '0')}`)
  ];
  assert(
    JSON.stringify(lessons.map(({ lesson }) => lesson.id)) === JSON.stringify(expectedLessonIds),
    'lesson IDs and order stay stable'
  );

  const moduleIds = courses.flatMap((course) => course.modules.map((module) => module.id));
  assert(
    moduleIds.length === 17 && new Set(moduleIds).size === 17,
    `17 modules with unique IDs (found ${moduleIds.length})`
  );

  const allModules = courses.flatMap((course) => course.modules);
  const reviews = allModules.filter((module) => module.review);
  const badReviews = reviews.filter(
    (module) => typeof module.review.prompt !== 'string' ||
      !module.review.prompt.trim() ||
      typeof module.review.answer !== 'string' ||
      !module.review.answer.trim()
  );
  assert(
    reviews.length === allModules.length && !badReviews.length,
    `all ${allModules.length} modules offer a review prompt and answer (found ${reviews.length})`,
    badReviews.map((module) => module.id).join(', ')
  );

  for (const course of courses) {
    const answers = getAllLessons(course).map((lesson) => lesson.quiz.answer);
    const counts = [0, 0, 0];
    for (const answer of answers) counts[answer] += 1;
    assert(
      counts.every((count) => count >= 5 && count <= 12),
      `${course.title}: quiz answer positions are balanced (${counts.join('/')})`
    );
    let run = 1;
    let longest = 1;
    for (let index = 1; index < answers.length; index += 1) {
      run = answers[index] === answers[index - 1] ? run + 1 : 1;
      longest = Math.max(longest, run);
    }
    assert(
      longest <= 4,
      `${course.title}: no quiz answer position repeats more than four times (found ${longest})`
    );
  }

  const overall = [0, 0, 0];
  for (const { lesson } of lessons) overall[lesson.quiz.answer] += 1;
  assert(
    overall.every((count) => count >= 20 && count <= 27),
    `overall quiz answer positions stay within 20 to 27 (${overall.join('/')})`
  );

  const diagrams = lessons.flatMap(({ lesson }) =>
    lesson.theory.filter((block) => block.type === 'diagram')
  );
  assert(
    diagrams.length === 4 && diagrams.every((block) => block.text.length > 40),
    `four concept diagrams carry a text alternative (found ${diagrams.length})`
  );

  const badOptions = lessons.filter(({ lesson }) =>
    lesson.quiz.options.length !== 3 ||
    new Set(lesson.quiz.options).size !== lesson.quiz.options.length ||
    lesson.quiz.options.some((option) => typeof option !== 'string' || !option.trim())
  );
  assert(
    !badOptions.length,
    'every quiz has three distinct, non-empty options',
    badOptions.map(({ lesson }) => lesson.id).join(', ')
  );
}

function checkLessonContent() {
  let tests = 0;
  for (const { course, lesson } of lessons) {
    const language = lesson.language || course.language || 'html';
    const challenge = lesson.challenge || {};
    const problems = [
      ...lessonShapeProblems(lesson, language),
      ...challengeShapeProblems(challenge)
    ];
    assert(!problems.length, `${lesson.id} is complete`, problems.join(', '));
    tests += (challenge.tests || []).length;
  }
  assert(tests === 389, `389 automated checks in lesson content (found ${tests})`);
  const challengeTests = extraChallenges.reduce((sum, challenge) => sum + challenge.tests.length, 0);
  assert(tests + challengeTests === 426, `426 checks across lessons and challenges (found ${tests + challengeTests})`);
}

function checkProjects() {
  for (const project of projects) {
    const problems = [];
    if (!project.starter) problems.push('starter');
    if (!project.steps?.length) problems.push('steps');
    if (!project.outcomes?.length) problems.push('outcomes');
    if (!project.requirements?.length) problems.push('requirements');
    if (!project.related?.length) problems.push('related');
    assert(!problems.length, `${project.id} is complete`, problems.join(', '));
  }
}

function challengeProblems(challenge) {
  return [
    !challenge.summary && 'summary',
    !challenge.starter && 'starter',
    !challenge.solution && 'solution',
    !challenge.hint && 'hint',
    challenge.language !== 'html' && !challenge.preview && 'preview',
    !challenge.tests?.length && 'tests',
    !['html', 'css', 'js'].includes(challenge.language) && 'language'
  ].filter(Boolean);
}

function checkChallenges() {
  for (const challenge of extraChallenges) {
    const problems = challengeProblems(challenge);
    assert(!problems.length, `${challenge.id} is complete`, problems.join(', '));
  }

  const tableChallenge = extraChallenges.find((challenge) => challenge.id === 'extra-html-02');
  const counts = courses.map((course) => getAllLessons(course).length);
  const countText = `${counts[0]}, ${counts[1]}, and ${counts[2]}`;
  assert(
    tableChallenge?.prompt.includes(`HTML with ${counts[0]}, CSS with ${counts[1]}, and JavaScript with ${counts[2]}`),
    'extra-html-02: prompt counts match the course data'
  );
  assert(
    tableChallenge?.requirements.includes(`The lesson counts are ${countText}.`),
    'extra-html-02: requirement counts match the course data'
  );
  assert(
    tableChallenge?.solution.includes(`<td>${counts[2]}</td>`),
    'extra-html-02: solution counts match the course data'
  );
  assert(
    tableChallenge?.tests.at(-1)?.label === `The lesson counts are ${countText}.`,
    'extra-html-02: check label matches the course data'
  );
}

async function checkLessonDataModules() {
  const modules = buildLessonData();
  const existing = new Set(await readdir(new URL('../assets/js/data/lessons/', import.meta.url)));
  const problems = (
    await Promise.all(
      [...modules].map(async ([name, source]) => {
        try {
          const current = await readFile(
            new URL(`../assets/js/data/lessons/${name}`, import.meta.url),
            'utf8'
          );
          return current === source ? null : `stale ${name}`;
        } catch {
          return `missing ${name}`;
        }
      })
    )
  ).filter(Boolean);

  for (const name of existing) {
    if (name.endsWith('.js') && !modules.has(name)) problems.push(`orphaned ${name}`);
  }

  assert(
    !problems.length,
    `all ${modules.size} generated lesson data modules match the data`,
    problems.slice(0, 5).join(' | ')
  );
}

async function checkData() {
  checkCourseIndex();
  checkCatalog();
  checkCurriculumContract();
  checkLessonContent();
  await verifyPedagogy(assert);
  checkProjects();
  checkChallenges();
  await checkLessonDataModules();
}

function waitForSummary() {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const poll = () => {
      const node = document.querySelector('#checks-summary');
      const text = node ? node.textContent.trim() : '';
      if (/passed/.test(text)) resolve(text);
      else if (Date.now() - started > 25000) reject(new Error(`timed out, summary was "${text}"`));
      else setTimeout(poll, 60);
    };
    poll();
  });
}

async function openPage(page, base, path) {
  await page.goto(`${base}${path}`, { waitUntil: 'domcontentloaded' });
}

async function setEditor(page, selector, value) {
  await page.$eval(
    selector,
    (editor, text) => {
      editor.value = text;
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    },
    value
  );
}

async function openStage(page, stage) {
  await page.waitForSelector('.stage-tabs', { timeout: 15000 });
  const tab = page.locator(`.stage-tab[data-stage="${stage}"]`);
  if (await tab.count() && await tab.getAttribute('aria-selected') !== 'true') {
    await tab.click();
  }
}

async function openEditorMenu(page) {
  const menu = page.locator('.editor-menu').first();
  if (await menu.count() && !(await menu.evaluate((el) => el.open))) {
    await menu.locator('summary').first().click();
  }
}

const criticalExercises = new Set(['html-21', 'css-12', 'css-18', 'js-01', 'js-02', 'js-05', 'js-06', 'js-10', 'js-15', 'js-16', 'js-17', 'js-18', 'js-19', 'extra-css-01']);

async function checkCriticalExercise(page, entry, editor, button) {
  if (!criticalExercises.has(entry.id)) return;
  await runSeries(criticalFixtures(entry).filter((fixture) => ['wrong', 'alternative', 'edge', 'criterion', 'variation'].includes(fixture.kind)), async (fixture) => {
    await setEditor(page, editor, fixture.source);
    await page.click(button);
    const summary = await page.evaluate(waitForSummary);
    const accepted = summary === `All ${(entry.challenge || entry).tests.length} passed`;
    assert(accepted === (fixture.expected === 'pass'), `assessment: ${fixture.id} via Check UI`, summary);
    await runSeries(fixture.expectedFailedChecks || [], async (label) => {
      const state = await page.locator('.check-item').filter({ hasText: label }).locator('.check-state').textContent();
      assert(state === 'Needs work', `assessment: ${fixture.id} flags ${label}`, state);
    });
  });
}

async function runLesson(page, base, course, lesson) {
  await openPage(page, base, `/lesson.html?course=${course.id}&lesson=${lesson.id}`);
  await page.locator('.lesson-review').waitFor({ state: 'attached' });
  const recall = await page.locator('.lesson-review').evaluate((node) => ({
    closed: !node.open && !node.querySelector('[data-recall-explanation]').open,
    prompt: node.querySelector('[data-recall-prompt]').textContent,
    answer: node.querySelector('[data-recall-answer]').textContent
  }));
  assert(recall.closed && recall.prompt === lessonReviews[lesson.id].prompt && recall.answer === lessonReviews[lesson.id].answer,
    `${lesson.id}: optional recall is present and its explanation is closed by default`);
  await openStage(page, 'code');
  await page.waitForSelector('#editor-code', { timeout: 15000 });
  const stageState = await page.evaluate(() => ({
    tabs: document.querySelectorAll('.stage-tab').length,
    codeSelected: document.querySelector('.stage-tab[data-stage="code"]')?.getAttribute('aria-selected'),
    codePanel: !document.querySelector('[data-stage-panel="code"]')?.hidden,
    hiddenPanels: [...document.querySelectorAll('.stage-panel')].filter((panel) => panel.hidden).length,
    hiddenDisplay: getComputedStyle(document.querySelector('[data-stage-panel="learn"]')).display
  }));
  assert(
    stageState.tabs === 4 &&
      stageState.codeSelected === 'true' &&
      stageState.codePanel &&
      stageState.hiddenPanels === 3 &&
      stageState.hiddenDisplay === 'none',
    `${lesson.id}: one Code stage action opens the full workspace and hidden stages stay hidden`,
    JSON.stringify(stageState)
  );

  await page.selectOption('[data-preview-width]', '375');
  const presetWidth = await page.$eval('#editor-frame', (frame) => Math.round(frame.getBoundingClientRect().width));
  assert(presetWidth === 375, `${lesson.id}: a viewport preset uses a real 375px iframe`, `${presetWidth}px`);
  await page.selectOption('[data-preview-width]', 'full');

  await runSeries(curriculumCases(lesson), async ([name, source, rejectedCheck]) => {
    await setEditor(page, '#editor-code', source);
    await page.click('#check-code');
    const summary = await page.evaluate(waitForSummary);
    const rejected = rejectedCheck && await page.locator('.check-item.is-fail').filter({ hasText: rejectedCheck }).count();
    const passed = summary === `All ${lesson.challenge.tests.length} passed`;
    assert(rejectedCheck ? !passed && rejected === 1 : passed, `${lesson.id}: Check UI / ${name}`, summary);
  });

  await checkCriticalExercise(page, lesson, '#editor-code', '#check-code');
  await setEditor(page, '#editor-code', lesson.challenge.solution);
  if (lesson.id === 'js-01') {
    await page.evaluate(() => {
      window.__pendingCheck = null;
      const summary = document.querySelector('#checks-summary');
      const button = document.querySelector('#check-code');
      const capture = () => {
        if (
          summary?.textContent.trim() === 'Checking...' &&
          button?.disabled &&
          button.getAttribute('aria-busy') === 'true'
        ) {
          window.__pendingCheck = {
            summary: summary.textContent.trim(),
            disabled: button.disabled,
            busy: button.getAttribute('aria-busy')
          };
          observer.disconnect();
        }
      };
      const observer = new MutationObserver(capture);
      if (summary) observer.observe(summary, { childList: true, characterData: true, subtree: true });
      if (button) observer.observe(button, { attributes: true, attributeFilter: ['disabled', 'aria-busy'] });
      capture();
    });
  }
  await page.click('#check-code');
  if (lesson.id === 'js-01') {
    await page.waitForFunction(() => window.__pendingCheck, { timeout: 2000 }).catch(() => {});
    const pending = await page.evaluate(() => window.__pendingCheck);
    assert(
      pending?.summary === 'Checking...' && pending?.disabled === true && pending?.busy === 'true',
      `${lesson.id}: Check shows a busy state while the runner works`,
      JSON.stringify(pending)
    );
  }
  const summary = await page.evaluate(waitForSummary);
  const failedLabels = await page.$$eval('.check-item.is-fail', (nodes) =>
    nodes.map((node) => node.textContent.replace(/\s+/g, ' ').trim())
  );
  const expected = `All ${lesson.challenge.tests.length} passed`;
  assert(summary === expected, `${lesson.id}: solution passes every check`, failedLabels.join(' | '));

  if (lesson.id === 'html-01') {
    await page.waitForFunction(
      () => document.querySelector('[data-preview-status]')?.dataset.state === 'current',
      { timeout: 5000 }
    );
    await setEditor(page, '#editor-code', '<!DOCTYPE html><html lang="en"><body><h1>Changed</h1></body></html>');
    const resetSummary = await page.$eval('#checks-summary', (node) => node.textContent.trim());
    const finishDisabled = await page.$eval('#finish-lesson', (button) => button.disabled);
    const previewState = await page.$eval('[data-preview-status]', (node) => node.dataset.state);
    assert(
      resetSummary === 'Code changed. Check again.' && finishDisabled && previewState === 'stale',
      `${lesson.id}: editing after a pass clears the checks, disables finish, and marks the preview stale`,
      `summary "${resetSummary}", disabled ${finishDisabled}, preview ${previewState}`
    );
    await setEditor(page, '#editor-code', lesson.challenge.solution);
    await page.click('#check-code');
    const restored = await page.evaluate(waitForSummary);
    assert(restored === expected, `${lesson.id}: the solution passes again after an edit`, restored);
  }

  await openStage(page, 'quiz');
  const distractors = lesson.quiz.options.map((_, index) => index).filter((index) => index !== lesson.quiz.answer);
  await runSeries(distractors, async (wrongAnswer) => {
    await page.check(`input[name="quiz"][value="${wrongAnswer}"]`);
    await page.click('#quiz-check');
    await page.waitForSelector('.feedback.is-fail', { timeout: 5000 });
    const wrongFeedback = await page.$eval('.feedback.is-fail', (node) => ({
      text: node.textContent.replace(/\s+/g, ' ').trim(),
      role: node.getAttribute('role')
    }));
    const explanation = lesson.quiz.explanation.replace(/\s+/g, ' ').trim();
    assert(
      wrongFeedback.text.includes('Try again') &&
        !wrongFeedback.text.includes(explanation) &&
        wrongFeedback.role === 'status' &&
        wrongFeedback.text.length > 'That choice is incorrect. Try again.'.length,
      `${lesson.id}: wrong option ${wrongAnswer} asks for a retry without revealing the explanation`,
      JSON.stringify(wrongFeedback)
    );
  });

  await page.check(`input[name="quiz"][value="${lesson.quiz.answer}"]`);
  await page.click('#quiz-check');
  await page.waitForSelector('.feedback.is-pass', { timeout: 5000 });
  pass(`${lesson.id}: quiz accepts the documented answer`);

  await openStage(page, 'complete');
  await page.click('#finish-lesson');
  await page.waitForSelector('#finish-panel.is-complete', { timeout: 5000 });
  pass(`${lesson.id}: finishes and records progress`);
  const finishFocus = await page.evaluate(() => document.activeElement?.id || '');
  assert(
    finishFocus === 'finish-heading',
    `${lesson.id}: focus moves to the completion heading`,
    `active element "${finishFocus}"`
  );

  const violations = await page.evaluate(() => window.__cspViolations || []);
  assert(!violations.length, `${lesson.id}: no CSP violations`, violations.join(' | '));

  const negative = NEGATIVE_CASES[lesson.id];
  if (negative) {
    const mutated = lesson.challenge.solution.replace(negative.from, negative.to);
    assert(
      mutated !== lesson.challenge.solution,
      `${lesson.id}: the negative case mutates the authored solution`,
      negative.from
    );
    await openStage(page, 'code');
    await setEditor(page, '#editor-code', mutated);
    await page.click('#check-code');
    await page.waitForSelector('.check-item.is-fail', { timeout: 15000 });
    const negativeSummary = await page.$eval('#checks-summary', (node) => node.textContent.trim());
    const negativeFailures = await page.$$eval('.check-item.is-fail', (nodes) =>
      nodes.map((node) => node.textContent.replace(/\s+/g, ' ').trim())
    );
    assert(
      /^\d+ of \d+ passed$/.test(negativeSummary) &&
        negativeFailures.some((text) => text.includes(negative.label)),
      `${lesson.id}: a wrong solution fails the expected check`,
      `summary "${negativeSummary}", failures ${negativeFailures.join(' | ')}`
    );
  }
}

async function runChallenge(page, base, challenge) {
  await openPage(page, base, `/challenge.html?challenge=${challenge.id}`);
  await page.waitForSelector('#challenge-editor', { timeout: 15000 });
  await checkCriticalExercise(page, challenge, '#challenge-editor', '#check-challenge');
  await setEditor(page, '#challenge-editor', challenge.solution);
  await page.click('#check-challenge');
  const summary = await page.evaluate(waitForSummary);
  const failedLabels = await page.$$eval('.check-item.is-fail', (nodes) =>
    nodes.map((node) => node.textContent.replace(/\s+/g, ' ').trim())
  );
  const expected = `All ${challenge.tests.length} passed`;
  assert(summary === expected, `${challenge.id}: solution passes every check`, failedLabels.join(' | '));

  await page.click('#finish-challenge');
  await page.waitForSelector('#finish-panel.is-complete', { timeout: 5000 });
  pass(`${challenge.id}: finishes and records progress`);
}

async function runProject(page, base, project) {
  await openPage(page, base, `/project.html?project=${project.id}`);
  await page.waitForSelector('#project-editor', { timeout: 15000 });
  await page.waitForFunction(
    () => (document.querySelector('#project-frame')?.srcdoc.length || 0) > 200,
    { timeout: 10000 }
  );
  const previewLength = await page.$eval('#project-frame', (frame) => frame.srcdoc.length);
  assert(previewLength > 200, `${project.id}: preview document is built`, `srcdoc length ${previewLength}`);
  const error = await page.$eval('#project-error', (node) => (node.hidden ? '' : node.textContent));
  assert(!error, `${project.id}: starter runs without a script error`, error);

  const boxes = await page.$$('.checklist input[data-check]');
  assert(boxes.length === project.requirements.length, `${project.id}: every requirement has a self-check`);
  await runSeries(boxes, (box) => box.check());
  await page.click('#finish-project');
  await page.waitForSelector('#finish-panel.is-complete', { timeout: 5000 });
  pass(`${project.id}: finishes with every self-check ticked`);
}

async function runUnitChecks(page, base) {
  await openPage(page, base, '/index.html');
  await checkUnitLessonTracking(page);
  await checkUnitProgressTransfer(page);
  await checkUnitImportSanitizing(page);
  await checkUnitProgressDataControls(page, base);
  await checkUnitLessonEditor(page, base);
  await checkUnitProgressRecovery(page, base);
  await checkUnitProgressReset(page);
  await checkUnitHeader(page);
  await checkUnitStorageFallback(page);
  await checkPageRedesignStates(page, base);
}

async function setSavedProgress(page, progress) {
  await page.evaluate((value) => {
    if (value === null) localStorage.removeItem('kodingu.progress.v1');
    else localStorage.setItem('kodingu.progress.v1', JSON.stringify(value));
    localStorage.removeItem('kodingu.ui.lastLesson');
  }, progress);
}

async function checkPageRedesignStates(page, base) {
  const original = await page.evaluate(() => ({
    progress: localStorage.getItem('kodingu.progress.v1'),
    last: localStorage.getItem('kodingu.ui.lastLesson')
  }));

  try {
    await setSavedProgress(page, null);
    await openPage(page, base, '/index.html');
    await page.waitForSelector('#home-courses .path-step', { timeout: 10000 });
    const freshHome = await page.evaluate(() => ({
      cta: document.querySelector('#hero-cta')?.getAttribute('href') || '',
      label: document.querySelector('#hero-cta-label')?.textContent.trim() || '',
      states: [...document.querySelectorAll('#home-courses .status')].map((node) => node.textContent.trim())
    }));
    assert(
      freshHome.cta.includes('lesson=html-01') && freshHome.label === 'Start the HTML course' &&
        freshHome.states.every((state) => state === 'Not started'),
      'fresh: home starts at HTML lesson 01 and every course says Not started',
      JSON.stringify(freshHome)
    );

    await openPage(page, base, '/catalog.html');
    await page.waitForSelector('.catalog-item', { timeout: 10000 });
    const freshCatalog = await page.evaluate(() => ({
      states: [...document.querySelectorAll('.catalog-side .status')].map((node) => node.textContent.trim()),
      actions: [...document.querySelectorAll('.catalog-actions a')].map((node) => ({
        text: node.textContent.trim(),
        href: node.getAttribute('href')
      }))
    }));
    assert(
      freshCatalog.states.every((state) => state === 'Not started') &&
        freshCatalog.actions[0].href.includes('lesson=html-01') &&
        freshCatalog.actions[0].text === 'Start lesson 01 of 32',
      'fresh catalog: all courses are open with a direct first lesson',
      JSON.stringify(freshCatalog)
    );

    await openPage(page, base, '/progress.html');
    await page.waitForSelector('.resume-card', { timeout: 10000 });
    const freshProgress = await page.evaluate(() => ({
      kicker: document.querySelector('.resume-card .section-label')?.textContent.trim() || '',
      title: document.querySelector('#resume-heading')?.textContent.trim() || '',
      empty: document.querySelector('#history-section h2')?.textContent.trim() || '',
      actions: [...document.querySelectorAll('.progress-course > .button')].map((node) => node.textContent.trim())
    }));
    assert(
      freshProgress.kicker === 'Start here' && freshProgress.title === 'A page is a tree' &&
        freshProgress.empty === 'Nothing finished yet.' &&
        freshProgress.actions.every((label) => label === 'Start lesson 01'),
      'fresh progress: resume card, empty state, and course actions are concrete',
      JSON.stringify(freshProgress)
    );

    const now = new Date().toISOString();
    const firstLesson = getAllLessons(courses[0])[0];
    await setSavedProgress(page, {
      version: 2,
      xp: firstLesson.xp,
      streak: 1,
      lastLessonDay: now.slice(0, 10),
      completed: { [firstLesson.id]: { at: now, xp: firstLesson.xp } },
      history: [{ type: 'lesson', id: firstLesson.id, title: firstLesson.title, xp: firstLesson.xp, at: now }],
      activity: [{ type: 'visit', lessonId: firstLesson.id, at: now }]
    });

    await openPage(page, base, '/catalog.html');
    await page.waitForSelector('.catalog-item', { timeout: 10000 });
    const partialCatalog = await page.evaluate(() => ({
      state: document.querySelector('.catalog-side .status')?.textContent.trim() || '',
      action: document.querySelector('.catalog-actions a')?.textContent.trim() || '',
      href: document.querySelector('.catalog-actions a')?.getAttribute('href') || '',
      next: document.querySelector('.catalog-next')?.textContent.trim() || ''
    }));
    assert(
      partialCatalog.state === 'In progress' && partialCatalog.action === 'Continue lesson 02' &&
        partialCatalog.href.includes('lesson=html-02') && partialCatalog.next === 'Next: Headings carry rank',
      'partial catalog: state, next title, and resume link agree',
      JSON.stringify(partialCatalog)
    );

    await openPage(page, base, '/course-html');
    await page.waitForSelector('.module-summary', { timeout: 10000 });
    const partialCourse = await page.evaluate(() => ({
      action: document.querySelector('.course-side .button-primary')?.textContent.trim() || '',
      next: document.querySelector('.course-side-next')?.textContent.trim() || '',
      nextRow: document.querySelector('.lesson-row.is-next .lesson-num')?.textContent.trim() || '',
      open: document.querySelectorAll('details.module[open]').length,
      firstModule: document.querySelector('details.module')?.id || '',
      headerCtaVisible: (() => {
        const cta = document.querySelector('[data-header-cta]');
        return Boolean(cta && getComputedStyle(cta).display !== 'none');
      })()
    }));
    assert(
      partialCourse.action === 'Continue lesson 02' && partialCourse.next === 'Next: Headings carry rank' &&
        partialCourse.nextRow === '02' && partialCourse.open === 1 && partialCourse.firstModule === 'html-m1',
      'partial course: active module opens and the next action names lesson 02',
      JSON.stringify(partialCourse)
    );
    assert(
      partialCourse.headerCtaVisible === false,
      'partial course: the course rail is the only primary resume action',
      JSON.stringify(partialCourse)
    );

    await openPage(page, base, '/progress.html');
    await page.waitForSelector('.resume-card', { timeout: 10000 });
    const partialProgress = await page.evaluate(() => ({
      title: document.querySelector('#resume-heading')?.textContent.trim() || '',
      action: document.querySelector('.progress-course > .button')?.textContent.trim() || '',
      certificate: document.querySelector('.certificate-card p')?.textContent.trim() || '',
      history: document.querySelectorAll('.history-card').length
    }));
    assert(
      partialProgress.title === 'Headings carry rank' && partialProgress.action === 'Continue lesson 02' &&
        partialProgress.certificate === '31 lessons remaining' && partialProgress.history === 1,
      'partial progress: resume, course action, certificate remainder, and history agree',
      JSON.stringify(partialProgress)
    );

    const htmlLessons = getAllLessons(courses[0]);
    const completed = Object.fromEntries(htmlLessons.map((lesson) => [lesson.id, { at: now, xp: lesson.xp }]));
    await setSavedProgress(page, {
      version: 2,
      xp: htmlLessons.reduce((total, lesson) => total + lesson.xp, 0),
      streak: 1,
      lastLessonDay: now.slice(0, 10),
      completed,
      history: [{ type: 'lesson', id: htmlLessons.at(-1).id, title: htmlLessons.at(-1).title, xp: htmlLessons.at(-1).xp, at: now }]
    });

    await openPage(page, base, '/catalog.html');
    await page.waitForSelector('.catalog-item', { timeout: 10000 });
    const completeCatalog = await page.evaluate(() => ({
      state: document.querySelector('.catalog-side .status')?.textContent.trim() || '',
      action: document.querySelector('.catalog-actions a')?.textContent.trim() || ''
    }));
    assert(
      completeCatalog.state === 'Complete' && completeCatalog.action === 'Review course',
      'complete catalog: finished course switches to review',
      JSON.stringify(completeCatalog)
    );

    await openPage(page, base, '/course-html');
    await page.waitForSelector('.module-summary', { timeout: 10000 });
    const completeCourse = await page.evaluate(() => ({
      action: document.querySelector('.course-side .button-primary')?.textContent.trim() || '',
      next: document.querySelector('.course-side-next')?.textContent.trim() || '',
      certificate: Boolean(document.querySelector('.course-side a[href*="certificate"]')),
      meta: document.querySelector('.module-meta')?.textContent.trim() || ''
    }));
    assert(
      completeCourse.action === 'Review lesson 01' &&
        completeCourse.next === 'Every lesson in this course is complete.' &&
        completeCourse.certificate && completeCourse.meta === '5 of 5 lessons complete',
      'complete course: review, certificate, and module completion are accurate',
      JSON.stringify(completeCourse)
    );

    await openPage(page, base, '/progress.html');
    await page.waitForSelector('.resume-card', { timeout: 10000 });
    const completeProgress = await page.evaluate(() => ({
      action: document.querySelector('.progress-course > .button')?.textContent.trim() || '',
      ready: document.querySelectorAll('.certificate-card.is-ready').length,
      certificate: document.querySelector('.certificate-card.is-ready p')?.textContent.trim() || ''
    }));
    assert(
      completeProgress.action === 'Review course' && completeProgress.ready === 1 &&
        completeProgress.certificate === '32 lessons complete',
      'complete progress: review action and unlocked certificate match',
      JSON.stringify(completeProgress)
    );
  } finally {
    await page.evaluate(({ progress, last }) => {
      if (progress === null) localStorage.removeItem('kodingu.progress.v1');
      else localStorage.setItem('kodingu.progress.v1', progress);
      if (last === null) localStorage.removeItem('kodingu.ui.lastLesson');
      else localStorage.setItem('kodingu.ui.lastLesson', last);
    }, original);
  }
}

async function checkUnitLessonTracking(page) {
  const streak = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    const keyFor = (offset) => {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };
    return {
      today: app.getStreakState({ streak: 5, lastLessonDay: keyFor(0) }),
      yesterday: app.getStreakState({ streak: 5, lastLessonDay: keyFor(1) }),
      stale: app.getStreakState({ streak: 5, lastLessonDay: keyFor(2) })
    };
  });
  assert(streak.today.streak === 5, 'streak: a lesson today counts normally');
  assert(streak.yesterday.streak === 5, 'streak: a lesson yesterday counts normally');
  assert(streak.stale.streak === 0, 'streak: a gap ends the streak');

  const projectChecks = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    const project = { id: 'unit-project', requirements: ['Alpha', 'Beta', 'Gamma'] };
    localStorage.setItem('kodingu.progress.v1', JSON.stringify({ projectChecks: { 'unit-project': [0, 2] } }));
    const migrated = app.getProjectChecks(project);
    const saved = app.toggleProjectRequirement(project, 'Beta', true);
    app.toggleProjectRequirement(project, 'Beta', false);
    // Once stored as text, a reordered requirement list keeps the same ticks.
    const afterEdit = app.getProjectChecks({
      id: 'unit-project',
      requirements: ['Gamma', 'Alpha', 'Beta']
    });
    localStorage.removeItem('kodingu.progress.v1');
    return { migrated, afterEdit, saved };
  });
  assert(
    projectChecks.migrated.join(',') === 'Alpha,Gamma',
    'project checks: legacy indexes migrate to requirement text',
    projectChecks.migrated.join(',')
  );
  assert(
    projectChecks.afterEdit.toSorted((a, b) => a.localeCompare(b)).join(',') === 'Alpha,Gamma',
    'project checks: reordering requirements keeps the same items ticked',
    projectChecks.afterEdit.join(',')
  );
  assert(
    projectChecks.saved.join(',') === 'Alpha,Beta,Gamma',
    'project checks: a new tick is stored by text',
    projectChecks.saved.join(',')
  );

  const metrics = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    const at = new Date().toISOString();
    const progress = {
      completed: { 'unit-a': { at, xp: '25' } },
      completedChallenges: { 'unit-b': { at, xp: 30 } },
      completedProjects: { 'unit-c': { at, xp: 80 } },
      history: []
    };
    return { today: app.getTodayCount(progress) };
  });
  assert(metrics.today === 1, `progress: today count reads completion dates (found ${metrics.today})`);

  const normalized = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    localStorage.setItem('kodingu.progress.v1', JSON.stringify({ xp: '100', streak: '2', completed: {} }));
    const progress = app.getProgress();
    localStorage.removeItem('kodingu.progress.v1');
    return {
      xp: progress.xp,
      streak: progress.streak,
      version: progress.version,
      hasTokens: Object.hasOwn(progress, 'tokens')
    };
  });
  assert(
    normalized.xp === 100 && normalized.streak === 2,
    'progress: stored numeric strings are normalized',
    JSON.stringify(normalized)
  );
  assert(
    normalized.version === 2 && !normalized.hasTokens,
    'progress: version 2 drops the token field',
    JSON.stringify(normalized)
  );
}

async function checkUnitProgressTransfer(page) {
  const transfer = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    localStorage.setItem('kodingu.progress.v1', JSON.stringify({ version: 0, xp: '40', completed: {} }));
    const upgraded = app.getProgress();
    const imported = await app.importProgressPayload({
      format: 'kodingu-progress',
      version: 1,
      progress: {
        xp: 75,
        tokens: 10,
        completed: { 'html-01': { at: new Date().toISOString(), xp: 25 } }
      },
      profile: { certificateName: 'Import Tester' }
    });
    let futureRejected = false;
    let formatRejected = false;
    let arrayRejected = false;
    try {
      await app.importProgressPayload({ format: 'kodingu-progress', version: 99, progress: {} });
    } catch (error) {
      futureRejected = true;
    }
    try {
      await app.importProgressPayload({ format: 'other', version: 1, progress: {} });
    } catch (error) {
      formatRejected = true;
    }
    try {
      await app.importProgressPayload({ format: 'kodingu-progress', version: 2, progress: [] });
    } catch (error) {
      arrayRejected = true;
    }
    const exported = app.createProgressExport();
    const result = {
      upgradedVersion: upgraded.version,
      upgradedXp: upgraded.xp,
      importedXp: imported.xp,
      savedName: localStorage.getItem('kodingu.certificate.name'),
      exportedVersion: exported.version,
      exportedXp: exported.progress.xp,
      exportedName: exported.profile.certificateName,
      futureRejected,
      formatRejected,
      arrayRejected
    };
    localStorage.removeItem('kodingu.progress.v1');
    localStorage.removeItem('kodingu.certificate.name');
    return result;
  });
  assert(
    transfer.upgradedVersion === 2 && transfer.upgradedXp === 40,
    'progress: unversioned legacy data migrates to version 2',
    JSON.stringify(transfer)
  );
  assert(
    transfer.importedXp === 25 && transfer.savedName === 'Import Tester',
    'progress: import restores work and recalculates XP',
    JSON.stringify(transfer)
  );
  assert(
    transfer.futureRejected && transfer.formatRejected,
    'progress: import rejects unknown formats and future versions',
    JSON.stringify(transfer)
  );
  assert(
    transfer.arrayRejected,
    'progress: import rejects an array as progress data',
    JSON.stringify(transfer)
  );
  assert(
    transfer.exportedVersion === 2 && transfer.exportedXp === 25 && transfer.exportedName === 'Import Tester',
    'progress: export includes the schema version, progress, and certificate name',
    JSON.stringify(transfer)
  );
}

async function checkUnitImportSanitizing(page) {
  const sanitized = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    const at = new Date().toISOString();
    const imported = await app.importProgressPayload({
      format: 'kodingu-progress',
      version: 2,
      progress: {
        xp: 9999,
        completed: { 'html-01': { at, xp: 500 }, 'not-a-lesson': { at, xp: 500 } },
        completedChallenges: { 'extra-html-01': { at, xp: 500 }, 'not-a-challenge': { at, xp: 500 } },
        completedProjects: { 'project-recipe': { at, xp: 500 }, 'not-a-project': { at, xp: 500 } },
        history: []
      }
    });
    localStorage.removeItem('kodingu.progress.v1');
    return {
      xp: imported.xp,
      lessons: Object.keys(imported.completed),
      challenges: Object.keys(imported.completedChallenges),
      projects: Object.keys(imported.completedProjects)
    };
  });
  const expectedSanitizedXp =
    25 +
    extraChallenges.find((item) => item.id === 'extra-html-01').xp +
    projects.find((item) => item.id === 'project-recipe').xp;
  assert(
    sanitized.xp === expectedSanitizedXp,
    `progress: import recalculates XP from known work (found ${sanitized.xp})`
  );
  assert(
    sanitized.lessons.join(',') === 'html-01' &&
      sanitized.challenges.join(',') === 'extra-html-01' &&
      sanitized.projects.join(',') === 'project-recipe',
    'progress: import drops unknown lesson, challenge, and project IDs',
    JSON.stringify(sanitized)
  );

  const sanitizedLists = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    const at = new Date().toISOString();
    const imported = await app.importProgressPayload({
      format: 'kodingu-progress',
      version: 2,
      progress: {
        streak: 9999,
        lastLessonDay: '2099-01-01',
        history: [
          null,
          { type: 'lesson', id: 'html-01', title: '<img src=x>', xp: '<img src=x>', at },
          { type: 'made-up', id: 'html-01', xp: 25, at },
          { type: 'lesson', id: 'not-a-lesson', xp: 25, at },
          { type: 'lesson', id: 'html-01', xp: 25, at: 'not-a-date' }
        ],
        activity: [
          null,
          { type: 'visit', lessonId: 'html-01', at },
          { type: 'visit', lessonId: 'not-a-lesson', at },
          { type: 'made-up', lessonId: 'html-01', at }
        ]
      }
    });
    localStorage.removeItem('kodingu.progress.v1');
    return {
      streak: imported.streak,
      lastLessonDay: imported.lastLessonDay,
      history: imported.history,
      activity: imported.activity
    };
  });
  assert(
    sanitizedLists.streak === 0 && sanitizedLists.lastLessonDay === null,
    'progress: import clears an impossible streak and a future date',
    JSON.stringify({ streak: sanitizedLists.streak, lastLessonDay: sanitizedLists.lastLessonDay })
  );
  assert(
    sanitizedLists.history.length === 1 &&
      sanitizedLists.history[0].id === 'html-01' &&
      sanitizedLists.history[0].xp === 25 &&
      sanitizedLists.history[0].title === 'A page is a tree',
    'progress: import drops malformed history and takes XP and title from the catalog',
    JSON.stringify(sanitizedLists.history)
  );
  assert(
    sanitizedLists.activity.length === 1 &&
      sanitizedLists.activity[0].lessonId === 'html-01',
    'progress: import drops malformed activity entries',
    JSON.stringify(sanitizedLists.activity)
  );
}

async function checkUnitProgressDataControls(page, base) {
  await page.evaluate(() => {
    localStorage.setItem(
      'kodingu.progress.v1',
      JSON.stringify({
        version: 2,
        history: [null],
        activity: [null],
        streak: 9999,
        lastLessonDay: '2099-01-01'
      })
    );
  });
  await openPage(page, base, '/progress.html');
  await page.waitForSelector('#reset-progress', { timeout: 10000 });
  const dataControls = await page.evaluate(() => ({
    exportButton: Boolean(document.querySelector('#export-progress')),
    importButton: Boolean(document.querySelector('#import-progress')),
    resetButton: Boolean(document.querySelector('#reset-progress')),
    historyCards: document.querySelectorAll('.history-card').length
  }));
  assert(
    dataControls.exportButton && dataControls.importButton && dataControls.resetButton,
    'progress: data controls stay attached when saved history is corrupt',
    JSON.stringify(dataControls)
  );
  assert(
    dataControls.historyCards === 0,
    'progress: corrupt history entries are not rendered',
    JSON.stringify(dataControls)
  );
  await page.evaluate(() => localStorage.removeItem('kodingu.progress.v1'));
}

async function checkUnitLessonEditor(page, base) {
  await openPage(page, base, '/lesson.html?course=js&lesson=js-01');
  await openStage(page, 'code');
  await page.waitForSelector('#run-code', { timeout: 15000 });
  await setEditor(page, '#editor-code', 'const saved = 1;');
  await page.click('#run-code');
  const flushedOnRun = await page.evaluate(() => localStorage.getItem('kodingu.draft.js-01'));
  assert(
    flushedOnRun === 'const saved = 1;',
    'draft: running the preview saves the editor immediately',
    String(flushedOnRun)
  );

  await setEditor(page, '#editor-code', 'while (true) {}');
  const loopStarted = Date.now();
  await page.click('#check-code');
  await page.waitForFunction(
    () => {
      const error = document.querySelector('#script-error');
      return Boolean(error && !error.hidden && error.textContent.includes('did not finish'));
    },
    { timeout: 9000 }
  );
  const loopElapsed = Date.now() - loopStarted;
  const responsive = await page.evaluate(() => 1 + 1);
  assert(
    loopElapsed < 9000 && responsive === 2,
    'runner: an infinite loop is stopped without freezing the page',
    `${loopElapsed}ms`
  );
  await page.evaluate(() => localStorage.removeItem('kodingu.draft.js-01'));

  await page.route('**/assets/js/data/lessons/html-02.js', (route) => route.abort());
  await openPage(page, base, '/lesson.html?course=html&lesson=html-02');
  await page.waitForSelector('#lesson-main h1', { timeout: 10000 });
  await page.waitForFunction(() => {
    const status = document.querySelector('#lesson-cache-status')?.textContent || '';
    return status && !status.startsWith('Checking');
  });
  const failedLoad = await page.evaluate(() => ({
    title: document.querySelector('#lesson-main h1')?.textContent.trim(),
    retry: Boolean(document.querySelector('#retry-lesson')),
    cacheStatus: document.querySelector('#lesson-cache-status')?.textContent.trim() || ''
  }));
  assert(
    failedLoad.title === 'Lesson could not load' && failedLoad.retry &&
      failedLoad.cacheStatus === 'Kodingu could not check what is saved. Reconnect and try again.',
    'lesson: a failed data load is distinct from a missing lesson and reports unknown cache status without a worker',
    JSON.stringify(failedLoad)
  );
  const retryRequest = page.waitForRequest(
    (request) => request.url().includes('/data/lessons/html-02.js'),
    { timeout: 10000 }
  );
  await page.click('#retry-lesson');
  await retryRequest;
  pass('lesson: Try again reloads the failed lesson');
  await page.unroute('**/assets/js/data/lessons/html-02.js');

  await openPage(page, base, '/lesson.html?course=html&lesson=html-01');
  await openStage(page, 'code');
  await page.waitForSelector('#editor-code', { timeout: 15000 });
  const starter = await page.$eval('#editor-code', (editor) => editor.value);
  await setEditor(page, '#editor-code', '<p>unsaved draft</p>');
  // Navigate before the 400ms debounce fires; pagehide must flush the draft.
  await openPage(page, base, '/index.html');
  const flushedDraft = await page.evaluate(() => localStorage.getItem('kodingu.draft.html-01'));
  assert(
    flushedDraft === '<p>unsaved draft</p>',
    'draft: navigating away flushes the editor before the debounce',
    String(flushedDraft)
  );

  await openPage(page, base, '/lesson.html?course=html&lesson=html-01');
  await openStage(page, 'code');
  await page.waitForSelector('#editor-code', { timeout: 15000 });
  await setEditor(page, '#editor-code', '<p>keep this</p>');
  let askedToReset = false;
  await openEditorMenu(page);
  page.once('dialog', async (dialog) => {
    askedToReset = true;
    await dialog.dismiss();
  });
  await page.click('#reset-code');
  const afterDismiss = await page.$eval('#editor-code', (editor) => editor.value);
  await openEditorMenu(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.click('#reset-code');
  const afterAccept = await page.$eval('#editor-code', (editor) => editor.value);
  assert(
    askedToReset && afterDismiss === '<p>keep this</p>' && afterAccept === starter,
    'draft: reset asks before discarding unsaved code',
    `asked ${askedToReset}, kept "${afterDismiss}", reset "${afterAccept.slice(0, 24)}"`
  );

  await page.evaluate(() => {
    window.__setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new DOMException('Storage is full', 'QuotaExceededError');
    };
  });
  await setEditor(page, '#editor-code', '<p>cannot save</p>');
  await page.waitForFunction(
    () => document.querySelector('[data-save-status]')?.dataset.state === 'error',
    { timeout: 3000 }
  );
  const saveFailure = await page.$eval('[data-save-status]', (node) => node.textContent.trim());
  assert(
    saveFailure.includes('Not saved'),
    'draft: a failed write is reported instead of claiming a save',
    saveFailure
  );
  await page.evaluate(() => {
    Storage.prototype.setItem = window.__setItem;
  });
  await page.evaluate(() => localStorage.removeItem('kodingu.draft.html-01'));
}

async function checkUnitProgressRecovery(page, base) {
  await page.evaluate(() => localStorage.setItem('kodingu.progress.v1', '{not json'));
  await openPage(page, base, '/progress.html');
  await page.waitForSelector('#data-status', { timeout: 10000 });
  const readError = await page.$eval('#data-status', (node) => ({
    text: node.textContent.trim(),
    isError: node.classList.contains('is-error')
  }));
  assert(
    readError.isError && readError.text.includes('could not be read'),
    'progress: an unreadable saved record is reported',
    JSON.stringify(readError)
  );

  const recovery = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    const exported = app.createProgressExport();
    return {
      error: app.getProgressReadError(),
      raw: exported.recovery?.raw,
      xp: exported.progress.xp
    };
  });
  assert(
    recovery.raw === '{not json' && recovery.xp === 0,
    'progress: export keeps the unreadable record under recovery.raw',
    JSON.stringify(recovery)
  );

  const preserved = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    localStorage.setItem('kodingu.progress.v1', '{not json');
    app.recordActivity('visit', 'html-01');
    return {
      backup: localStorage.getItem('kodingu.progress.corrupt.v1'),
      stored: localStorage.getItem('kodingu.progress.v1'),
      recovery: app.getProgressRecovery()
    };
  });
  assert(
    preserved.backup?.includes('{not json') &&
      preserved.stored &&
      !preserved.stored.includes('{not json') &&
      preserved.recovery?.raw === '{not json',
    'progress: a new save backs up unreadable data before replacing it',
    JSON.stringify({ backup: preserved.backup, stored: preserved.stored, recovery: preserved.recovery })
  );
}

async function checkUnitProgressReset(page) {
  await page.evaluate(() => {
    localStorage.setItem('kodingu.progress.v1', '{not json');
    localStorage.setItem('kodingu.certificate.name', 'Test Learner');
    localStorage.setItem('kodingu.draft.html-01', 'my old code');
    localStorage.setItem('kodingu.challengeDraft.extra-html-01', 'challenge draft');
    localStorage.setItem('kodingu.projectDraft.project-recipe', 'project draft');
    localStorage.setItem(
      'kodingu.progress.corrupt.v1',
      JSON.stringify({ savedAt: new Date().toISOString(), raw: '{not json' })
    );
  });
  await page.reload();
  await page.click('#reset-progress');
  await page.waitForSelector('#confirm-dialog[open]', { timeout: 5000 });
  const deleteDialog = await page.evaluate(() => ({
    title: document.querySelector('#confirm-title')?.textContent.trim() || '',
    body: document.querySelector('#confirm-body')?.textContent.replace(/\s+/g, ' ').trim() || '',
    focused: document.activeElement?.id || '',
    backup: !document.querySelector('#confirm-backup')?.hidden
  }));
  assert(
    deleteDialog.title === 'Delete learning data?' &&
      deleteDialog.body.includes('code drafts') &&
      deleteDialog.body.includes('cannot be undone') &&
      deleteDialog.focused === 'confirm-cancel' &&
      deleteDialog.backup,
    'progress: delete dialog explains drafts and offers a backup',
    JSON.stringify(deleteDialog)
  );
  await page.click('#confirm-cancel');
  await page.waitForFunction(
    () => !document.querySelector('#confirm-dialog')?.open && document.activeElement?.id === 'reset-progress',
    { timeout: 5000 }
  );
  const cancelled = await page.evaluate(() => ({
    stored: localStorage.getItem('kodingu.progress.v1'),
    draft: localStorage.getItem('kodingu.draft.html-01'),
    focused: document.activeElement?.id || '',
    status: document.querySelector('#data-status')?.textContent.trim() || ''
  }));
  assert(
    cancelled.stored === '{not json' && cancelled.draft === 'my old code' &&
      cancelled.focused === 'reset-progress' && cancelled.status.includes('could not be read'),
    'progress: cancelling delete keeps data, restores focus, and keeps the read error visible',
    JSON.stringify(cancelled)
  );
  await page.click('#reset-progress');
  await page.waitForSelector('#confirm-dialog[open]', { timeout: 5000 });
  await page.click('#confirm-action');
  const resetState = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    return {
      xp: app.getProgress().xp,
      progress: localStorage.getItem('kodingu.progress.v1'),
      name: localStorage.getItem('kodingu.certificate.name'),
      backup: localStorage.getItem('kodingu.progress.corrupt.v1'),
      draft: localStorage.getItem('kodingu.draft.html-01'),
      challengeDraft: localStorage.getItem('kodingu.challengeDraft.extra-html-01'),
      projectDraft: localStorage.getItem('kodingu.projectDraft.project-recipe'),
      status: document.querySelector('#data-status')?.textContent.trim()
    };
  });
  assert(
    resetState.xp === 0 &&
      resetState.progress === null &&
      resetState.name === null &&
      resetState.backup === null &&
      resetState.draft === null &&
      resetState.challengeDraft === null &&
      resetState.projectDraft === null &&
      resetState.status === '',
    'progress: reset clears drafts, the unreadable backup, and the error status',
    JSON.stringify(resetState)
  );
}

async function checkUnitHeader(page) {
  await page.evaluate(() => {
    localStorage.setItem(
      'kodingu.progress.v1',
      JSON.stringify({
        version: 2,
        xp: 25,
        streak: 0,
        completed: { 'html-01': { at: new Date().toISOString(), xp: 25 } }
      })
    );
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.header-cta[data-header-cta]', { timeout: 5000 });
  const header = await page.evaluate(() => ({
    text: document.querySelector('.header-cta[data-header-cta]')?.textContent.trim(),
    href: document.querySelector('.header-cta[data-header-cta]')?.getAttribute('href'),
    label: document.querySelector('.header-cta[data-header-cta]')?.getAttribute('aria-label'),
    stats: [...document.querySelectorAll('#header-stats [data-stat]')].map((node) => node.dataset.stat)
  }));
  assert(
    header.text === 'Continue' && header.href.includes('lesson=html-02'),
    `header: CTA continues at the next unfinished lesson (found "${header.text}" ${header.href})`
  );
  assert(
    header.label.includes('Headings carry rank'),
    'header: CTA names the next lesson',
    header.label
  );
  assert(
    header.stats.join(',') === 'xp,streak',
    'header: the stats strip shows XP and streak without tokens',
    header.stats.join(',')
  );
}

async function checkUnitStorageFallback(page) {
  const storageFallback = await page.evaluate(async () => {
    const app = await import(new URL('/assets/js/core/app.js', window.location.origin).href);
    const originalSetItem = Storage.prototype.setItem;
    let threw = false;
    Storage.prototype.setItem = () => {
      throw new DOMException('QuotaExceededError');
    };
    try {
      app.completeLesson({ id: 'html-02' });
    } catch (error) {
      threw = true;
    } finally {
      Storage.prototype.setItem = originalSetItem;
    }
    localStorage.removeItem('kodingu.progress.v1');
    const progress = app.getProgress();
    return { threw, xp: progress.xp, lessonXp: progress.completed['html-02']?.xp };
  });
  assert(
    !storageFallback.threw && storageFallback.xp === 50 && storageFallback.lessonXp === 25,
    `progress: a failed storage write keeps progress in memory (found ${JSON.stringify(storageFallback)})`
  );
  await page.evaluate(() => localStorage.removeItem('kodingu.progress.v1'));
}

async function checkCoursePage(page, base, course) {
  const response = await page.goto(`${base}/course.html?course=${course.id}`, {
    waitUntil: 'domcontentloaded'
  });
  await page.waitForSelector('.course-title', { timeout: 10000 });
  await page.waitForSelector('.module-summary', { timeout: 10000 });
  const heading = (await page.textContent('.course-title'))?.replace(/\s+/g, ' ').trim() || '';
  const rows = await page.$$eval('.lesson-row', (nodes) => nodes.length);
  const expectedRows = getAllLessons(course).length;
  const cumulative = await page.locator('[data-cumulative-prompt]').allTextContents();
  assert(cumulative.length === course.modules.length && cumulative.every((prompt, index) =>
    prompt === cumulativeReviews[course.modules[index].id].prompt),
    `PV closure: ${course.id} renders cumulative retrieval for every module`);
  const modules = await page.evaluate(() => ({
    total: document.querySelectorAll('details.module').length,
    open: document.querySelectorAll('details.module[open]').length,
    first: document.querySelector('.lesson-num')?.textContent.trim() || '',
    last: [...document.querySelectorAll('.lesson-num')].at(-1)?.textContent.trim() || '',
    next: document.querySelector('.course-side-next')?.textContent.trim() || '',
    busy: document.querySelector('#course-content')?.getAttribute('aria-busy'),
    reviews: document.querySelectorAll('.module-review').length,
    reviewPrompt: document.querySelector('.module-review-prompt')?.textContent.trim() || ''
  }));
  assert(
    response?.status() === 200 && heading === course.title && rows === expectedRows,
    `course ${course.id}: heading and ${expectedRows} lesson rows render`,
    `status ${response?.status()}, heading "${heading}", rows ${rows}`
  );
  assert(
    modules.total === course.modules.length && modules.open === 1 && modules.busy === null,
    `course ${course.id}: module disclosures load with one active module open`,
    JSON.stringify(modules)
  );
  assert(
    modules.first === '01' && modules.last === String(expectedRows).padStart(2, '0') && modules.next.length > 0,
    `course ${course.id}: lesson numbers are global and the next action is named`,
    JSON.stringify(modules)
  );
  assert(
    modules.reviews === course.modules.length && modules.reviewPrompt.length > 20,
    `course ${course.id}: every module offers a review prompt`,
    JSON.stringify(modules)
  );
}

async function checkCoursePages(page, base) {
  await courses.reduce(
    (previous, course) => previous.then(() => checkCoursePage(page, base, course)),
    Promise.resolve()
  );

  const response = await page.goto(`${base}/course.html?course=missing`, {
    waitUntil: 'domcontentloaded'
  });
  await page.waitForSelector('.course-title', { timeout: 10000 });
  const heading = (await page.textContent('.course-title'))?.replace(/\s+/g, ' ').trim() || '';
  const rows = await page.$$eval('.lesson-row', (nodes) => nodes.length);
  const message = (await page.textContent('.course-description'))?.replace(/\s+/g, ' ').trim() || '';
  assert(
    response?.status() === 200 &&
      heading === 'Course not found' &&
      rows === 0 &&
      message.includes('does not match a course'),
    'course missing: empty state renders without lesson rows',
    `status ${response?.status()}, heading "${heading}", rows ${rows}, message "${message}"`
  );
}

async function checkSkipLink(page, base, path, name) {
  await page.goto(`${base}${path}`, { waitUntil: 'load' });
  await page.keyboard.press('Tab');
  const focusedSkipLink = await page.evaluate(() =>
    document.activeElement?.classList.contains('skip-link')
  );
  await page.keyboard.press('Enter');
  await page
    .waitForFunction(() => document.activeElement?.id === 'main', { timeout: 2000 })
    .catch(() => {});
  const activeId = await page.evaluate(() => document.activeElement?.id || '');
  assert(
    focusedSkipLink && activeId === 'main',
    `${name}: skip link moves focus to main`,
    `skip link focused ${focusedSkipLink}, active element "${activeId}"`
  );
}

async function checkPages(page, base) {
  const pages = [
    '/index.html',
    '/catalog.html',
    '/practice.html',
    '/projects.html',
    '/progress.html',
    '/certificate.html?course=html',
    '/guides/your-own-website.html',
    '/404.html'
  ];
  await runSeries(pages, async (path) => {
    const response = await page.goto(`${base}${path}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1', { state: 'attached', timeout: 10000 });
    const heading = (await page.textContent('h1'))?.replace(/\s+/g, ' ').trim() || '';
    assert(
      response?.status() === 200 && heading.length > 0,
      `${path} renders with an h1`,
      `status ${response?.status()}, heading "${heading}"`
    );
  });

  await checkCoursePages(page, base);
  await checkSkipLink(page, base, '/index.html', 'home');
  await checkSkipLink(page, base, '/lessons/html-01.html', 'static lesson');

  await page.goto(`${base}/guides/your-own-website.html`, { waitUntil: 'load' });
  const guide = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent.trim() || '',
    codeBlocks: document.querySelectorAll('pre code').length,
    moduleScripts: document.querySelectorAll('script[type="module"]').length,
    code: [...document.querySelectorAll('pre code')].map((node) => node.textContent).join('\n'),
    progressLink: Boolean(document.querySelector('a[href="../progress.html"]'))
  }));
  assert(
    guide.h1 === 'From Kodingu to your own website' &&
      guide.codeBlocks >= 3 &&
      guide.moduleScripts === 0 &&
      guide.code.includes('styles.css') &&
      guide.code.includes("addEventListener('click'") &&
      guide.progressLink,
    'guide: three-file example and its file references render without JavaScript',
    JSON.stringify({ ...guide, code: undefined })
  );

  await page.goto(`${base}/progress.html`, { waitUntil: 'domcontentloaded' });
  const guideLink = await page.locator('a[href="guides/your-own-website.html"]').count();
  assert(guideLink === 1, 'progress: the standalone website guide is reachable', String(guideLink));

  await page.goto(`${base}/404.html`, { waitUntil: 'domcontentloaded' });
  const emptyLinks = await page.$$eval('a', (links) =>
    links.filter((link) => !link.textContent.trim() && !link.getAttribute('aria-label')).length
  );
  assert(emptyLinks === 0, 'no empty links on the 404 page', String(emptyLinks));

  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await page.click('#demo-run');
  await page.waitForTimeout(150);
  const demo = await page.$eval('#demo-frame', (frame) => frame.srcdoc);
  assert(demo.includes('Hello, Kodingu'), 'home demo builds a preview from the editor');

  const heroWidth = await page.$eval('h1', (node) => node.getBoundingClientRect().width);
  assert(heroWidth > 200, 'home headline has a real layout box', `${Math.round(heroWidth)}px`);

  const heroNote = (await page.textContent('#hero-counts'))?.replace(/\s+/g, ' ').trim();
  assert(heroNote === heroCountsText(), 'homepage lesson counts render from course data', heroNote);

  const homePath = await page.evaluate(() => ({
    steps: document.querySelectorAll('#home-courses .path-step').length,
    projects: document.querySelectorAll('#home-projects .home-project').length,
    outcomes: document.querySelectorAll('.outcome-list li').length,
    demoLines: (document.querySelector('#demo-code')?.value || '').split('\n').length
  }));
  assert(
    homePath.steps === 3 && homePath.outcomes === 3 && homePath.projects === 4 && homePath.demoLines <= 6,
    'homepage: short demo, three outcomes, three courses, four project examples',
    JSON.stringify(homePath)
  );

  await page.goto(`${base}/catalog.html`, { waitUntil: 'load' });
  await page.waitForSelector('.catalog-item', { timeout: 10000 });
  const catalog = await page.evaluate(() => ({
    items: document.querySelectorAll('.catalog-item').length,
    titles: [...document.querySelectorAll('.catalog-title')].map((node) => node.textContent.trim()),
    actions: document.querySelectorAll('.catalog-actions a').length,
    states: [...document.querySelectorAll('.catalog-side .status')].map((node) => node.textContent.trim()),
    metas: [...document.querySelectorAll('.catalog-meta')].map((node) => node.textContent.replace(/\s+/g, ' ').trim())
  }));
  assert(
    catalog.items === 3 && catalog.titles.join(',') === 'HTML,CSS,JavaScript' && catalog.actions === 3,
    'catalog: three courses in sequence with one resume action each',
    JSON.stringify(catalog)
  );
  assert(
    catalog.metas.every((meta, index) => meta.includes(formatDuration(courseMinutes(courses[index])))),
    'catalog: duration comes from canonical lesson minutes',
    JSON.stringify(catalog.metas)
  );
  assert(
    catalog.states.every((state) => ['Not started', 'In progress', 'Complete'].includes(state)),
    'catalog: learner state is one of the three real states',
    JSON.stringify(catalog.states)
  );

  await page.goto(`${base}/projects.html`, { waitUntil: 'load' });
  await page.waitForSelector('.project-row', { timeout: 10000 });
  const projectLibrary = await page.evaluate(() => ({
    projects: document.querySelectorAll('.project-row').length,
    previews: document.querySelectorAll('[data-project-preview="text"]').length,
    externalImages: [...document.querySelectorAll('img')].filter((img) => /^https?:/.test(img.src)).length,
    related: document.querySelectorAll('.project-related a').length,
    statuses: [...document.querySelectorAll('.project-side .status')].map((node) => node.textContent.trim())
  }));
  assert(
    projectLibrary.projects === 4 && projectLibrary.previews === 4 && projectLibrary.externalImages === 0 && projectLibrary.related >= 4,
    'projects: four real outcome placeholders, local only, with course links',
    JSON.stringify(projectLibrary)
  );
  assert(
    projectLibrary.statuses.every((state) => ['Not started', 'In progress', 'Complete'].includes(state)),
    'projects: status is derived from saved checklist work',
    JSON.stringify(projectLibrary.statuses)
  );

  await openPage(page, base, '/lesson.html?course=html&lesson=html-01');
  await page.waitForSelector('.stage-tabs', { timeout: 15000 });
  const canonical = await page.$eval('link[rel="canonical"]', (node) => node.href);
  assert(
    canonical === 'https://kodingu.pages.dev/lessons/html-01',
    'canonical: interactive lessons point at the reading page',
    canonical
  );
}

async function checkProgressTotals(page, base) {
  await openPage(page, base, '/progress.html');
  await page.waitForSelector('.stat-value', { timeout: 10000 });
  const progressPage = await page.evaluate(() => {
    const dataWidth = document.querySelector('.data-management').getBoundingClientRect().width;
    const detailWidths = [...document.querySelectorAll('.data-detail p')]
      .map((note) => note.getBoundingClientRect().width);
    return {
      resume: Boolean(document.querySelector('.resume-card')),
      resumeTitle: document.querySelector('#resume-heading')?.textContent.trim() || '',
      courseActions: document.querySelectorAll('.progress-course > .button').length,
      dataLabels: [...document.querySelectorAll('.data-actions .button')].map((node) => node.textContent.trim()),
      dataWidth,
      detailWidths
    };
  });
  assert(
    progressPage.resume && progressPage.resumeTitle && progressPage.courseActions === 3,
    'progress: resume card and one action per course render',
    JSON.stringify(progressPage)
  );
  assert(
    progressPage.dataLabels.join('|') === 'Back up progress|Restore backup|Download recovery records|Back up drafts|Restore drafts|Delete learning data',
    'progress: data controls use backup and delete language',
    progressPage.dataLabels.join('|')
  );
  assert(
    progressPage.detailWidths.length > 0 &&
      progressPage.detailWidths.every((width) => Math.abs(width - progressPage.dataWidth) < 1),
    'progress: backup and delete notes fill the data management section',
    JSON.stringify(progressPage.detailWidths)
  );
  const values = await page.$$eval('.stat-value', (nodes) =>
    nodes.map((node) => Number(node.textContent.trim()))
  );
  const [xp, streak, completedLessons, completedProjects] = values;
  assert(xp === 2410, `progress: 2410 XP after all lessons, challenges, and projects (found ${xp})`);
  assert(completedLessons === 70, `progress: 70 lessons complete (found ${completedLessons})`);
  assert(completedProjects === 4, `progress: 4 projects complete (found ${completedProjects})`);
  assert(streak === 1, `progress: one day streak (found ${streak})`);

  const ready = await page.$$eval('.certificate-card.is-ready', (nodes) => nodes.length);
  assert(ready === 3, `progress: three certificates unlocked (found ${ready})`);

  const history = await page.$$eval('.history-card', (nodes) => nodes.length);
  assert(history === 50, `progress: history keeps the latest 50 entries (found ${history})`);

  await openPage(page, base, '/certificate.html?course=html');
  await page.waitForSelector('#certificate', { timeout: 10000 });
  await page.fill('#certificate-name', 'Test Learner');
  const enabled = await page.$eval('#print-certificate', (button) => !button.disabled);
  assert(enabled, 'certificate: unlocks and prints once a name is added');
  const name = await page.textContent('#certificate-name-display');
  assert(name.trim() === 'Test Learner', 'certificate: shows the typed name');

  await openPage(page, base, '/progress.html');
  await page.waitForSelector('#import-file', { state: 'attached', timeout: 10000 });
  const payload = {
    format: 'kodingu-progress',
    version: 1,
    exportedAt: new Date().toISOString(),
    progress: {
      version: 1,
      xp: 75,
      tokens: 20,
      streak: 1,
      completed: { 'html-01': { at: new Date().toISOString(), xp: 25 } },
      completedChallenges: {},
      completedProjects: {},
      history: []
    },
    profile: { certificateName: 'Import Tester' }
  };
  await page.setInputFiles('#import-file', {
    name: 'kodingu-progress.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(payload))
  });
  await page.waitForSelector('#confirm-dialog[open]', { timeout: 5000 });
  const restoreDialog = await page.evaluate(() => ({
    title: document.querySelector('#confirm-title')?.textContent.trim() || '',
    body: document.querySelector('#confirm-body')?.textContent.replace(/\s+/g, ' ').trim() || '',
    focused: document.activeElement?.id || ''
  }));
  assert(
    restoreDialog.title === 'Restore this backup?' &&
      restoreDialog.body.includes('replaces') &&
      restoreDialog.body.includes('drafts') &&
      restoreDialog.focused === 'confirm-cancel',
    'progress: restore explains overwrite scope and starts on Cancel',
    JSON.stringify(restoreDialog)
  );
  await page.click('#confirm-action');
  await page.waitForFunction(
    () => document.querySelector('#data-status')?.textContent.includes('Restored'),
    { timeout: 5000 }
  );
  const importedXp = await page.$eval('.stat-value', (node) => Number(node.textContent.trim()));
  assert(importedXp === 25, `progress: import file replaces the local profile (found ${importedXp} XP)`);

  const downloadPromise = page.waitForEvent('download');
  await page.click('#export-progress');
  const download = await downloadPromise;
  const exported = JSON.parse(await readFile(await download.path(), 'utf8'));
  assert(
    exported.format === 'kodingu-progress' && exported.version === 2 && exported.progress.xp === 25,
    'progress: export downloads a versioned JSON file',
    JSON.stringify({ format: exported.format, version: exported.version, xp: exported.progress?.xp })
  );
}

async function checkHeaders(base) {
  const response = await fetch(`${base}/lesson.html`);
  const csp = response.headers.get('content-security-policy') || '';
  assert(response.status === 200, 'dev server serves lesson.html');
  assert(csp.includes("script-src 'self' blob:"), 'CSP allows same-origin and blob scripts', csp);
  assert(csp.includes("worker-src 'self' blob:"), 'CSP allows the sandboxed preflight worker', csp);
  assert(csp.includes("frame-src 'self' data: blob:"), 'CSP allows the sandboxed preflight frame', csp);
  assert(!csp.includes("'unsafe-eval'"), 'CSP no longer allows unsafe-eval', csp);
  assert(csp.includes("frame-ancestors 'none'"), "CSP blocks framing with frame-ancestors 'none'", csp);
  assert(csp.includes("object-src 'none'"), "CSP blocks plugins with object-src 'none'", csp);
  assert(response.headers.get('x-content-type-options') === 'nosniff', 'X-Content-Type-Options is applied');
  assert(response.headers.get('x-frame-options') === 'DENY', 'X-Frame-Options is applied');
  assert(
    response.headers.get('cross-origin-opener-policy') === 'same-origin',
    'Cross-Origin-Opener-Policy is applied'
  );

  const font = await fetch(`${base}/assets/fonts/public-sans.woff2`);
  const fontCache = font.headers.get('cache-control') || '';
  assert(
    fontCache === 'public, max-age=31536000, immutable',
    'fonts use a long immutable cache',
    fontCache
  );

  const asset = await fetch(`${base}/assets/js/core/app.js`);
  const assetCache = asset.headers.get('cache-control') || '';
  assert(
    assetCache === 'public, max-age=0, must-revalidate',
    'assets revalidate instead of mixing conflicting cache rules',
    assetCache
  );

  const merged = collectHeaders(
    [
      { pattern: '/*', headers: { 'Cache-Control': 'public, max-age=0' } },
      { pattern: '/assets/*', headers: { 'Cache-Control': 'public, max-age=60' } }
    ],
    '/assets/js/core/app.js'
  );
  assert(
    merged['Cache-Control'] === 'public, max-age=0, public, max-age=60',
    'repeated header rules combine with a comma like Cloudflare Pages',
    merged['Cache-Control']
  );

  const detached = collectHeaders(
    [
      { pattern: '/*', headers: { 'Cache-Control': 'public, max-age=0' } },
      {
        pattern: '/assets/fonts/*',
        remove: ['cache-control'],
        headers: { 'Cache-Control': 'public, max-age=31536000, immutable' }
      }
    ],
    '/assets/fonts/public-sans.woff2'
  );
  assert(
    detached['Cache-Control'] === 'public, max-age=31536000, immutable',
    'a header detach replaces the general cache rule',
    detached['Cache-Control']
  );

  const extensionless = await fetch(`${base}/lesson?course=html&lesson=html-01`);
  const body = await extensionless.text();
  assert(
    extensionless.status === 200 && body.includes('id="main"'),
    'extensionless URLs resolve like Cloudflare Pages'
  );

  const missing = await fetch(`${base}/not-a-real-page`);
  assert(missing.status === 404, 'unknown paths return 404');
}

async function checkSeo(base) {
  const files = [
    'index.html',
    'catalog.html',
    'course.html',
    'lesson.html',
    'practice.html',
    'challenge.html',
    'projects.html',
    'project.html',
    'progress.html',
    'certificate.html',
    '404.html'
  ];

  await runSeries(files, async (file) => {
    const html = await (await fetch(`${base}/${file}`)).text();
    const required = [
      'name="description"',
      'property="og:title"',
      'property="og:description"',
      'property="og:image"',
      'name="twitter:card"',
      'name="robots"'
    ];
    if (file !== '404.html') required.push('rel="canonical"');
    const missing = required.filter((needle) => !html.includes(needle));
    assert(!missing.length, `${file}: description, social, and canonical tags`, missing.join(', '));
    const googleFontLink = [...html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/gi)].some(([, href]) => {
      try {
        return new URL(href, base).hostname === 'fonts.googleapis.com';
      } catch {
        return false;
      }
    });
    assert(
      !googleFontLink && html.includes('assets/css/fonts.css'),
      `${file}: fonts are self-hosted`
    );
  });

  const home = await (await fetch(`${base}/index.html`)).text();
  assert(
    home.includes(heroCountsText()),
    'homepage lesson counts match the data without JavaScript',
    heroCountsText()
  );

  const notFound = await (await fetch(`${base}/404.html`)).text();
  assert(notFound.includes('noindex'), '404.html asks search engines not to index it');

  const lessonPages = buildLessonPages();
  const stalePages = (
    await Promise.all(
      [...lessonPages].map(async ([name, expected]) => {
        try {
          const actual = await readFile(new URL(`../lessons/${name}`, import.meta.url), 'utf8');
          return actual === expected ? null : `stale ${name}`;
        } catch {
          return `missing ${name}`;
        }
      })
    )
  ).filter(Boolean);
  assert(
    !stalePages.length,
    `all ${lessonPages.size} static lesson pages match the generator`,
    stalePages.slice(0, 5).join(' | ')
  );

  const staticRecallMissing = [...lessonPages].filter(([name, html]) =>
    !lessonReviews[name.replace('.html', '')] || !html.includes('data-recall-prompt') || !html.includes('data-recall-answer'));
  assert(!staticRecallMissing.length, 'PV closure: every generated static reading contains optional recall',
    staticRecallMissing.map(([name]) => name).join(', '));

  const coursePages = await buildCoursePages();
  await runSeries([...coursePages], async ([name, expected]) => {
    const file = new URL('../' + name, import.meta.url);
    assert(await readFile(file, 'utf8').catch(() => '') === expected, `${name}: matches the generated course page`);
  });

  const sampleLesson = await (await fetch(`${base}/lessons/html-01`)).text();
  assert(
    sampleLesson.includes(`<link rel="canonical" href="${ORIGIN}/lessons/html-01">`),
    'static lesson: canonical points at the reading page'
  );
  assert(
    sampleLesson.includes('<h1>A page is a tree</h1>') &&
      sampleLesson.includes('A tag is the text between angle brackets'),
    'static lesson: the heading and theory are present without JavaScript'
  );
  assert(
    sampleLesson.includes('class="concept-diagram diagram-tree"') &&
      sampleLesson.includes('The document tree for the example') &&
      sampleLesson.includes('html contains head and body'),
    'static lesson: a concept diagram renders with its text alternative'
  );
  assert(
    sampleLesson.includes('class="static-hint"') &&
      sampleLesson.includes('Start with the outer frame'),
    'static lesson: the challenge hint is available without JavaScript'
  );
  assert(
    !sampleLesson.includes('type="module"') && sampleLesson.includes('assets/css/static.css'),
    'static lesson: reading content needs no module script'
  );
  assert(
    sampleLesson.includes('lesson.html?course=html&amp;lesson=html-01'),
    'static lesson: links to the interactive workspace'
  );
  const lessonLd = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(sampleLesson);
  let lessonLdValid = true;
  try {
    JSON.parse(lessonLd[1]);
  } catch {
    lessonLdValid = false;
  }
  assert(lessonLdValid, 'static lesson: JSON-LD parses');

  const png = await readFile(new URL('../assets/og-image.png', import.meta.url));
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  assert(width === 1200 && height === 630, `share image is 1200x630 (found ${width}x${height})`);

  await runSeries(['index.html', 'catalog.html'], async (file) => {
    const html = await (await fetch(`${base}/${file}`)).text();
    const block = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
    let valid = true;
    try {
      JSON.parse(block[1]);
    } catch {
      // Invalid structured data is a failed check, not a page error.
      valid = false;
    }
    assert(valid, `${file}: JSON-LD parses`);
  });

  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert(locations.length === 78, `sitemap lists 78 URLs (found ${locations.length})`);
  assert(
    locations.includes(`${ORIGIN}/guides/your-own-website`),
    'sitemap includes the standalone website guide'
  );
  assert(
    !sitemap.includes('/progress') &&
      !sitemap.includes('/project?') &&
      !sitemap.includes('/challenge?'),
    'sitemap leaves noindex and query-only shells out'
  );

  const shells = ['lesson.html', 'challenge.html', 'project.html', 'progress.html', 'certificate.html'];
  const shellMarkup = await Promise.all(
    shells.map(async (file) => ({
      file,
      html: await (await fetch(`${base}/${file}`)).text()
    }))
  );
  for (const { file, html } of shellMarkup) {
    assert(html.includes('content="noindex'), `${file}: asks search engines not to index it`);
  }
  const staticLessons = locations.filter((location) => location.includes('/lessons/'));
  assert(
    staticLessons.length === lessonPages.size,
    `sitemap lists all ${lessonPages.size} static lessons (found ${staticLessons.length})`
  );
  assert(
    !sitemap.includes('/lesson?course='),
    'sitemap lists reading pages instead of lesson query URLs'
  );

  const robots = await (await fetch(`${base}/robots.txt`)).text();
  assert(robots.includes('sitemap.xml'), 'robots.txt points at the sitemap');

  const broken = [];
  await runSeries(locations, async (location) => {
    const response = await fetch(location.replace('https://kodingu.pages.dev', base));
    if (response.status !== 200) broken.push(`${location} ${response.status}`);
  });
  assert(!broken.length, 'every sitemap URL resolves', broken.slice(0, 4).join(' | '));
}

async function checkOffline(base) {
  const browser = await chromium.launch();
  const themeContext = await browser.newContext();
  await themeContext.addInitScript(() => {
    try {
      localStorage.setItem('kodingu.theme', 'dark');
    } catch (error) {
      // A blocked store leaves the offline page on its light default.
    }
  });
  const themePage = await themeContext.newPage();
  await themePage.goto(`${base}/offline.html`, { waitUntil: 'load' });
  const offlineTheme = await themePage.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    background: getComputedStyle(document.body).backgroundColor,
    colorScheme: getComputedStyle(document.documentElement).colorScheme
  }));
  assert(
    offlineTheme.theme === 'dark' &&
      offlineTheme.background === 'rgb(24, 25, 24)' &&
      offlineTheme.colorScheme === 'dark',
    'offline page follows the saved theme',
    JSON.stringify(offlineTheme)
  );
  await themeContext.close();

  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  const registered = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return false;
    const registration = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => setTimeout(() => resolve(null), 8000))
    ]);
    return Boolean(registration);
  });
  assert(registered, 'service worker registers');

  if (registered) {
    await page.waitForTimeout(300);
    await page.reload({ waitUntil: 'load' });
    const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    assert(controlled, 'service worker controls the page after reload');
    const cached = await page.evaluate(async () => {
      const names = await caches.keys();
      if (!names.length) return null;
      const cache = await caches.open(names[0]);
      return {
        count: (await cache.keys()).length,
        offline: Boolean(await cache.match(new URL('/offline.html', location.origin).href))
      };
    });
    assert(cached?.count >= 38, `offline shell is cached (${cached?.count} entries)`);
    assert(Boolean(cached?.offline), 'offline fallback page is cached');
  }

  const staticContext = await browser.newContext();
  const staticPage = await staticContext.newPage();
  await staticPage.goto(`${base}/lessons/html-01.html`, { waitUntil: 'load' });
  const staticRegistered = await staticPage.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return false;
    const registration = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => setTimeout(() => resolve(null), 8000))
    ]);
    return Boolean(registration);
  });
  assert(staticRegistered, 'service worker registers from a static reading page');

  if (staticRegistered) {
    const pageCached = await waitForWorkerState(staticPage, async () => {
      if (!navigator.serviceWorker.controller) return false;
      const pageCached = await caches.match(location.href);
      return Boolean(pageCached);
    }, undefined, Date.now() + 5000)
      .then(() => true)
      .catch(() => false);
    assert(pageCached, 'first visit from a static reading page is cached');

    await staticContext.setOffline(true);
    let status;
    let heading = '';
    try {
      const response = await staticPage.reload({ waitUntil: 'domcontentloaded' });
      status = response?.status() || 0;
      heading = (await staticPage.textContent('h1'))?.replace(/\s+/g, ' ').trim() || '';
    } catch {
      // A failed offline reload is reported by the status assertion below.
      status = 0;
    }
    assert(
      status === 200 && heading === 'A page is a tree',
      'static reading page reloads offline from its first visit',
      `status ${status}, heading "${heading}"`
    );
    if (status === 200 && heading === 'A page is a tree') {
      const recall = staticPage.locator('.lesson-review');
      await recall.locator(':scope > summary').press('Enter');
      await recall.locator('[data-recall-explanation] > summary').press('Enter');
      assert(await recall.locator('[data-recall-answer]').textContent() === lessonReviews['html-01'].answer,
        'PV closure: cached static reading retains its optional recall explanation offline');
    }
  }

  await staticContext.close();

  const lessonContext = await browser.newContext();
  const lessonPage = await lessonContext.newPage();
  await lessonPage.goto(`${base}/lesson.html?course=html&lesson=html-01`, { waitUntil: 'load' });
  await lessonPage.waitForSelector('#lesson-title', { timeout: 15000 });
  const lessonRegistered = await lessonPage.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return false;
    const registration = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => setTimeout(() => resolve(null), 8000))
    ]);
    return Boolean(registration);
  });
  assert(lessonRegistered, 'service worker registers from an interactive lesson');

  if (lessonRegistered) {
    const lessonCached = await waitForWorkerState(lessonPage, async () => {
      if (!navigator.serviceWorker.controller) return false;
      const pageCached = await caches.match(location.href);
      return Boolean(pageCached && await caches.match('/assets/js/data/lessons/html-01.js'));
    }, undefined, Date.now() + 5000)
      .then(() => true)
      .catch(() => false);
    assert(lessonCached, 'first interactive lesson visit caches its page and data module');

    await lessonContext.setOffline(true);
    let status;
    let heading = '';
    try {
      const response = await lessonPage.reload({ waitUntil: 'domcontentloaded' });
      status = response?.status() || 0;
      heading = (await lessonPage.textContent('#lesson-title'))?.replace(/\s+/g, ' ').trim() || '';
    } catch {
      // A failed offline reload is reported by the status assertion below.
      status = 0;
    }
    assert(
      status === 200 && heading === 'A page is a tree',
      'interactive lesson reloads offline after its first visit',
      `status ${status}, heading "${heading}"`
    );
  }

  await lessonContext.close();
  await browser.close();
}

async function runBrowserRegressions(browser, base) {
  if (wants('regressions')) {
    console.log('Learning, storage, navigation, and offline regressions');
    await verifyRegressions(browser, base, assert);
  }

  if (wants('curriculum')) await verifyCurriculum(browser, base, lessons, assert);
  if (wants('assessment')) {
    await verifyAssessment(browser, base, assert);
    await verifyEngine(browser, base, assert);
  }
}

async function main() {
  if (wants('data')) await checkData();

  const server = await startServer({ port: 0 });
  console.log(`\nServing ${server.url}`);

  if (wants('headers')) {
    console.log('\nDev server and headers');
    await checkHeaders(server.url);
  }

  if (wants('seo')) {
    console.log('\nSEO and sharing');
    await checkSeo(server.url);
  }

  const browser = await chromium.launch();
  const context = await browser.newContext({
    serviceWorkers: 'block',
    reducedMotion: 'reduce'
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('Not Found')) {
      pageErrors.push(message.text());
    }
  });
  await page.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      window.__cspViolations.push(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });

  await runBrowserRegressions(browser, server.url);

  if (wants('unit')) {
    console.log('\nStreak and project-check units');
    await runUnitChecks(page, server.url);
  }

  const ranAll =
    (only.size === 0 || only.has('all') || wants('lessons')) &&
    (only.size === 0 || only.has('all') || wants('challenges')) &&
    (only.size === 0 || only.has('all') || wants('projects'));

  if (wants('lessons')) {
    console.log(`\nLessons (${selectedLessons.length})`);
    await runSeries(selectedLessons, ({ course, lesson }) => runLesson(page, server.url, course, lesson));
  }

  if (wants('challenges')) {
    console.log(`\nExtra challenges (${extraChallenges.length})`);
    await runSeries(extraChallenges, (challenge) => runChallenge(page, server.url, challenge));
  }

  if (wants('projects')) {
    console.log(`\nGuided projects (${projects.length})`);
    await runSeries(projects, (project) => runProject(page, server.url, project));
    await verifyProjects(browser, server.url, assert);
  }

  if (wants('pages')) {
    console.log('\nPages');
    await checkPages(page, server.url);
  }

  if (ranAll && wants('totals')) {
    console.log('\nProgress totals');
    await checkProgressTotals(page, server.url);
  }

  console.log('\nRuntime errors');
  const interesting = pageErrors.filter((message) => !/favicon|net::ERR_FAILED/.test(message));
  assert(!interesting.length, 'no page or console errors across the run', interesting.slice(0, 5).join(' | '));

  await browser.close();

  if (wants('offline')) {
    console.log('\nOffline support');
    await checkOffline(server.url);
  }

  await server.close();

  console.log(`\n${checks - failures}/${checks} checks passed.`);
  if (failures) {
    console.log(`${failures} failed.`);
    process.exitCode = 1;
  }
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
  // A failure can leave the dev server listening, which keeps Node alive.
  setTimeout(() => process.exit(1), 250);
}

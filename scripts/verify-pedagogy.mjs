import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { courses } from '../assets/js/data/data.js';
import { extraChallenges } from '../assets/js/data/data-challenges.js';
import { projects } from '../assets/js/data/data-projects.js';
import cumulativeReviews from '../assets/js/data/cumulative-reviews.json' with { type: 'json' };
import { distractorHint, lessonReviews } from '../assets/js/data/quiz-feedback.js';

// Advisory preparation, never a completion gate. Each listed lesson must
// precede the module in the published learning path.
const preparation = {
  'html-m1': [],
  'html-m2': ['html-01', 'html-02'],
  'html-m3': ['html-01', 'html-10'],
  'html-m4': ['html-01', 'html-04', 'html-10'],
  'html-m5': ['html-16'],
  'html-m6': ['html-06', 'html-10', 'html-17'],
  'html-m7': ['html-11', 'html-12', 'html-13'],
  'html-m8': ['html-01', 'html-06', 'html-16'],
  'css-m1': ['html-01', 'html-17'],
  'css-m2': ['css-02', 'css-06'],
  'css-m3': ['css-03', 'css-06', 'css-11'],
  'css-m4': ['css-04', 'css-05', 'css-06', 'css-11'],
  'js-m1': ['html-01', 'html-17'],
  'js-m2': ['js-01', 'js-03', 'js-04'],
  'js-m3': ['js-04', 'js-05', 'js-06'],
  'js-m4': ['js-01', 'js-05', 'js-09', 'js-11'],
  'js-m5': ['js-04', 'js-09', 'js-11', 'html-11', 'html-13']
};

const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
const normalize = (value) => value.trim().toLowerCase().replace(/\s+/g, ' ');
const sameKeys = (left, right) => [...left].sort((a, b) => a.localeCompare(b)).join('|') === [...right].sort((a, b) => a.localeCompare(b)).join('|');

function requirementsFor(entry, mapping) {
  const exercise = entry.challenge || entry;
  return exercise.requirements.map((requirement) => ({
    requirement,
    checks: mapping[entry.id]?.[requirement] ?? null,
    mapped: Object.hasOwn(mapping[entry.id] || {}, requirement)
  }));
}

export async function buildPedagogicalInventory() {
  const mapping = JSON.parse(await readFile(new URL('./assessment/requirements.json', import.meta.url), 'utf8'));
  const modules = courses.flatMap((course) => course.modules.map((module) => ({
    id: module.id, course: course.id, title: module.title,
    preparation: preparation[module.id] || [],
    moduleReview: module.review,
    cumulativeReview: cumulativeReviews[module.id],
    lessonIds: module.lessons.map((lesson) => lesson.id)
  })));
  const lessons = courses.flatMap((course) => course.modules.flatMap((module) => module.lessons.map((lesson) => ({
    id: lesson.id, course: course.id, module: module.id, title: lesson.title,
    minutes: lesson.minutes, xp: lesson.xp, objective: lesson.objective, theory: lesson.theory,
    quiz: {
      ...lesson.quiz,
      distractorHints: lesson.quiz.options.map((_, index) => distractorHint(lesson.id, index, lesson.quiz.answer))
    },
    recall: lessonReviews[lesson.id],
    task: {
      prompt: lesson.challenge.prompt, starter: lesson.challenge.starter,
      hint: lesson.challenge.hint, solution: lesson.challenge.solution,
      requirements: requirementsFor(lesson, mapping),
      checkLabels: lesson.challenge.tests.map(({ label }) => label)
    },
    reviewStatus: 'NOT REVIEWED INDEPENDENTLY'
  }))));
  const challenges = extraChallenges.map((entry) => ({
    id: entry.id, objective: entry.objective, preparation: entry.preparation,
    prompt: entry.prompt, starter: entry.starter, hint: entry.hint, solution: entry.solution,
    transfer: entry.transfer, rationale: entry.solutionRationale,
    requirements: requirementsFor(entry, mapping), checkLabels: entry.tests.map(({ label }) => label),
    reviewStatus: 'NOT REVIEWED INDEPENDENTLY'
  }));
  const projectInventory = projects.map((entry) => ({
    id: entry.id, outcomes: entry.outcomes, preparation: entry.related,
    steps: entry.steps, hints: entry.hints, transfer: entry.transfer,
    requirements: entry.requirements, rubric: entry.rubric,
    reference: entry.referenceSolution, rationale: entry.solutionRationale,
    reviewStatus: 'NOT REVIEWED INDEPENDENTLY'
  }));
  const quizPositions = [0, 0, 0];
  for (const lesson of lessons) quizPositions[lesson.quiz.answer] += 1;
  const requirements = [...lessons.flatMap(({ task }) => task.requirements), ...challenges.flatMap((entry) => entry.requirements)];
  return {
    scope: 'Structural curriculum inventory; no learner or independent subject-matter evidence.',
    totals: {
      lessons: lessons.length, modules: modules.length, challenges: challenges.length, projects: projects.length,
      quizPositions, quizHints: lessons.reduce((sum, entry) => sum + entry.quiz.distractorHints.filter(nonempty).length, 0),
      workedExampleLessons: lessons.filter((entry) => entry.theory.some((block) => block.type === 'code')).length,
      recallPrompts: Object.keys(lessonReviews).length,
      recallCues: Object.values(lessonReviews).filter((review) => nonempty(review.cue)).length,
      cumulativeReviews: Object.keys(cumulativeReviews).length,
      checks: lessons.reduce((sum, entry) => sum + entry.task.checkLabels.length, 0) +
        challenges.reduce((sum, entry) => sum + entry.checkLabels.length, 0),
      requirementRows: requirements.length,
      mappedToChecks: requirements.filter((row) => Array.isArray(row.checks)).length,
      manualOrScopeNotes: requirements.filter((row) => row.mapped && row.checks === null).length
    },
    modules, lessons, challenges, projects: projectInventory
  };
}

export async function verifyPedagogy(assert) {
  const inventory = await buildPedagogicalInventory();
  const { lessons, modules, challenges, projects: projectInventory } = inventory;
  const lessonIds = lessons.map(({ id }) => id);
  const lessonOrder = new Map(lessonIds.map((id, index) => [id, index]));
  const courseOf = new Map(lessons.map(({ id, course }) => [id, course]));
  const issues = lessons.filter(({ quiz, recall }) => !nonempty(recall?.prompt) || !nonempty(recall?.answer) ||
    normalize(recall.prompt) === normalize(quiz.question) ||
    quiz.options.some((option) => normalize(recall.prompt) === normalize(option)) ||
    normalize(recall.prompt) === normalize(recall.answer));
  assert(sameKeys(Object.keys(lessonReviews), lessonIds) && !issues.length,
    'PV: every lesson has a distinct nonempty recall prompt and explanation, with no orphaned entries',
    issues.map(({ id }) => id).join(', '));
  assert(new Set(lessons.map(({ recall }) => normalize(recall?.prompt || ''))).size === lessons.length,
    'PV: no duplicate recall prompts across lessons');
  const hintIssues = lessons.filter(({ quiz }) => quiz.distractorHints.some((hint, index) =>
    index === quiz.answer ? hint !== '' : !nonempty(hint)) ||
    new Set(quiz.distractorHints.filter(nonempty)).size !== quiz.options.length - 1);
  assert(!hintIssues.length, 'PV: both distractors have distinct feedback and the correct choice has no distractor hint',
    hintIssues.map(({ id }) => id).join(', '));
  const sequenceIssues = modules.filter((module) => !nonempty(module.moduleReview?.prompt) ||
    !nonempty(module.moduleReview?.answer) || module.preparation.some((id) => !lessonOrder.has(id) ||
      lessonOrder.get(id) >= lessonOrder.get(module.lessonIds[0])));
  assert(sameKeys(Object.keys(preparation), modules.map(({ id }) => id)) && !sequenceIssues.length,
    'PV: all modules have review prompts and valid earlier advisory preparation', sequenceIssues.map(({ id }) => id).join(', '));
  const cumulativeIssues = modules.filter((module) => {
    const review = module.cumulativeReview;
    const first = lessonOrder.get(module.lessonIds[0]);
    const last = lessonOrder.get(module.lessonIds.at(-1));
    return !nonempty(review?.prompt) || !nonempty(review?.answer) ||
      !Array.isArray(review.from) || new Set(review.from).size !== review.from.length ||
      review.from.length < 2 || review.from.some((id) => !lessonOrder.has(id) || lessonOrder.get(id) > last) ||
      !review.from.some((id) => module.lessonIds.includes(id)) ||
      (first > 0 && !review.from.some((id) => lessonOrder.get(id) < first));
  });
  assert(sameKeys(Object.keys(cumulativeReviews), modules.map(({ id }) => id)) && !cumulativeIssues.length,
    'PV closure: each module combines current and earlier concepts without future prerequisites',
    cumulativeIssues.map(({ id }) => id).join(', '));
  const correctedQuizKeys = { 'html-11': 0, 'html-17': 0, 'js-06': 1 };
  assert(Object.entries(correctedQuizKeys).every(([id, key]) => lessons.find((lesson) => lesson.id === id)?.quiz.answer === key),
    'PV closure: clarified quiz wording preserves the persisted correct-option indices');
  const cueIssues = lessons.filter(({ recall }) => recall?.cue !== undefined &&
    (!nonempty(recall.cue) || normalize(recall.cue) === normalize(recall.answer) ||
      normalize(recall.cue) === normalize(recall.prompt)));
  assert(!cueIssues.length && inventory.totals.recallCues > 0,
    'PV closure: optional cues are distinct from the prompt and full answer', cueIssues.map(({ id }) => id).join(', '));
  const requirementsIssues = [...lessons.map(({ id, task }) => ({ id, ...task })), ...challenges]
    .filter(({ requirements, checkLabels }) => requirements.some((row) => !row.mapped ||
      (row.checks !== null && (!Array.isArray(row.checks) || !row.checks.length ||
        row.checks.some((label) => !checkLabels.includes(label))))));
  assert(!requirementsIssues.length, 'PV: every authored exercise requirement references existing checks or an explicit manual/scope note',
    requirementsIssues.map(({ id }) => id).join(', '));
  assert(challenges.every((entry) => nonempty(entry.transfer) && nonempty(entry.rationale) &&
      entry.preparation.length > 0 && entry.preparation.every((id) => lessonOrder.has(id))) &&
    projectInventory.every((entry) => nonempty(entry.transfer) && nonempty(entry.rationale) &&
      entry.outcomes.length > 0 && entry.preparation.length > 0 &&
      entry.preparation.every(({ course, lesson }) => courseOf.get(lesson) === course) &&
      entry.requirements.every((requirement) => entry.rubric.some((row) =>
        row.requirement === requirement && nonempty(row.test) && nonempty(row.expected)))),
    'PV: challenges and projects have transfer guidance, preparation and reference reasoning; projects have manual rubric coverage');
  return inventory.totals;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (process.argv.includes('--inventory')) {
    console.log(JSON.stringify(await buildPedagogicalInventory(), null, 2));
  } else {
    let failures = 0;
    const totals = await verifyPedagogy((condition, message, detail = '') => {
      if (!condition) failures += 1;
      console.log((condition ? 'PASS ' : 'FAIL ') + message + (detail ? ': ' + detail : ''));
    });
    console.log(JSON.stringify(totals, null, 2));
    if (failures) process.exitCode = 1;
  }
}

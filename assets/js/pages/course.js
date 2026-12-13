import { getCourse, getAllLessons } from '../data/course-index.js';
import { cumulativeReviews } from '../data/quiz-feedback.js';
import {
  escapeHtml,
  getCourseStats,
  getProgress,
  icon,
  initChrome,
  learnerState,
  pluralize,
  progressBar,
  setMetaDescription,
  setPageTitle,
  setSocialMeta
} from '../core/app.js';

function markLoaded() {
  document.querySelector('#course-hero')?.removeAttribute('aria-busy');
  document.querySelector('#course-content')?.removeAttribute('aria-busy');
}

function renderNotFound() {
  setPageTitle('Course not found');
  const hero = document.querySelector('#course-hero');
  const content = document.querySelector('#course-content');
  if (hero) {
    hero.innerHTML = `
      <div>
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="catalog.html">Learn</a>
          <span class="sep" aria-hidden="true">/</span>
          <span>Not found</span>
        </nav>
        <h1 class="course-title">Course not found</h1>
        <p class="course-description">This course address does not match a course in the catalog.</p>
        <div class="hero-actions">
          <a class="button button-primary" href="catalog.html">Open the learning path</a>
        </div>
      </div>
    `;
  }
  if (content) content.replaceChildren();
  markLoaded();
}

function lessonRows(course, module, numbering, progress, nextLessonId) {
  return module.lessons
    .map((lesson) => {
      const complete = Boolean(progress.completed[lesson.id]);
      const next = lesson.id === nextLessonId && !complete;
      const state = complete
        ? icon('CircleCheck', { size: 18, label: 'Complete' })
        : icon('ArrowRight', { size: 18, label: next ? 'Next lesson' : 'Open lesson' });
      return `
        <li class="lesson-row${next ? ' is-next' : ''}">
          <a href="lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(lesson.id)}"${next ? ' data-next-lesson="true"' : ''}>
            <span class="lesson-num">${String(numbering.get(lesson.id)).padStart(2, '0')}</span>
            <span class="lesson-title">${escapeHtml(lesson.title)}</span>
            <span class="lesson-meta">${lesson.minutes} min · ${lesson.xp} XP</span>
            <span class="lesson-state">${state}</span>
          </a>
        </li>
      `;
    })
    .join('');
}

function courseSideMarkup(course, lessons, stats, xp) {
  const courseHref = `/course-${encodeURIComponent(course.id)}`;
  const targetLesson = stats.percent === 100 ? lessons[0] : stats.nextLesson;
  const nextHref = targetLesson
    ? `lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(targetLesson.id)}`
    : courseHref;
  const nextIndex = targetLesson ? lessons.findIndex((lesson) => lesson.id === targetLesson.id) : 0;
  const state = learnerState(stats);
  const certificateLink = stats.percent === 100
    ? `<a class="button button-secondary" href="certificate.html?course=${encodeURIComponent(course.id)}">Open certificate</a>`
    : '';

  let actionLabel = 'Start lesson 01';
  let nextLabel = lessons[0] ? `First: ${lessons[0].title}` : 'No lessons yet';
  if (stats.percent === 100) {
    actionLabel = 'Review lesson 01';
    nextLabel = 'Every lesson in this course is complete.';
  } else if (stats.started && stats.nextLesson) {
    actionLabel = `Continue lesson ${String(nextIndex + 1).padStart(2, '0')}`;
    nextLabel = `Next: ${stats.nextLesson.title}`;
  } else if (stats.nextLesson) {
    nextLabel = `First: ${stats.nextLesson.title}`;
  }

  return `
      <span class="status ${state.className}">${state.label}</span>
      <div class="course-side-progress">
        <div class="course-side-label"><span>Your progress</span><span>${stats.percent}%</span></div>
        ${progressBar(stats.percent, `${course.title} progress`)}
        <div class="course-side-label"><span>${stats.completed} of ${pluralize(lessons.length, 'lesson')}</span><span>${xp} XP total</span></div>
      </div>
      <a class="button button-primary" href="${nextHref}" aria-describedby="course-next">${actionLabel}</a>
      <p class="course-side-next" id="course-next">${escapeHtml(nextLabel)}</p>
      ${certificateLink}
      <p class="muted">Progress is saved in this browser.</p>
    `;
}

function overviewMarkup(course) {
  return `
    <section class="course-overview" aria-labelledby="overview-heading">
      <div class="course-overview-intro">
        <p class="section-label">Overview</p>
        <h2 id="overview-heading">What you will cover</h2>
        <p>The course moves through ${pluralize(course.modules.length, 'module')}. Each module groups lessons that build on the one before it, but every lesson is open directly.</p>
      </div>
      <ol class="course-outcomes">
        ${course.modules
          .map(
            (module, index) => `
              <li>
                <span class="course-outcome-number">${String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>${escapeHtml(module.title)}</h3>
                  <p>${escapeHtml(module.description)}</p>
                </div>
              </li>
            `
          )
          .join('')}
      </ol>
    </section>
  `;
}

function modulesMarkup(course, progress, numbering, activeModule, nextLessonId) {
  return `
    <section class="course-modules" aria-labelledby="modules-heading">
      <div class="course-modules-head">
        <div>
          <p class="section-label">Modules</p>
          <h2 id="modules-heading">The full course</h2>
        </div>
        <p>${pluralize(numbering.size, 'lesson')} in ${pluralize(course.modules.length, 'module')}. Open any lesson at any time.</p>
      </div>
      <div class="module-list">
        ${course.modules
          .map((module, moduleIndex) => {
            const completed = module.lessons.filter((lesson) => progress.completed[lesson.id]).length;
            const isActive = module.id === activeModule?.id;
            const rows = lessonRows(course, module, numbering, progress, nextLessonId);
            return `
              <details class="module" id="${escapeHtml(module.id)}"${isActive ? ' open' : ''}>
                <summary class="module-summary">
                  <span class="module-kicker">Module ${String(moduleIndex + 1).padStart(2, '0')}</span>
                  <h3 class="module-title">${escapeHtml(module.title)}</h3>
                  <span class="module-meta">${completed} of ${pluralize(module.lessons.length, 'lesson')} complete</span>
                  <span class="module-chevron" aria-hidden="true">${icon('ChevronDown', { size: 18 })}</span>
                </summary>
                <div class="module-body">
                  <p class="module-desc">${escapeHtml(module.description)}</p>
                  ${module.review ? `
                  <details class="module-review">
                    <summary>Check your recall</summary>
                    <p class="module-review-prompt">${escapeHtml(module.review.prompt)}</p>
                    <details class="module-review-answer">
                      <summary>Show answer</summary>
                      <p>${escapeHtml(module.review.answer)}</p>
                    </details>
                    ${cumulativeReviews[module.id] ? `
                    <p class="module-review-prompt" data-cumulative-prompt>${escapeHtml(cumulativeReviews[module.id].prompt)}</p>
                    <details class="module-review-answer" data-cumulative-explanation>
                      <summary>Compare cumulative reasoning</summary>
                      <p>${escapeHtml(cumulativeReviews[module.id].answer)}</p>
                    </details>
                    <p class="module-review-prompt">Revisit if needed: ${cumulativeReviews[module.id].from.map((id) => {
                      const relatedCourse = getCourse(id.split('-')[0]);
                      const related = getAllLessons(relatedCourse).find((item) => item.id === id);
                      return related ? `<a href="lesson.html?course=${encodeURIComponent(relatedCourse.id)}&amp;lesson=${encodeURIComponent(id)}">${escapeHtml(related.title)}</a>` : '';
                    }).filter(Boolean).join(' · ')}. This review is optional.</p>` : ''}
                  </details>` : ''}
                  <ol class="lesson-rows">${rows}</ol>
                </div>
              </details>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

function renderCourse(course) {
  setPageTitle(course.title);
  setMetaDescription(course.description);
  setSocialMeta({
    title: course.title,
    description: course.description,
    path: `/course-${encodeURIComponent(course.id)}`
  });

  const lessons = getAllLessons(course);
  const stats = getCourseStats(course);
  const progress = getProgress();
  const xp = lessons.reduce((total, lesson) => total + lesson.xp, 0);
  const numbering = new Map(lessons.map((lesson, index) => [lesson.id, index + 1]));
  const activeLesson = stats.percent === 100 ? lessons[0] : stats.nextLesson;
  const activeModule = course.modules.find((module) =>
    module.lessons.some((lesson) => lesson.id === activeLesson?.id)
  ) || course.modules[0];
  const hero = document.querySelector('#course-hero');
  const content = document.querySelector('#course-content');
  if (!hero || !content) return;

  hero.innerHTML = `
    <div>
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="catalog.html">Learn</a>
        <span class="sep" aria-hidden="true">/</span>
        <span>${escapeHtml(course.title)}</span>
      </nav>
      <h1 class="course-title">${escapeHtml(course.title)}</h1>
      <p class="course-sub">${escapeHtml(course.subtitle)}</p>
      <p class="course-description">${escapeHtml(course.description)}</p>
      <div class="course-meta-row">
        ${lessons.length ? `<span>${icon('BookOpen', { size: 16 })} ${pluralize(lessons.length, 'lesson')}</span>` : ''}
        ${course.modules.length ? `<span>${icon('Layers', { size: 16 })} ${pluralize(course.modules.length, 'module')}</span>` : ''}
        ${lessons.length ? `<span>${icon('Gauge', { size: 16 })} ${xp} XP</span>` : ''}
        <span>${icon('GraduationCap', { size: 16 })} ${escapeHtml(course.level)}</span>
      </div>
    </div>
    <aside class="course-side" aria-label="Course actions">
      ${courseSideMarkup(course, lessons, stats, xp)}
    </aside>
  `;

  content.innerHTML = lessons.length
    ? `${overviewMarkup(course)}${modulesMarkup(course, progress, numbering, activeModule, activeLesson?.id)}`
    : `<div class="empty"><h2>Lessons are being written.</h2><p>This course has no lessons yet. The learning path has the courses that are ready.</p><a class="button button-primary" href="catalog.html">Open the learning path</a></div>`;
  markLoaded();

  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('details.module')) {
      content.querySelectorAll('details.module[open]').forEach((details) => {
        if (details !== target) details.open = false;
      });
      target.open = true;
      target.scrollIntoView({ block: 'start' });
    }
  }
}

const courseId = document.body.dataset.course || new URLSearchParams(location.search).get('course');
const course = getCourse(courseId);
initChrome();
if (course) renderCourse(course);
else if (courseId) renderNotFound();

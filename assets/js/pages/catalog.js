import { courses } from '../data/course-index.js';
import {
  escapeHtml,
  getCourseStats,
  initChrome,
  pluralize,
  progressBar,
  setPageTitle
} from '../core/app.js';

function lessonsOf(course) {
  return course.modules.flatMap((module) => module.lessons);
}

function courseMinutes(course) {
  return lessonsOf(course).reduce((total, lesson) => total + lesson.minutes, 0);
}

function courseXp(course) {
  return lessonsOf(course).reduce((total, lesson) => total + lesson.xp, 0);
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}

function learnerState(stats) {
  if (stats.percent === 100) return { label: 'Complete', className: 'status-complete' };
  if (stats.started) return { label: 'In progress', className: 'status-progress' };
  return { label: 'Not started', className: '' };
}

function courseAction(course, stats, lessonCount) {
  const courseHref = `/course-${encodeURIComponent(course.id)}`;
  if (stats.percent === 100) {
    return { href: courseHref, label: 'Review course' };
  }
  if (stats.nextLesson) {
    const lessonNumber = lessonsOf(course).findIndex((lesson) => lesson.id === stats.nextLesson.id) + 1;
    return {
      href: `lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(stats.nextLesson.id)}`,
      label: stats.started
        ? `Continue lesson ${String(lessonNumber).padStart(2, '0')}`
        : `Start lesson 01 of ${lessonCount}`
    };
  }
  return { href: courseHref, label: 'Open course' };
}

function renderCatalog() {
  const mount = document.querySelector('#catalog-list');
  if (!mount) return;

  mount.innerHTML = courses
    .map((course, index) => {
      const lessons = lessonsOf(course);
      const stats = getCourseStats(course);
      const courseHref = `/course-${encodeURIComponent(course.id)}`;
      const state = learnerState(stats);
      const action = courseAction(course, stats, lessons.length);
      const meta = [
        pluralize(lessons.length, 'lesson'),
        pluralize(course.modules.length, 'module'),
        formatDuration(courseMinutes(course)),
        `${courseXp(course)} XP`
      ].join(' · ');
      const next = stats.nextLesson
        ? `<p class="catalog-next">${stats.percent === 100 ? 'All lessons complete' : `Next: ${escapeHtml(stats.nextLesson.title)}`}</p>`
        : '';
      const topics = course.modules
        .slice(0, 5)
        .map((module) => `<li>${escapeHtml(module.title)}</li>`)
        .join('');

      return `
        <article class="catalog-item" data-course="${escapeHtml(course.id)}">
          <span class="catalog-index">${String(index + 1).padStart(2, '0')}</span>
          <div class="catalog-main">
            <div class="catalog-title-row">
              <h2><a class="catalog-title" href="${courseHref}">${escapeHtml(course.title)}</a></h2>
              <span class="catalog-sub">${escapeHtml(course.subtitle)}</span>
            </div>
            <p>${escapeHtml(course.description)}</p>
            <ul class="catalog-topics" aria-label="${escapeHtml(course.title)} module topics">${topics}</ul>
            <p class="catalog-meta">${meta}</p>
          </div>
          <div class="catalog-side">
            <span class="status ${state.className}">${state.label}</span>
            ${next}
            <div class="catalog-progress">
              <span class="catalog-progress-label">${stats.completed} of ${pluralize(lessons.length, 'lesson')} complete</span>
              ${progressBar(stats.percent, `${course.title} progress`)}
            </div>
            <div class="catalog-actions">
              <a class="button button-secondary button-small" href="${action.href}">${action.label}</a>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

setPageTitle('Learn');
initChrome();
renderCatalog();

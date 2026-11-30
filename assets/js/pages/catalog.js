import { courses } from '../data/course-index.js';
import {
  courseOverview,
  escapeHtml,
  formatDuration,
  getCourseStats,
  initChrome,
  learnerState,
  pluralize,
  progressBar,
  setPageTitle
} from '../core/app.js';

function courseAction(course, stats, lessons) {
  const courseHref = `/course-${encodeURIComponent(course.id)}`;
  if (stats.percent === 100) {
    return { href: courseHref, label: 'Review course' };
  }
  if (stats.nextLesson) {
    const lessonNumber = lessons.findIndex((lesson) => lesson.id === stats.nextLesson.id) + 1;
    return {
      href: `lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(stats.nextLesson.id)}`,
      label: stats.started
        ? `Continue lesson ${String(lessonNumber).padStart(2, '0')}`
        : `Start lesson 01 of ${lessons.length}`
    };
  }
  return { href: courseHref, label: 'Open course' };
}

function renderCatalog() {
  const mount = document.querySelector('#catalog-list');
  if (!mount) return;

  mount.innerHTML = courses
    .map((course, index) => {
      const { lessons, minutes, xp } = courseOverview(course);
      const stats = getCourseStats(course);
      const courseHref = `/course-${encodeURIComponent(course.id)}`;
      const state = learnerState(stats);
      const action = courseAction(course, stats, lessons);
      const nextId = `catalog-next-${course.id}`;
      const meta = [
        pluralize(lessons.length, 'lesson'),
        pluralize(course.modules.length, 'module'),
        formatDuration(minutes),
        `${xp} XP`
      ].join(' · ');
      let next = '';
      if (stats.nextLesson) {
        const label = stats.percent === 100 ? 'All lessons complete' : `Next: ${escapeHtml(stats.nextLesson.title)}`;
        next = `<p class="catalog-next" id="${nextId}">${label}</p>`;
      }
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
              <a class="button button-secondary button-small" href="${action.href}"${next ? ` aria-describedby="${nextId}"` : ''}>${action.label}</a>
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

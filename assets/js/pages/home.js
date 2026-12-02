import { courses, getAllLessons } from '../data/course-index.js';
import { restrictedPreviewMarkup } from '../core/inert-document.js';
import { projects } from '../data/data-projects.js';
import {
  buildPreviewDocument,
  courseOverview,
  escapeHtml,
  formatDuration,
  getCourseStats,
  getResumeTarget,
  icon,
  initChrome,
  learnerState,
  pluralize
} from '../core/app.js';

function courseAction(course, stats) {
  const courseHref = `/course-${encodeURIComponent(course.id)}`;
  if (stats.percent === 100) {
    return { href: courseHref, label: 'Review course' };
  }
  if (stats.nextLesson) {
    return {
      href: `lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(stats.nextLesson.id)}`,
      label: stats.started ? 'Continue course' : 'Start lesson 01'
    };
  }
  return { href: courseHref, label: 'Open course' };
}

function renderHeroNote() {
  const note = document.querySelector('#hero-counts');
  if (!note) return;

  const counts = courses.map((course) => {
    const lessonCount = getAllLessons(course).length;
    return `${lessonCount} ${course.title} ${lessonCount === 1 ? 'lesson' : 'lessons'}`;
  });
  const list = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' });
  note.textContent = `${list.format(counts)} are open now.`;
}

function renderHeroCta() {
  const link = document.querySelector('#hero-cta');
  const label = document.querySelector('#hero-cta-label');
  if (!link || !label) return;
  const target = getResumeTarget();
  link.href = target.href;
  if (target.label === 'Continue') label.textContent = `Continue: ${target.title}`;
  else if (target.label === 'Review') label.textContent = `Review: ${target.title}`;
  else if (target.label === 'Browse catalog') label.textContent = 'Browse the catalog';
  else label.textContent = `Start the ${target.label.slice('Start '.length)} course`;
  link.setAttribute('aria-label', `${target.label}: ${target.title}`);
}

function renderCourses() {
  const list = document.querySelector('#home-courses');
  if (!list) return;

  list.innerHTML = courses
    .map((course, index) => {
      const { lessons, minutes, xp } = courseOverview(course);
      const stats = getCourseStats(course);
      const state = learnerState(stats);
      const action = courseAction(course, stats);
      const lessonNumber = stats.nextLesson
        ? lessons.findIndex((lesson) => lesson.id === stats.nextLesson.id) + 1
        : 0;
      const courseHref = `/course-${encodeURIComponent(course.id)}`;
      const nextLabel = stats.started ? 'Next' : 'First';
      const nextLine = stats.percent !== 100 && stats.nextLesson
        ? `${nextLabel}: ${escapeHtml(stats.nextLesson.title)}`
        : 'All lessons complete';

      return `
        <li class="path-step">
          <span class="path-index">${String(index + 1).padStart(2, '0')}</span>
          <div class="path-main">
            <p class="path-kicker">${escapeHtml(course.level)} · ${pluralize(lessons.length, 'lesson')} · ${formatDuration(minutes)} · ${xp} XP</p>
            <h3 class="path-title">
              <a href="${courseHref}">${escapeHtml(course.title)}</a>
              <span>${escapeHtml(course.subtitle)}</span>
            </h3>
            <p class="path-description">${escapeHtml(course.description)}</p>
            <p class="path-next">${lessonNumber && stats.percent !== 100 ? `Lesson ${String(lessonNumber).padStart(2, '0')} · ` : ''}${nextLine}</p>
          </div>
          <div class="path-side">
            <span class="status ${state.className}">${state.label}</span>
            <a class="button button-secondary button-small" href="${action.href}">
              ${action.label}
              ${icon('ArrowRight', { size: 16 })}
            </a>
          </div>
        </li>
      `;
    })
    .join('');
}

function renderProjects() {
  const list = document.querySelector('#home-projects');
  if (!list) return;

  list.innerHTML = projects
    .map((project) => {
      const href = `project.html?project=${encodeURIComponent(project.id)}`;
      return `
        <li class="home-project">
          <p class="home-project-language">${escapeHtml(project.language)}</p>
          <h3><a href="${href}">${escapeHtml(project.title)}</a></h3>
          <p>${escapeHtml(project.summary)}</p>
          <p class="home-project-outcome">${escapeHtml(project.outcomes[0])}</p>
          <p class="home-project-meta">${project.minutes} min · ${project.xp} XP</p>
        </li>
      `;
    })
    .join('');
}

function initDemo() {
  const code = document.querySelector('#demo-code');
  const frame = document.querySelector('#demo-frame');
  const run = document.querySelector('#demo-run');
  const status = document.querySelector('#demo-status');
  if (!code || !frame || !run) return;

  const update = async (announce = false) => {
    const source = code.value;
    frame.srcdoc = restrictedPreviewMarkup(await buildPreviewDocument(source));
    if (announce && status) status.textContent = source.trim() ? 'Preview updated.' : 'Preview updated. The page is empty.';
  };

  run.addEventListener('click', () => { void update(true); });
  code.addEventListener('input', () => {
    if (status && status.textContent !== 'Run to preview your changes.') status.textContent = 'Run to preview your changes.';
  });
  code.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      void update(true);
    }
  });

  void update();
}

initChrome();
renderHeroNote();
renderHeroCta();
renderCourses();
renderProjects();
initDemo();

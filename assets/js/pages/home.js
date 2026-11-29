import { courses } from '../data/course-index.js';
import { projects } from '../data/data-projects.js';
import {
  buildPreviewDocument,
  escapeHtml,
  getCourseStats,
  getResumeTarget,
  icon,
  initChrome,
  pluralize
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
    const lessonCount = lessonsOf(course).length;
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
      const lessons = lessonsOf(course);
      const stats = getCourseStats(course);
      const state = learnerState(stats);
      const action = courseAction(course, stats);
      const lessonNumber = stats.nextLesson
        ? lessons.findIndex((lesson) => lesson.id === stats.nextLesson.id) + 1
        : 0;
      const courseHref = `/course-${encodeURIComponent(course.id)}`;
      const nextLine = stats.nextLesson
        ? `${stats.completed ? 'Next' : 'First'}: <a href="${action.href}">${escapeHtml(stats.nextLesson.title)}</a>`
        : 'All lessons complete';

      return `
        <li class="path-step">
          <span class="path-index">${String(index + 1).padStart(2, '0')}</span>
          <div class="path-main">
            <p class="path-kicker">${escapeHtml(course.level)} · ${pluralize(lessons.length, 'lesson')} · ${formatDuration(courseMinutes(course))} · ${courseXp(course)} XP</p>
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
  if (!code || !frame || !run) return;

  const update = async () => {
    frame.srcdoc = await buildPreviewDocument(code.value);
  };

  run.addEventListener('click', update);
  code.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      void update();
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

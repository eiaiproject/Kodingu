import { courses, getAllLessons } from '../data/course-index.js';
import { escapeHtml } from './html.js';
import { ICONS } from './icons.js';
import { setPageTitle } from './seo.js';
import { currentStreak, getCourseStats, getProgress, lessonActivity, readLastLesson } from './storage.js';

const THEME_KEY = 'kodingu.theme';

let toastTimer = null;

export function icon(name, options = {}) {
  const { size = 20, className = '', label = '' } = options;
  const body = ICONS[name] || '';
  const accessibility = label
    ? `role="img" aria-label="${escapeHtml(label)}"`
    : 'aria-hidden="true" focusable="false"';
  return `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${accessibility}>${body}</svg>`;
}

export function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((node) => {
    const name = node.dataset.icon;
    const size = Number(node.dataset.size) || 20;
    const label = node.dataset.label || '';
    node.innerHTML = icon(name, { size, label });
  });
}

export function toast(message) {
  const region = document.querySelector('#toast');
  if (!region) return;
  region.textContent = message;
  region.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    region.classList.remove('is-visible');
  }, 4200);
}

export function progressBar(percent, label) {
  const value = Math.max(0, Math.min(100, Number(percent) || 0));
  return `<div class="progress" role="progressbar" aria-label="${escapeHtml(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}">
    <span class="progress-fill" style="width: ${value}%"></span>
  </div>`;
}

export function statusLabel(status) {
  return status === 'open' ? 'Open now' : 'In progress';
}

export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function updateThemeSelect(choice) {
  const select = document.querySelector('#theme-toggle');
  if (select) select.value = choice || 'system';
}

let themeOverride;

function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches === true ? 'dark' : 'light';
}

function storedTheme() {
  if (themeOverride !== undefined) return themeOverride;
  try {
    const value = localStorage.getItem(THEME_KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch (error) {
    // Storage can be unavailable, so this page keeps its in-memory choice.
  }
  return null;
}

function applyTheme() {
  const stored = storedTheme();
  const theme = stored || systemTheme();
  document.documentElement.dataset.theme = theme;
  const scheme = document.querySelector('meta[name="color-scheme"]');
  if (scheme) scheme.content = stored || 'light dark';
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    let activeTheme = theme;
    if (!stored) {
      const media = meta.getAttribute('media') || '';
      activeTheme = media.includes('dark') ? 'dark' : 'light';
    }
    meta.content = activeTheme === 'dark' ? '#181918' : '#F8F7F4';
  });
  updateThemeSelect(stored);
}

function setTheme(choice) {
  themeOverride = choice === 'system' ? null : choice;
  try {
    if (themeOverride) localStorage.setItem(THEME_KEY, themeOverride);
    else localStorage.removeItem(THEME_KEY);
  } catch {
    // The current page keeps the selected theme in memory.
  }
  applyTheme();
}

function lessonContext(lessonId) {
  if (!lessonId) return null;
  for (const course of courses) {
    const lessons = getAllLessons(course);
    const lesson = lessons.find((item) => item.id === lessonId);
    if (lesson) return { course, lessons, lesson };
  }
  return null;
}

export function courseOverview(course) {
  const lessons = getAllLessons(course);
  return {
    lessons,
    minutes: lessons.reduce((total, lesson) => total + lesson.minutes, 0),
    xp: lessons.reduce((total, lesson) => total + lesson.xp, 0)
  };
}

export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}

export function learnerState(stats) {
  if (stats.percent === 100) return { label: 'Complete', className: 'status-complete' };
  if (stats.started) return { label: 'In progress', className: 'status-progress' };
  return { label: 'Not started', className: '' };
}

export function getResumeTarget() {
  const progress = getProgress();
  const last = readLastLesson();
  const activity = lessonActivity(progress);
  const recent = activity.find(({ lessonId }) => !progress.completed[lessonId]);
  const recentContext = lessonContext((recent || activity[0])?.lessonId);
  const lastCourse = courses.find(({ id }) => id === last?.course);
  const lastUnfinished = last && !progress.completed[last.lesson];
  let activeCourse = lastCourse || recentContext?.course;
  if (!lastUnfinished && recent) activeCourse = recentContext?.course;
  const order = activeCourse ? [activeCourse, ...courses.filter((course) => course !== activeCourse)] : courses;
  for (const course of order) {
    const { nextLesson, percent, started } = getCourseStats(course, progress, last, activity);
    if (nextLesson && percent < 100) {
      return {
        href: `/lesson.html?course=${encodeURIComponent(course.id)}&lesson=${encodeURIComponent(nextLesson.id)}`,
        label: started ? 'Continue' : `Start ${course.title.split(' ')[0]}`,
        title: nextLesson.title
      };
    }
  }
  const course = courses.find((item) => getAllLessons(item).length);
  const lesson = course ? getAllLessons(course)[0] : null;
  if (!course || !lesson) {
    return { href: '/catalog.html', label: 'Browse catalog', title: 'the catalog' };
  }
  return {
    href: `/lesson.html?course=${encodeURIComponent(course.id)}&lesson=${encodeURIComponent(lesson.id)}`,
    label: 'Review',
    title: lesson.title
  };
}

function headerStatsMarkup(progress) {
  const xp = Number(progress.xp) || 0;
  const streak = Number(currentStreak(progress)) || 0;
  if (!xp && !streak) return '';
  return `
    <span class="header-stat" data-stat="xp">${icon('Gauge', { size: 16 })}<span></span></span>
    <span class="header-stat" data-stat="streak">${icon('Flame', { size: 16 })}<span></span></span>
  `;
}

function updateHeaderStats(progress) {
  const strip = document.querySelector('#header-stats');
  if (!strip) return;
  const xp = Number(progress.xp) || 0;
  const streak = Number(currentStreak(progress)) || 0;
  const xpNode = strip.querySelector('[data-stat="xp"]');
  const streakNode = strip.querySelector('[data-stat="streak"]');
  if (xpNode) {
    xpNode.setAttribute('aria-label', `${xp} XP`);
    xpNode.querySelector('span').textContent = `${xp} XP`;
  }
  if (streakNode) {
    const label = `${streak} day streak`;
    streakNode.setAttribute('aria-label', label);
    streakNode.title = label;
    streakNode.querySelector('span').textContent = String(streak);
  }
}

function applyHeaderCta(root = document) {
  const target = getResumeTarget();
  root.querySelectorAll('[data-header-cta]').forEach((link) => {
    link.href = target.href;
    link.textContent = target.label;
    link.setAttribute('aria-label', `${target.label}: ${target.title}`);
  });
}

function refreshHeaderStats() {
  const strip = document.querySelector('#header-stats');
  if (!strip) return;
  const progress = getProgress();
  const markup = headerStatsMarkup(progress);
  strip.innerHTML = markup;
  strip.hidden = !markup;
  updateHeaderStats(progress);
  applyHeaderCta();
}

function siteHeaderMarkup(progress, showLearningAction) {
  const stats = headerStatsMarkup(progress);
  return `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="shell header-inner">
        <a class="brand" href="/index.html" aria-label="Kodingu home">
          <span class="brand-mark" aria-hidden="true">${icon('Code', { size: 17 })}</span>
          <span class="brand-word">Kodingu</span>
        </a>

        <nav class="site-nav" id="site-nav" aria-label="Main">
          <a href="/catalog.html" data-nav="catalog">Learn</a>
          <a href="/projects.html" data-nav="projects project">Projects</a>
          <a href="/practice.html" data-nav="practice challenge">Practice</a>
          <a href="/progress.html" data-nav="progress">Progress</a>
          ${showLearningAction ? `<a class="button button-primary nav-cta" data-header-cta href="/lesson.html?course=html&amp;lesson=html-01">Start HTML</a>` : ''}
        </nav>

        <div class="header-actions">
          <div class="header-stats" id="header-stats" ${stats ? '' : 'hidden'}>${stats}</div>
          <div class="select-control">
            <select class="theme-select" id="theme-toggle" aria-label="Color theme">
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
            ${icon('ChevronDown', { size: 14 })}
          </div>
          ${showLearningAction ? `<a class="button button-primary header-cta" data-header-cta href="/lesson.html?course=html&amp;lesson=html-01">Start HTML</a>` : ''}
          <button class="icon-button nav-toggle" id="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
            ${icon('Menu', { size: 20 })}
            <span class="nav-toggle-label">Menu</span>
          </button>
        </div>
      </div>
    </header>
  `;
}

function wireHeaderNav(nav, navToggle) {
  const closeNav = (restoreFocus = false) => {
    if (!nav || !navToggle) return;
    nav.dataset.open = 'false';
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    if (restoreFocus) navToggle.focus();
  };
  const openNav = () => {
    if (!nav || !navToggle) return;
    nav.dataset.open = 'true';
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
    nav.querySelector('a')?.focus();
  };

  navToggle?.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') === 'true';
    if (open) closeNav(true);
    else openNav();
  });

  nav?.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeNav();
  });

  document.addEventListener('keydown', (event) => {
    if (!event.defaultPrevented && event.key === 'Escape' && navToggle?.getAttribute('aria-expanded') === 'true') {
      event.preventDefault();
      closeNav(true);
    }
  });

  document.addEventListener('click', (event) => {
    if (navToggle?.getAttribute('aria-expanded') !== 'true') return;
    if (!event.target.closest('.site-header')) closeNav();
  });

  document.addEventListener('focusin', (event) => {
    if (navToggle?.getAttribute('aria-expanded') !== 'true') return;
    if (!nav?.contains(event.target) && !navToggle.contains(event.target)) closeNav();
  });

  const mobile = window.matchMedia('(max-width: 860px)');
  let lastHeaderFocus = null;
  document.addEventListener('focusin', (event) => { lastHeaderFocus = event.target; });
  mobile.addEventListener('change', () => {
    const focused = document.activeElement;
    if (mobile.matches && (nav?.contains(focused) ||
        (focused === document.body && nav?.contains(lastHeaderFocus)))) closeNav(true);
    else if (!mobile.matches && (focused === navToggle ||
        (focused === document.body && lastHeaderFocus === navToggle))) {
      closeNav();
      nav?.querySelector('a')?.focus();
    } else if (!mobile.matches) closeNav();
  });
}

export function renderHeader() {
  const mount = document.querySelector('#site-header');
  if (!mount) return;

  const progress = getProgress();
  const currentPage = (window.location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  // Course and lesson routes belong to the Learn group; the certificate belongs to Progress.
  let page = currentPage;
  if (currentPage.startsWith('course') || currentPage === 'lesson') page = 'catalog';
  else if (currentPage === 'certificate') page = 'progress';

  mount.innerHTML = siteHeaderMarkup(progress, currentPage !== 'index');

  mount.querySelectorAll('[data-nav]').forEach((link) => {
    const targets = (link.dataset.nav || '').split(' ');
    if (targets.includes(page)) {
      link.classList.add('is-current');
      if (targets[0] === currentPage) link.setAttribute('aria-current', 'page');
    }
  });
  updateHeaderStats(progress);
  applyHeaderCta(mount);
  updateThemeSelect(storedTheme());

  const themeSelect = mount.querySelector('#theme-toggle');
  themeSelect?.addEventListener('change', () => setTheme(themeSelect.value));

  const scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
  scheme?.addEventListener('change', () => {
    if (!storedTheme()) applyTheme();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === THEME_KEY || event.key === null) {
      themeOverride = undefined;
      applyTheme();
    }
    if (event.key === null || event.key.startsWith('kodingu.')) refreshHeaderStats();
  });

  wireHeaderNav(mount.querySelector('#site-nav'), mount.querySelector('#nav-toggle'));
  window.addEventListener('kodingu:progress', refreshHeaderStats);
}

export function renderFooter() {
  const mount = document.querySelector('#site-footer');
  if (!mount) return;
  mount.innerHTML = `
    <footer class="site-footer">
      <div class="shell footer-inner">
        <div class="footer-brand">
          <a class="brand" href="/index.html" aria-label="Kodingu home">
            <span class="brand-mark" aria-hidden="true">${icon('Code', { size: 16 })}</span>
            <span class="brand-word">Kodingu</span>
          </a>
          <p>A quiet place to learn HTML, CSS, and JavaScript.</p>
        </div>
        <nav class="footer-nav" aria-label="Footer">
          <a href="/catalog.html">Learn</a>
          <a href="/projects.html">Projects</a>
          <a href="/practice.html">Practice</a>
          <a href="/progress.html">Progress</a>
          <a href="/index.html#method">Method</a>
        </nav>
        <p class="footer-note">Icons from <a href="https://lucide.dev" rel="noopener">Lucide</a>. Progress stays in this browser. <a href="/privacy.html">Privacy and safety</a>.</p>
      </div>
    </footer>
  `;
}

export function initChrome() {
  renderHeader();
  renderFooter();
  hydrateIcons();
}

const OUTLINE_KEY = 'kodingu.ui.outline';

export function outlineToggleMarkup(sidebarId) {
  return `<button class="button outline-toggle" id="outline-toggle" type="button"
    aria-expanded="true" aria-controls="${sidebarId}">
    ${icon('PanelLeft', { size: 16 })} <span>Outline</span>
  </button>`;
}

export function wireOutlineToggle() {
  const layout = document.querySelector('.lesson-layout');
  const toggle = document.querySelector('#outline-toggle');
  if (!layout || !toggle) return;

  const apply = (hidden) => {
    layout.dataset.outline = hidden ? 'hidden' : 'visible';
    toggle.setAttribute('aria-expanded', String(!hidden));
  };

  try {
    apply(localStorage.getItem(OUTLINE_KEY) === 'hidden');
  } catch {
    apply(false);
  }
  toggle.addEventListener('click', () => {
    const hidden = layout.dataset.outline !== 'hidden';
    apply(hidden);
    try {
      localStorage.setItem(OUTLINE_KEY, layout.dataset.outline);
    } catch {
      return;
    }
  });
}

export function wireSidebar(root) {
  const toggle = root?.querySelector('#sidebar-toggle');
  const list = root?.querySelector('#sidebar-lessons');
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    if (list) list.dataset.open = String(!open);
  });
  const closeWithEscape = (event) => {
    if (event.key !== 'Escape' || toggle.getAttribute('aria-expanded') !== 'true') return;
    toggle.click();
    toggle.focus();
  };
  toggle?.addEventListener('keydown', closeWithEscape);
  list?.addEventListener('keydown', closeWithEscape);
}

export function renderMissingPage({ mount, sidebar, title, message, actionHref, actionLabel, parentHref, parentLabel }) {
  setPageTitle(title);
  if (sidebar) sidebar.replaceChildren();
  if (!mount) return;
  mount.innerHTML = `
    <div class="page-head">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/catalog.html">Learn</a>
        <span class="sep" aria-hidden="true">/</span>
        <a href="${escapeHtml(parentHref)}">${escapeHtml(parentLabel)}</a>
      </nav>
      <h1>${escapeHtml(title)}</h1>
      <p class="lede">${escapeHtml(message)}</p>
      <div class="hero-actions">
        <a class="button button-primary" href="${escapeHtml(actionHref)}">${escapeHtml(actionLabel)}</a>
      </div>
    </div>
  `;
}

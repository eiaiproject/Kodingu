import { offlineReadingPaths, probeCachedPaths } from '../core/offline.js';
import { readLastLesson } from '../core/storage.js';

const status = document.querySelector('#offline-status');
const retry = document.querySelector('#offline-retry');
if (retry) {
  retry.hidden = false;
  retry.addEventListener('click', () => location.reload());
}
const last = readLastLesson();

const sharedModules = [
  '/assets/js/core/app.js',
  '/assets/js/core/chrome.js',
  '/assets/js/core/html.js',
  '/assets/js/core/icons.js',
  '/assets/js/core/inert-document.js',
  '/assets/js/core/preview.js',
  '/assets/js/core/seo.js',
  '/assets/js/core/storage.js',
  '/assets/js/data/course-index.js',
  '/assets/js/data/data-challenges.js',
  '/assets/js/data/data-projects.js',
  '/assets/js/data/data-helpers.js',
  '/assets/js/editor/js-runner.js'
];
const pageModules = (page, extra = []) => [...sharedModules, `/assets/js/pages/${page}.js`, ...extra];
const exerciseModules = [
  '/assets/js/editor/editor-history.js',
  '/assets/js/editor/lesson-media.js',
  '/assets/js/editor/workspace.js',
  '/assets/js/data/data-helpers.js'
];

const candidates = [
  { paths: ['/index.html'], label: 'Home', requires: pageModules('home', ['/assets/js/data/data-projects.js', '/assets/js/data/data-helpers.js']) },
  { paths: ['/catalog.html'], label: 'Catalog', requires: pageModules('catalog') },
  { paths: ['/practice.html'], label: 'Practice', requires: pageModules('practice', ['/assets/js/data/data-challenges.js', '/assets/js/data/data-helpers.js']) },
  { paths: ['/projects.html'], label: 'Projects', requires: pageModules('projects', ['/assets/js/data/data-projects.js', '/assets/js/data/data-helpers.js']) }
];

if (last) {
  const { course, lesson } = last;
  const params = `?course=${course}&lesson=${lesson}`;
  const runner = course === 'js' ? [
    '/assets/js/editor/preflight-frame.js',
    '/assets/js/editor/preflight-worker.js',
    '/assets/js/editor/runner-frame.js'
  ] : [];
  candidates.unshift({
    paths: [`/lesson${params}`, `/lesson.html${params}`],
    navigate: `/lesson${params}`,
    requires: pageModules('lesson', [
      ...exerciseModules, ...runner, '/assets/js/core/offline.js', '/assets/js/core/diagram.js',
      '/assets/js/data/quiz-feedback.js',
      `/assets/js/data/lessons/${lesson}.js`
    ]),
    label: 'Last lesson'
  }, {
    paths: [`/course-${course}`, `/course-${course}.html`],
    requires: pageModules('course'),
    label: `The ${course.toUpperCase()} course`
  });
  candidates.push({
    paths: offlineReadingPaths(lesson),
    requires: [],
    label: 'Saved reading for the last lesson'
  });
}

let probeGeneration = 0;

function message(text) {
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  return paragraph;
}

async function renderStatus() {
  if (!status) return;
  const generation = ++probeGeneration;
  const result = await probeCachedPaths(candidates.flatMap(({ paths, requires }) => [...paths, ...requires]));
  if (generation !== probeGeneration) return;
  status.replaceChildren();
  if (!result.supported) {
    status.append(message('Kodingu could not check which pages are saved. Try the catalog or retry after reconnecting.'));
  } else {
    const cached = new Set(result.cached);
    const available = candidates
      .filter(({ requires }) => requires.every((path) => cached.has(path)))
      .map((item) => ({ ...item, path: item.paths.find((path) => cached.has(path)) }))
      .filter((item) => item.path);
    if (!available.length) {
      status.append(message('No pages are saved on this device yet. Reconnect to load one.'));
    } else {
      status.append(message('Saved on this device. Some lesson media may need a connection.'));
      const list = document.createElement('ul');
      available.forEach((item) => {
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.href = item.navigate || item.path;
        link.textContent = item.label;
        row.append(link);
        list.append(row);
      });
      status.append(list);
    }
  }
}

// Connection hints do not prove reachability. Do not reload automatically or
// interrupt another learning tab when a new worker is waiting.
const update = document.querySelector('#offline-update');
async function showWaitingUpdate() {
  if (!update || !navigator.serviceWorker) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    update.hidden = !registration?.waiting;
  } catch { update.hidden = true; }
}
navigator.serviceWorker?.addEventListener('controllerchange', () => {
  void renderStatus();
  void showWaitingUpdate();
});
window.addEventListener('pageshow', () => { void showWaitingUpdate(); });
window.addEventListener('focus', () => { void showWaitingUpdate(); });
await renderStatus();
await showWaitingUpdate();

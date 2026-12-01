const CACHE = 'kodingu-v56';

const SHELL = [
  'index.html',
  'catalog.html',
  'course.html',
  'course-html.html',
  'course-css.html',
  'course-js.html',
  'lesson.html',
  'practice.html',
  'challenge.html',
  'projects.html',
  'project.html',
  'progress.html',
  'certificate.html',
  'guides/your-own-website.html',
  'offline.html',
  '404.html',
  'favicon.svg',
  'assets/css/base.css',
  'assets/css/fonts.css',
  'assets/css/app.css',
  'assets/css/static.css',
  'assets/fonts/ibm-plex-mono-400.woff2',
  'assets/fonts/ibm-plex-mono-500.woff2',
  'assets/fonts/public-sans.woff2',
  'assets/fonts/shippori-mincho-500.woff2',
  'assets/fonts/shippori-mincho-600.woff2',
  'assets/js/core/app.js',
  'assets/js/core/chrome.js',
  'assets/js/core/diagram.js',
  'assets/js/core/html.js',
  'assets/js/core/offline.js',
  'assets/js/core/preview.js',
  'assets/js/core/seo.js',
  'assets/js/core/storage.js',
  'assets/js/pages/catalog.js',
  'assets/js/pages/certificate.js',
  'assets/js/pages/challenge.js',
  'assets/js/pages/course.js',
  'assets/js/data/course-index.js',
  'assets/js/data/quiz-feedback.js',
  'assets/js/data/data-challenges.js',
  'assets/js/data/data-helpers.js',
  'assets/js/data/data-projects.js',
  'assets/js/pages/home.js',
  'assets/js/core/icons.js',
  'assets/js/editor/js-runner.js',
  'assets/js/editor/preflight-frame.js',
  'assets/js/editor/preflight-worker.js',
  'assets/js/pages/lesson.js',
  'assets/js/pages/not-found.js',
  'assets/js/pages/offline.js',
  'assets/js/pages/practice.js',
  'assets/js/pages/progress.js',
  'assets/js/pages/project.js',
  'assets/js/pages/projects.js',
  'assets/js/editor/runner-frame.js',
  'assets/js/core/theme-init.js',
  'assets/js/editor/lesson-media.js',
  'assets/js/editor/editor-history.js',
  'assets/js/editor/workspace.js'
];

async function openCache() {
  try {
    return await caches.open(CACHE);
  } catch (error) {
    console.warn('Kodingu: the offline cache is unavailable.', error);
    return null;
  }
}

async function matchCache(cache, request) {
  if (!cache) return undefined;
  try {
    return await cache.match(request);
  } catch (error) {
    return undefined;
  }
}

async function storeInCache(cache, request, response) {
  if (!cache || !response.ok) return;
  try {
    await cache.put(request, response.clone());
  } catch (error) {
    console.warn('Kodingu: a response could not be cached.', error);
  }
}

function canonicalUrl(input) {
  const url = new URL(input, self.location.href);
  url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  return url;
}

function htmlFile(url) {
  const path = canonicalUrl(url).pathname;
  return path.endsWith('/') ? path + 'index.html' : path + '.html';
}

async function cacheDirect(cache, input) {
  const url = canonicalUrl(input);
  const response = await fetch(url, { redirect: 'error', cache: 'reload' });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url.pathname}`);
  await cache.put(input, response);
}

async function precache() {
  const cache = await openCache();
  if (!cache) return;
  await Promise.all(SHELL.map((path) => cacheDirect(cache, path)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

function isVisitedResource(url) {
  const { pathname, search } = url;
  return pathname.startsWith('/lessons/') || pathname.startsWith('/notes/') ||
    /\.(?:jpg|svg|mp4|vtt)$/.test(pathname) ||
    pathname.startsWith('/assets/js/data/lessons/') ||
    (search && SHELL.includes(htmlFile(url).slice(1)));
}

async function migrateVisitedResource(current, old, request) {
  const url = new URL(request.url);
  if (!isVisitedResource(url) || await current.match(request)) return;
  try {
    const shell = await current.match(htmlFile(url));
    if (shell) await current.put(request, shell);
    else await cacheDirect(current, request.url);
  } catch {
    const saved = await old.match(request);
    if (!saved) return;
    const copy = saved.redirected ? new Response(saved.body, {
      status: saved.status, statusText: saved.statusText, headers: saved.headers
    }) : saved;
    await current.put(request, copy);
  }
}

async function migrateVisitedPages() {
  const current = await caches.open(CACHE);
  const previous = (await caches.keys())
    .filter((key) => /^kodingu-v\d+$/.test(key) && key !== CACHE)
    .sort((a, b) => Number(b.split('-v')[1]) - Number(a.split('-v')[1]));
  // Prefer a newer cache when multiple versions contain the same URL.
  await previous.reduce(async (migration, key) => {
    await migration;
    const old = await caches.open(key);
    const requests = await old.keys();
    await requests.reduce(async (copied, request) => {
      await copied;
      await migrateVisitedResource(current, old, request);
    }, Promise.resolve());
    await caches.delete(key);
  }, Promise.resolve());
}

self.addEventListener('activate', (event) => {
  event.waitUntil(migrateVisitedPages().then(() => self.clients.claim()));
});

self.addEventListener('message', (event) => {
  if (event.origin !== self.location.origin) return;
  const data = event.data;
  if (data?.type === 'offline-cache-name') {
    event.ports[0]?.postMessage(CACHE);
    return;
  }
  if (data?.type !== 'cache-page' || typeof data.url !== 'string') return;
  const url = new URL(data.url);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        if (!await cache.match(url.href)) await cacheDirect(cache, url.href);
      })
      .catch(() => {
        // The page is still usable online when its offline copy cannot be stored.
      })
  );
});

async function networkFirst(request) {
  const cache = await openCache();
  try {
    const response = await fetch(request);
    await storeInCache(cache, request, response);
    return response;
  } catch (error) {
    const url = new URL(request.url);
    const canonical = canonicalUrl(url);
    const file = htmlFile(url);
    const cached =
      (await matchCache(cache, request)) ||
      (await matchCache(cache, canonical)) ||
      (await matchCache(cache, file + url.search)) ||
      (await matchCache(cache, file)) ||
      (await matchCache(cache, 'offline.html'));
    if (cached) return cached;
    throw error;
  }
}

async function networkFirstAsset(request) {
  const cache = await openCache();
  try {
    const response = await fetch(request);
    await storeInCache(cache, request, response);
    return response;
  } catch (error) {
    const cached = await matchCache(cache, request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await openCache();
  const cached = await matchCache(cache, request);
  if (cached) return cached;
  const response = await fetch(request);
  await storeInCache(cache, request, response);
  return response;
}

async function videoRange(request) {
  const cached = await matchCache(await openCache(), request.url);
  if (!cached) return fetch(request);
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('Range'));
  if (!range) return cached;
  const file = await cached.blob();
  const start = Number(range[1]);
  const end = Math.min(range[2] ? Number(range[2]) : file.size - 1, file.size - 1);
  const headers = new Headers(cached.headers);
  headers.set('Accept-Ranges', 'bytes');
  if (start > end) {
    headers.set('Content-Range', `bytes */${file.size}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${file.size}`);
  headers.set('Content-Length', end - start + 1);
  return new Response(file.slice(start, end + 1), { status: 206, headers });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const holdsCode = /\.(?:js|css)$/.test(url.pathname);
  let handler = cacheFirst;
  if (url.pathname === '/tour.mp4' && request.headers.has('Range')) handler = videoRange;
  else if (request.mode === 'navigate') handler = networkFirst;
  else if (holdsCode) handler = networkFirstAsset;
  event.respondWith(handler(request));
});

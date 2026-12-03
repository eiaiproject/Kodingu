const CACHE = 'kodingu-v74';
const CACHE_BODY_TIMEOUT = 5000;
const CACHE_FETCH_TIMEOUT = 15000;
const NETWORK_HEADER_TIMEOUT = 8000;
const MIGRATION_BUDGET = 30000;
const MAX_RUNTIME_ENTRIES = 192;
const CACHE_BATCH_SIZE = 6;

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
  'privacy.html',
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
  'assets/js/core/inert-document.js',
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

// Only public learning resources are eligible. Do not cache arbitrary routes,
// source-control files, unknown query variants, or private responses.
const PUBLIC_MEDIA = new Set(['/cover.jpg', '/field-notes.jpg', '/field-notes-480.jpg', '/field-notes-960.jpg', '/images/seal.svg', '/tour.mp4', '/tour-en.vtt']);
const COURSE_LIMITS = { html: 32, css: 19, js: 19 };
const CHALLENGES = new Set(['extra-html-01', 'extra-html-02', 'extra-css-01', 'extra-css-02', 'extra-js-01', 'extra-js-02']);
const PROJECTS = new Set(['project-recipe', 'project-reading', 'project-counter', 'project-studio']);

function knownLesson(id) {
  const match = /^(html|css|js)-(\d{2})$/.exec(id);
  return Boolean(match && Number(match[2]) >= 1 && Number(match[2]) <= COURSE_LIMITS[match[1]]);
}

function eligibleQuery(url, page) {
  const params = url.searchParams;
  const keys = [...params.keys()];
  if (new Set(keys).size !== keys.length) return false;
  const course = params.get('course');
  switch (page) {
    case 'course.html':
    case 'certificate.html':
      return keys.length === 1 && Object.hasOwn(COURSE_LIMITS, course);
    case 'lesson.html': {
      const lesson = params.get('lesson');
      return keys.length === 2 && Object.hasOwn(COURSE_LIMITS, course) && knownLesson(lesson) && lesson.startsWith(course + '-');
    }
    case 'challenge.html':
      return keys.length === 1 && CHALLENGES.has(params.get('challenge'));
    case 'project.html':
      return keys.length === 1 && PROJECTS.has(params.get('project'));
    default:
      return false;
  }
}

function eligibleUrl(url) {
  if (url.origin !== self.location.origin || url.username || url.password || url.search.length > 160) return false;
  const path = url.pathname;
  const page = htmlFile(url).slice(1);
  if (url.search) return eligibleQuery(url, page);
  const reading = /^\/lessons\/([^/]+?)(?:\.html)?$/.exec(path);
  const module = /^\/assets\/js\/data\/lessons\/([^/]+)\.js$/.exec(path);
  return SHELL.includes(path.slice(1)) || SHELL.includes(page) || PUBLIC_MEDIA.has(path) ||
    Boolean(reading && knownLesson(reading[1])) || Boolean(module && knownLesson(module[1])) ||
    /^\/notes\/field-notes(?:\.html)?$/.test(path);
}

const MIME_TYPES = {
  '.js': ['text/javascript', 'application/javascript'],
  '.css': ['text/css'],
  '.jpg': ['image/jpeg'],
  '.svg': ['image/svg+xml'],
  '.woff2': ['font/woff2', 'application/font-woff2'],
  '.mp4': ['video/mp4'],
  '.vtt': ['text/vtt']
};

function resourceType(url) {
  const extension = /\.[a-z0-9]+$/.exec(url.pathname)?.[0];
  return MIME_TYPES[extension] || ['text/html'];
}

function resourceBudget(url) {
  return url.pathname.endsWith('.mp4') ? 16 * 1024 * 1024 : 2 * 1024 * 1024;
}

function eligibleResponse(response, url) {
  if (!response.ok || response.status !== 200 || response.type === 'opaque' || response.type === 'opaqueredirect') return false;
  if (response.url) {
    const finalUrl = new URL(response.url);
    // A redirect to another allowed page is not the requested resource.
    if (!eligibleUrl(finalUrl) || routeIdentity(finalUrl) !== routeIdentity(url)) return false;
  }
  const type = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!resourceType(url).includes(type)) return false;
  if (response.url && !resourceType(new URL(response.url)).includes(type)) return false;
  const length = response.headers.get('content-length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > resourceBudget(url))) return false;
  return !/(?:^|,)\s*(?:private|no-store)\b/i.test(response.headers.get('cache-control') || '');
}

// A length header alone is not a decoded-body budget. Count a clone's
// streamed bytes, retaining the original response for the requesting page.
async function cacheableResponse(response, url) {
  if (!eligibleResponse(response, url) || !response.body) return false;
  const reader = response.clone().body.getReader();
  let bytes = 0;
  let timer;
  const deadline = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), CACHE_BODY_TIMEOUT);
  });
  try {
    while (true) {
      const chunk = await Promise.race([reader.read(), deadline]);
      if (chunk === null) {
        reader.cancel().catch(() => {});
        return false;
      }
      const { done, value } = chunk;
      if (done) return true;
      bytes += value.byteLength;
      if (bytes > resourceBudget(url)) {
        // Do not await cancellation of a tee while its other branch is unread.
        reader.cancel().catch(() => {});
        return false;
      }
    }
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}

// Serialize the count/eviction/write section within this worker. The cap is
// an entry bound, not a browser storage quota or a transactional guarantee.
let writeQueue = Promise.resolve();
const pendingWrites = new Map();

function pinnedRequest(request) {
  const url = new URL(request.url);
  return !url.search && SHELL.includes(url.pathname.slice(1));
}

function boundedPut(cache, request, response) {
  const write = writeQueue.then(async () => {
    const keys = await cache.keys();
    const runtime = keys.filter((key) => !pinnedRequest(key) && key.url !== request.url);
    if (!pinnedRequest(request)) {
      const victims = runtime.slice(0, Math.max(0, runtime.length - MAX_RUNTIME_ENTRIES + 1));
      await inSequence(victims, async (victim) => {
        if (!await cache.delete(victim)) throw new Error('Cache eviction failed.');
      });
    }
    await cache.put(request, response);
  });
  writeQueue = write.catch(() => {});
  return write;
}

async function storeInCache(cache, request, response) {
  try {
    if (!cache || !eligibleUrl(new URL(request.url)) ||
        !await cacheableResponse(response, new URL(request.url))) return;
    await boundedPut(cache, request, response);
  } catch (error) {
    console.warn('Kodingu: a response could not be cached.', error);
  } finally {
    if (response.body && !response.bodyUsed) response.body.cancel().catch(() => {});
  }
}

function canonicalUrl(input) {
  const url = new URL(input, self.location.href);
  url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  return url;
}

function routeIdentity(input) {
  const url = canonicalUrl(input);
  url.hash = '';
  url.searchParams.sort();
  return url.href;
}

function htmlFile(url) {
  const path = canonicalUrl(url).pathname;
  return path.endsWith('/') ? path + 'index.html' : path + '.html';
}

async function cacheDirect(cache, input, { shell = false, timeout = CACHE_FETCH_TIMEOUT } = {}) {
  const url = canonicalUrl(input);
  if (!eligibleUrl(url)) throw new Error('Resource is not eligible for offline caching.');
  const response = await fetch(url, { redirect: 'error', cache: 'reload', signal: AbortSignal.timeout(timeout) });
  try {
    if (!await cacheableResponse(response, url)) throw new Error(`Response not eligible for ${url.pathname}`);
    const request = new Request(new URL(input, self.location.href));
    if (shell) await cache.put(request, response);
    else await boundedPut(cache, request, response);
  } finally {
    if (response.body && !response.bodyUsed) response.body.cancel().catch(() => {});
  }
}

function inSequence(items, visit) {
  return items.reduce((done, item) => done.then(() => visit(item)), Promise.resolve());
}

async function visitBatches(items, visit, index = 0) {
  if (index >= items.length) return;
  const proceed = await visit(items.slice(index, index + CACHE_BATCH_SIZE));
  if (proceed) await visitBatches(items, visit, index + CACHE_BATCH_SIZE);
}

async function requireCompleteShell(cache) {
  if (!cache) throw new Error('Offline cache unavailable.');
  await inSequence(SHELL, async (path) => {
    const response = await cache.match(path);
    if (!response || !eligibleResponse(response, canonicalUrl(path))) {
      throw new Error(`Required offline resource missing: ${path}`);
    }
  });
}

async function precache() {
  // Each release, including a rollback, needs a distinct cache version.
  // Never delete an existing namespace on a failed same-version retry.
  const existed = (await caches.keys()).includes(CACHE);
  const cache = await caches.open(CACHE);
  try {
    await visitBatches(SHELL, async (paths) => {
      const batch = await Promise.allSettled(paths
        .map((path) => cacheDirect(cache, path, { shell: true })));
      const failed = batch.find((result) => result.status === 'rejected');
      if (failed) throw failed.reason;
      return true;
    });
    await requireCompleteShell(cache);
  } catch (error) {
    if (!existed) {
      try { await caches.delete(CACHE); } catch { /* Preserve the installation error. */ }
    }
    throw error;
  }
}

// Do not force activation: a new worker waits until old controlled tabs close.
self.addEventListener('install', (event) => {
  event.waitUntil(precache());
});

function isVisitedResource(url) {
  const { pathname, search } = url;
  return pathname.startsWith('/lessons/') || pathname.startsWith('/notes/') ||
    /\.(?:jpg|svg|mp4|vtt)$/.test(pathname) ||
    pathname.startsWith('/assets/js/data/lessons/') ||
    (search && SHELL.includes(htmlFile(url).slice(1)));
}

async function migrateVisitedResource(current, old, request, deadline) {
  const url = new URL(request.url);
  if (!eligibleUrl(url) || !isVisitedResource(url) || await current.match(request)) return;
  try {
    const shell = await current.match(htmlFile(url));
    if (shell) await boundedPut(current, request, shell);
    else await cacheDirect(current, request.url, { timeout: Math.max(1, Math.min(CACHE_FETCH_TIMEOUT, deadline - Date.now())) });
  } catch {
    const saved = await old.match(request);
    // Never revive stale executable or HTML documents across a security cache
    // upgrade. Keep only eligible non-document media if refresh failed.
    if (!PUBLIC_MEDIA.has(url.pathname) || url.search || !saved || !await cacheableResponse(saved, url)) return;
    const copy = saved.redirected ? new Response(saved.body, {
      status: saved.status, statusText: saved.statusText, headers: saved.headers
    }) : saved;
    await boundedPut(current, request, copy);
  }
}

async function migrateVisitedPages(current) {
  const previous = (await caches.keys())
    .filter((key) => /^kodingu-v\d+$/.test(key) && key !== CACHE)
    .sort((a, b) => Number(b.split('-v')[1]) - Number(a.split('-v')[1]));
  const deadline = Date.now() + MIGRATION_BUDGET;
  let attempted = 0;
  // Refresh visited executable/document resources; never serve an old cache
  // as a fallback. Migration is optional and stops at the work budget.
  await inSequence(previous, async (key) => {
    try {
      const old = await caches.open(key);
      const requests = (await old.keys()).filter((request) => {
        const url = new URL(request.url);
        return eligibleUrl(url) && isVisitedResource(url);
      });
      await visitBatches(requests.slice(0, MAX_RUNTIME_ENTRIES - attempted), async (batch) => {
        if (Date.now() >= deadline) return false;
        attempted += batch.length;
        await Promise.allSettled(batch.map((request) => migrateVisitedResource(current, old, request, deadline)));
        return true;
      });
    } catch (error) {
      console.warn('Kodingu: visited resources could not be migrated.', error);
    }
    try { await caches.delete(key); } catch { /* Old namespaces are never read by fetch handlers. */ }
  });
}

async function activate() {
  const current = await openCache();
  try {
    await requireCompleteShell(current);
  } catch (error) {
    // Eviction can happen between install and activation. Do not destroy
    // older namespaces when the new shell is incomplete.
    console.warn('Kodingu: offline shell is incomplete; reconnect to repair it.', error);
    return;
  }
  try { await migrateVisitedPages(current); }
  catch (error) { console.warn('Kodingu: offline migration could not finish.', error); }
  await self.clients.claim();
}

self.addEventListener('activate', (event) => {
  event.waitUntil(activate());
});

self.addEventListener('message', (event) => {
  if (event.origin !== self.location.origin) return;
  const data = event.data;
  if (data?.type === 'offline-cache-name') {
    event.ports[0]?.postMessage(CACHE);
    return;
  }
  if (data?.type !== 'cache-page' || typeof data.url !== 'string') return;
  let url;
  try { url = new URL(data.url); } catch { return; }
  if (!eligibleUrl(url)) return;
  event.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        const identity = routeIdentity(url);
        await pendingWrites.get(identity);
        if (await cache.match(url.href)) return;
        // A controlled navigation may have cached the equivalent .html
        // alias before the document's load message reached the worker.
        if (resourceType(url).includes('text/html')) {
          const alias = await cache.match(htmlFile(url) + url.search) || await cache.match(canonicalUrl(url));
          if (alias && eligibleResponse(alias, url)) {
            const copy = alias.redirected ? new Response(alias.body, { status: alias.status, headers: alias.headers }) : alias;
            await boundedPut(cache, new Request(url), copy);
            return;
          }
        }
        await cacheDirect(cache, url.href);
      })
      .catch(() => {
        // The page is still usable online when its offline copy cannot be stored.
      })
  );
});

// Bound waiting for response headers without imposing an eight-second
// deadline on a body that the page has already started consuming.
async function fetchWithDeadline(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NETWORK_HEADER_TIMEOUT);
  try {
    return await fetch(request, { signal: AbortSignal.any([request.signal, controller.signal]) });
  } finally {
    clearTimeout(timer);
  }
}

function scheduleCache(cache, request, response, schedule) {
  if (!cache || !eligibleUrl(new URL(request.url)) || !eligibleResponse(response, new URL(request.url))) return;
  // Clone before returning the online response. Cache failure must not
  // delay the page or turn a successful fetch into an error.
  const identity = routeIdentity(request.url);
  if (pendingWrites.has(identity)) return;
  try {
    const work = storeInCache(cache, request, response.clone()).finally(() => pendingWrites.delete(identity));
    pendingWrites.set(identity, work);
    schedule(work);
  } catch { /* Uncacheable response. */ }
}

async function navigationFallback(cache, request) {
  const url = new URL(request.url);
  if (eligibleUrl(url)) {
    const canonical = canonicalUrl(url);
    const file = htmlFile(url);
    const cached = (await matchCache(cache, request)) ||
      (await matchCache(cache, canonical)) ||
      (await matchCache(cache, file + url.search)) ||
      (await matchCache(cache, file));
    if (cached) return cached;
  }
  return matchCache(cache, 'offline.html');
}

async function networkFirst(request, schedule) {
  const cache = await openCache();
  try {
    const response = await fetchWithDeadline(request);
    if (response.status >= 500 && eligibleUrl(new URL(request.url))) {
      const cached = await navigationFallback(cache, request);
      if (cached) {
        response.body?.cancel().catch(() => {});
        return cached;
      }
    }
    scheduleCache(cache, request, response, schedule);
    return response;
  } catch (error) {
    const cached = await navigationFallback(cache, request);
    if (cached) return cached;
    throw error;
  }
}

async function networkFirstAsset(request, schedule) {
  const cache = await openCache();
  try {
    const response = await fetchWithDeadline(request);
    if (response.status >= 500) {
      const cached = await matchCache(cache, request);
      if (cached) {
        response.body?.cancel().catch(() => {});
        return cached;
      }
    }
    scheduleCache(cache, request, response, schedule);
    return response;
  } catch (error) {
    const cached = await matchCache(cache, request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request, schedule) {
  const cache = await openCache();
  const cached = await matchCache(cache, request);
  if (cached) return cached;
  const response = await fetchWithDeadline(request);
  scheduleCache(cache, request, response, schedule);
  return response;
}

async function videoRange(request) {
  const cached = await matchCache(await openCache(), request.url);
  if (!cached) return fetchWithDeadline(request);
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range'));
  if (!range || (!range[1] && !range[2])) return cached;
  const file = await cached.blob();
  const suffix = !range[1];
  const start = suffix ? Math.max(0, file.size - Number(range[2])) : Number(range[1]);
  const end = suffix || !range[2] ? file.size - 1 : Math.min(Number(range[2]), file.size - 1);
  const headers = new Headers(cached.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.delete('Content-Encoding');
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
  // Unknown navigation still needs the offline fallback. It is never stored
  // because storeInCache independently checks eligibility.
  if (request.mode !== 'navigate' && !eligibleUrl(url)) return;
  const holdsCode = /\.(?:js|css)$/.test(url.pathname);
  let handler = cacheFirst;
  if (url.pathname === '/tour.mp4' && request.headers.has('Range')) handler = videoRange;
  else if (request.mode === 'navigate') handler = networkFirst;
  else if (holdsCode) handler = networkFirstAsset;
  const pending = [];
  const response = handler(request, (work) => pending.push(work));
  event.respondWith(response);
  event.waitUntil(response.then(() => Promise.allSettled(pending), () => Promise.allSettled(pending)));
});

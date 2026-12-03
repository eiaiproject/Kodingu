import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const origin = 'https://fixture.invalid';
const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const cacheName = source.match(/const CACHE = '([^']+)'/)[1];
const handlers = new Map();
let claims = 0;
let skips = 0;
globalThis.self = {
  location: new URL('/sw.js', origin),
  clients: { claim() { claims += 1; } },
  skipWaiting() { skips += 1; },
  addEventListener: (type, handler) => handlers.set(type, handler)
};
await import('../sw.js');

const moduleUrl = origin + '/assets/js/data/lessons/js-01.js';
const mediaUrl = origin + '/field-notes.jpg';
const writes = [];
const urlOf = (input) => new URL(input.url || input, origin).href;
class MemoryCache {
  entries = new Map();
  failWrites = false;
  async match(input) { return this.entries.get(urlOf(input))?.clone(); }
  async keys() { return [...this.entries.keys()].map((url) => new Request(url)); }
  async delete(input) { return this.entries.delete(urlOf(input)); }
  async put(input, response) {
    if (this.failWrites) throw new DOMException('Full', 'QuotaExceededError');
    const url = urlOf(input);
    const body = await response.arrayBuffer();
    this.entries.set(url, new Response(body, { status: response.status, headers: response.headers }));
    writes.push(url);
  }
}

const namespaces = new Map();
let denyOpen = false;
globalThis.caches = {
  open: async (key) => {
    if (denyOpen) throw new Error('Cache unavailable');
    if (!namespaces.has(key)) namespaces.set(key, new MemoryCache());
    return namespaces.get(key);
  },
  keys: async () => [...namespaces.keys()],
  delete: async (key) => namespaces.delete(key)
};

function lifecycle(name) {
  const work = Promise.withResolvers();
  handlers.get(name)({ waitUntil: work.resolve });
  return work.promise;
}

function fetchEvent(request) {
  const response = Promise.withResolvers();
  const background = Promise.withResolvers();
  handlers.get('fetch')({ request, respondWith: response.resolve, waitUntil: background.resolve });
  return { response: response.promise, background: background.promise };
}

const js = (body, headers = {}) => new Response(body, { headers: { 'content-type': 'text/javascript', ...headers } });
const media = () => new Response('public image', { headers: { 'content-type': 'image/jpeg' } });
const mime = (path) => ({
  '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'
})[/\.[a-z0-9]+$/.exec(path)?.[0]] || 'text/html';
const shellResponse = (input) => new Response(new URL(input).pathname === '/offline' ? 'offline fallback' : 'fixture', { headers: { 'content-type': mime(new URL(input).pathname) } });

const old = await caches.open('kodingu-v1');
await old.put(moduleUrl, js('old code'));
await old.put(mediaUrl, media());
const unrelated = await caches.open('unrelated-app');
await unrelated.put('/keep', new Response('keep'));

denyOpen = true;
await assert.rejects(lifecycle('install'), /Cache unavailable/);
denyOpen = false;
assert(namespaces.has('kodingu-v1'));
globalThis.fetch = async (input) => new URL(input).pathname === '/offline'
  ? js('incorrect offline document') : shellResponse(input);
await assert.rejects(lifecycle('install'), /Response not eligible/);
assert(!namespaces.has(cacheName), 'failed fresh install removes only its partial namespace');
assert(namespaces.has('kodingu-v1'));
assert.equal(skips, 0, 'updates never force skipWaiting');

globalThis.fetch = async (input) => shellResponse(input);
await lifecycle('install');
const current = await caches.open(cacheName);
assert(await current.match('/offline.html'), 'successful install contains the offline fallback');
await current.delete('/offline.html');
await lifecycle('activate');
assert.equal(claims, 0, 'incomplete shell does not claim clients');
assert(namespaces.has('kodingu-v1'), 'incomplete activation preserves previous namespaces');
globalThis.fetch = async (input) => shellResponse(input);
await lifecycle('install');

writes.length = 0;
globalThis.fetch = async () => { throw new Error('offline fixture'); };
await lifecycle('activate');
assert.equal(claims, 1);
assert.deepEqual(writes, [mediaUrl], 'only eligible public media may migrate after refresh failure');
assert(!namespaces.has('kodingu-v1'));
assert(namespaces.has('unrelated-app'));
assert(!await current.match(moduleUrl));

async function checkCacheWrite(response, expected) {
  writes.length = 0;
  globalThis.fetch = async () => response;
  const event = fetchEvent(new Request(moduleUrl));
  assert.equal(await event.response, response);
  await response.arrayBuffer();
  await event.background;
  assert.deepEqual(writes, expected ? [moduleUrl] : []);
}

await checkCacheWrite(js('const x = 1;'), true);
current.failWrites = true;
await checkCacheWrite(js('quota failure does not break the online response'), false);
current.failWrites = false;
await checkCacheWrite(new Response('<p>wrong type</p>', { headers: { 'content-type': 'text/html' } }), false);
await checkCacheWrite(js('small', { 'cache-control': 'private' }), false);
await checkCacheWrite(js('small', { 'content-length': '3000000' }), false);
await checkCacheWrite(js('x'.repeat(2 * 1024 * 1024 + 1)), false);
const redirected = js('another allowed module');
Object.defineProperty(redirected, 'url', { value: origin + '/assets/js/data/lessons/js-02.js' });
await checkCacheWrite(redirected, false);

// A stalled cache inspection is background work, not a navigation delay.
let streamController;
const stalled = new Response(new ReadableStream({ start(controller) { streamController = controller; } }), {
  headers: { 'content-type': 'text/javascript' }
});
writes.length = 0;
globalThis.fetch = async () => stalled;
const stalledEvent = fetchEvent(new Request(moduleUrl));
let timer;
try {
  const watchdog = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Response blocked by cache inspection')), 1000); });
  assert.equal(await Promise.race([stalledEvent.response, watchdog]), stalled);
} finally { clearTimeout(timer); }
await stalledEvent.background;
assert.deepEqual(writes, [], 'stalled body is not cached');
streamController.close();
await stalled.arrayBuffer();

// Network errors and 5xx may use only current eligible cached resources.
globalThis.fetch = async () => new Response('server error', { status: 503 });
const unavailable = fetchEvent(new Request(moduleUrl));
assert.equal(await (await unavailable.response).text(), 'const x = 1;');
await unavailable.background;
globalThis.fetch = async () => new Response('gone', { status: 404 });
const gone = fetchEvent(new Request(moduleUrl));
assert.equal((await gone.response).status, 404, 'do not hide a definitive 4xx');
await gone.background;
globalThis.fetch = async (_request, { signal }) => new Promise((_, reject) => {
  signal.addEventListener('abort', () => reject(signal.reason), { once: true });
});
const timed = fetchEvent(new Request(moduleUrl));
assert.equal(await (await timed.response).text(), 'const x = 1;', 'header timeout falls back to current cache');
await timed.background;

const unknown = new Request(origin + '/lesson?course=html&lesson=invalid');
Object.defineProperty(unknown, 'mode', { value: 'navigate' });
globalThis.fetch = async () => { throw new Error('offline'); };
const fallback = fetchEvent(unknown);
assert.equal(await (await fallback.response).text(), 'offline fallback', 'unknown query cannot receive a valid lesson shell');
await fallback.background;

// Runtime entry pressure evicts old non-shell entries, never the shell.
for (let index = 0; index < 192; index += 1) {
  current.entries.set(origin + '/extra-' + index, js('old'));
}
await checkCacheWrite(js('new module'), true);
assert(await current.match('/offline.html'));
assert(!await current.match('/extra-0'));
const runtime = (await current.keys()).filter((request) => /\/extra-/.test(request.url) || request.url === moduleUrl || request.url === mediaUrl);
assert(runtime.length <= 192, 'runtime entry cap is enforced');

await current.put('/tour.mp4', new Response('0123456789', { headers: { 'content-type': 'video/mp4' } }));
const suffix = fetchEvent(new Request(origin + '/tour.mp4', { headers: { Range: 'bytes=-3' } }));
const partial = await suffix.response;
assert.equal(partial.status, 206);
assert.equal(partial.headers.get('content-range'), 'bytes 7-9/10');
assert.equal(await partial.text(), '789');
await suffix.background;
const invalid = fetchEvent(new Request(origin + '/tour.mp4', { headers: { Range: 'bytes=20-' } }));
assert.equal((await invalid.response).status, 416);
await invalid.background;
console.log('PASS cache security and lifecycle: install, migration, response validation, deadlines, eviction and ranges');

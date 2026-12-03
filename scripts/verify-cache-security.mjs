import assert from 'node:assert/strict';

const origin = 'https://fixture.invalid';
const handlers = new Map();
globalThis.self = {
  location: new URL('/sw.js', origin),
  clients: { claim() {} },
  addEventListener: (type, handler) => handlers.set(type, handler)
};
await import('../sw.js');

const moduleUrl = origin + '/assets/js/data/lessons/js-01.js';
const mediaUrl = origin + '/field-notes.jpg';
const writes = [];
const current = { match: async () => undefined, put: async (request) => writes.push(request.url) };
const js = (body, headers = {}) => new Response(body, { headers: { 'content-type': 'text/javascript', ...headers } });
const old = {
  keys: async () => [new Request(moduleUrl), new Request(mediaUrl)],
  match: async (request) => request.url === moduleUrl ? js('old code') :
    new Response('public image', { headers: { 'content-type': 'image/jpeg' } })
};
globalThis.caches = {
  open: async (key) => key === 'kodingu-v1' ? old : current,
  keys: async () => ['kodingu-v1'],
  delete: async () => true
};

async function checkCacheWrite(response, expected) {
  writes.length = 0;
  globalThis.fetch = async () => response;
  const result = Promise.withResolvers();
  handlers.get('fetch')({ request: new Request(moduleUrl), respondWith: result.resolve });
  assert.equal(await result.promise, response);
  assert.deepEqual(writes, expected ? [moduleUrl] : []);
  await response.arrayBuffer();
}
await checkCacheWrite(js('const x = 1;'), true);
await checkCacheWrite(new Response('<p>wrong type</p>', { headers: { 'content-type': 'text/html' } }), false);
await checkCacheWrite(js('small', { 'cache-control': 'private' }), false);
await checkCacheWrite(js('small', { 'content-length': '3000000' }), false);
await checkCacheWrite(js('x'.repeat(2 * 1024 * 1024 + 1)), false);

// The cache inspection must not hold the online response forever when
// an otherwise eligible body stalls. Release the original tee afterwards.
const stalled = new Response(new ReadableStream({ start() {} }), {
  headers: { 'content-type': 'text/javascript' }
});
writes.length = 0;
globalThis.fetch = async () => stalled;
const stalledResult = Promise.withResolvers();
handlers.get('fetch')({ request: new Request(moduleUrl), respondWith: stalledResult.resolve });
const watchdog = AbortSignal.timeout(12000);
const timeout = new Promise((_, reject) => watchdog.addEventListener('abort', () => reject(watchdog.reason), { once: true }));
assert.equal(await Promise.race([stalledResult.promise, timeout]), stalled);
assert.deepEqual(writes, [], 'stalled body is not cached');
await stalled.body.cancel();

globalThis.fetch = async () => { throw new Error('offline fixture'); };
const migration = Promise.withResolvers();
handlers.get('activate')({ waitUntil: migration.resolve });
await migration.promise;
assert.deepEqual(writes, [mediaUrl], 'only eligible public media may migrate after refresh failure');
console.log('PASS cache security: MIME, private responses, decoded body budgets and migration policy');

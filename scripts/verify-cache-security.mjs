import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

// Evaluate only the repository's trusted service-worker source. Stub its
// event registration and exercise the actual cache policy with real Responses.
const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const origin = 'https://fixture.invalid';
const context = { self: { location: { origin, href: origin + '/sw.js' }, addEventListener() {} },
  URL, Response, Headers, console, fetch: async () => { throw new Error('offline fixture'); } };
const policy = runInNewContext(source + '\n({ cacheableResponse, migrateVisitedResource })', context);
const url = (path) => new URL(path, origin);
const js = (body, headers = {}) => new Response(body, { headers: { 'content-type': 'text/javascript', ...headers } });
assert(await policy.cacheableResponse(js('const x = 1;'), url('/assets/js/data/lessons/js-01.js')));
assert(!await policy.cacheableResponse(new Response('<p>wrong type</p>', { headers: { 'content-type': 'text/html' } }), url('/assets/js/data/lessons/js-01.js')));
assert(!await policy.cacheableResponse(js('small', { 'cache-control': 'private' }), url('/assets/js/data/lessons/js-01.js')));
assert(!await policy.cacheableResponse(js('small', { 'content-length': '3000000' }), url('/assets/js/data/lessons/js-01.js')));
const oversized = js('x'.repeat(2 * 1024 * 1024 + 1));
assert(!await policy.cacheableResponse(oversized, url('/assets/js/data/lessons/js-01.js')));
await oversized.body.cancel();
const writes = [];
const current = { match: async () => undefined, put: async (request) => writes.push(request.url) };
const old = { match: async (request) => request.url.endsWith('.js') ? js('old code') :
  new Response('public image', { headers: { 'content-type': 'image/jpeg' } }) };
await policy.migrateVisitedResource(current, old, { url: origin + '/assets/js/data/lessons/js-01.js' });
assert.equal(writes.length, 0, 'stale executable must not be migrated on refresh failure');
await policy.migrateVisitedResource(current, old, { url: origin + '/field-notes.jpg' });
assert.deepEqual(writes, [origin + '/field-notes.jpg'], 'eligible bounded public media may migrate');
console.log('PASS cache security: MIME, private responses, decoded body budgets and migration policy');

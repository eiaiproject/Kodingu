import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { ICONS } from '../assets/js/core/icons.js';
import { readBoundedResponse, validateIconBody } from './vendor-policy.mjs';

const manifest = JSON.parse(await readFile(new URL('../docs/vendor-assets.json', import.meta.url), 'utf8'));
await Promise.all(manifest.assets.map(async (entry) => {
  const bytes = await readFile(new URL('../' + entry.path, import.meta.url));
  assert.equal(bytes.length, entry.bytes, entry.path + ' byte size');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, entry.path + ' digest');
  if (entry.path.endsWith('.woff2')) assert.equal(bytes.subarray(0, 4).toString(), 'wOF2');
}));
for (const [name, body] of Object.entries(ICONS)) assert(validateIconBody(body), name);
for (const invalid of ['<path d="M1 1" onclick="test" />', '<foreignObject />', '<path d="M1 1" href="x" />', '<path d="M1 1" d="M2 2" />']) {
  assert(!validateIconBody(invalid));
}
assert.equal((await readBoundedResponse(new Response('abc'), 3)).toString(), 'abc');
await assert.rejects(() => readBoundedResponse(new Response('abcd'), 3));
await assert.rejects(() => readBoundedResponse(new Response('abc', { headers: { 'content-length': '100' } }), 3));
console.log('PASS vendor policy: manifest digests, all icon geometry, rejected invalid geometry and download budgets');

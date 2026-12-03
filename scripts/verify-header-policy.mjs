import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inspectHeaders } from './verify-production-headers.mjs';

const source = await readFile(new URL('../_headers', import.meta.url), 'utf8');
const policies = [...source.matchAll(/^ {2}Content-Security-Policy: (.+)$/gm)].map((match) => match[1]);
assert.equal(policies.length, 2);
const fixture = (csp, overrides = {}) => new Response(null, { headers: {
  'content-security-policy': csp,
  'content-type': 'text/html; charset=utf-8',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'cross-origin-opener-policy': 'same-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  ...overrides
} });
assert(inspectHeaders('/', fixture(policies[0])).passed);
assert(inspectHeaders('/', fixture(policies[0].split(';').reverse().join(';'))).passed);
assert(!inspectHeaders('/', fixture(policies[0].replace("script-src 'self' blob:", "script-src * 'unsafe-inline'"))).checks.csp);
assert(!inspectHeaders('/', fixture(policies[0] + "; script-src *")).checks.csp);
assert(!inspectHeaders('/', fixture(policies[0].replace("worker-src 'self' blob:;", ''))).checks.csp);
assert(!inspectHeaders('/', fixture(policies[0], { 'content-type': 'text/plain' })).checks.mime);
assert(!inspectHeaders('/', fixture(policies[0], { 'permissions-policy': 'notcamera=(), microphone=(), geolocation=()' })).checks.permissions);
assert(inspectHeaders('/notes/field-notes', fixture(policies[1], { 'x-frame-options': 'SAMEORIGIN' })).passed);
assert(inspectHeaders('/sw.js', fixture(policies[0], { 'content-type': 'text/javascript', 'cache-control': 'no-cache' })).passed);
assert(!inspectHeaders('/sw.js', fixture(policies[0], { 'content-type': 'text/html', 'cache-control': 'no-cache' })).passed);
console.log('PASS production header policy fixtures (no network requests)');

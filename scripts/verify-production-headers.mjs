import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const HOST_CSP = "default-src 'self'; script-src 'self' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; media-src 'self' data:; connect-src 'self'; frame-src 'self' data: blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const NOTES_CSP = "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'self'";

function canonicalPolicy(policy) {
  const directives = new Map();
  for (const part of policy.split(';')) {
    if (!part.trim()) continue;
    const [name, ...values] = part.trim().split(/\s+/);
    const key = name.toLowerCase();
    if (directives.has(key)) return null;
    directives.set(key, values.sort().join(' '));
  }
  return JSON.stringify([...directives].sort(([a], [b]) => a.localeCompare(b)));
}

function expectedMime(path) {
  if (path.endsWith('.js')) return ['text/javascript', 'application/javascript'];
  if (path.endsWith('.jpg')) return ['image/jpeg'];
  if (path.endsWith('.mp4')) return ['video/mp4'];
  if (path.endsWith('.vtt')) return ['text/vtt'];
  return ['text/html'];
}

export function inspectHeaders(path, response) {
  const headers = response.headers;
  const notes = path === '/notes/field-notes';
  const policy = canonicalPolicy(headers.get('content-security-policy') || '');
  const contentType = headers.get('content-type');
  const checks = {
    status: response.status === 200,
    nosniff: headers.get('x-content-type-options') === 'nosniff',
    frame: headers.get('x-frame-options') === (notes ? 'SAMEORIGIN' : 'DENY'),
    csp: policy !== null && policy === canonicalPolicy(notes ? NOTES_CSP : HOST_CSP),
    mime: expectedMime(path).includes((contentType || '').split(';')[0].trim().toLowerCase()),
    referrer: headers.get('referrer-policy') === 'strict-origin-when-cross-origin',
    opener: headers.get('cross-origin-opener-policy') === 'same-origin',
    permissions: ['camera=()', 'microphone=()', 'geolocation=()'].every((entry) =>
      (headers.get('permissions-policy') || '').split(',').map((value) => value.trim()).includes(entry))
  };
  if (path === '/sw.js') checks.cache = (headers.get('cache-control') || '').split(',').map((value) => value.trim()).includes('no-cache');
  if (['/cover.jpg', '/tour.mp4', '/tour-en.vtt'].includes(path)) {
    checks.cors = headers.get('access-control-allow-origin') === '*';
  }
  return { path, status: response.status, checks, hsts: headers.get('strict-transport-security'),
    contentType, passed: Object.values(checks).every(Boolean) };
}

// Explicit, read-only production check. Never executed against production
// by pull-request CI; the owner chooses the deployed origin.
async function main() {
  const origin = new URL(process.argv[2] || 'https://kodingu.pages.dev');
  assert(origin.protocol === 'https:' && !origin.username && !origin.password &&
    origin.pathname === '/' && !origin.search && !origin.hash, 'Pass an HTTPS origin, without credentials or a path');
  const routes = ['/', '/lesson?course=html&lesson=html-01', '/privacy', '/certificate?course=html',
    '/assets/js/editor/runner-frame.js', '/sw.js', '/notes/field-notes', '/cover.jpg', '/tour.mp4', '/tour-en.vtt'];
  const evidence = await Promise.all(routes.map(async (path) => {
    const response = await fetch(new URL(path, origin), { redirect: 'manual', signal: AbortSignal.timeout(15000) });
    const result = inspectHeaders(path, response);
    if (response.body) await response.body.cancel();
    return result;
  }));
  console.log(JSON.stringify({ origin: origin.origin, checkedAt: new Date().toISOString(), evidence }, null, 2));
  assert(evidence.every((entry) => entry.passed), 'Production header parity check failed; review the reported route and policy.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();

import assert from 'node:assert/strict';

// Explicit, read-only production check. Never executed by pull-request CI:
// the owner chooses the deployed origin and runs this after deployment.
const origin = new URL(process.argv[2] || 'https://kodingu.pages.dev');
assert(origin.protocol === 'https:' && !origin.username && !origin.password &&
  origin.pathname === '/' && !origin.search && !origin.hash, 'Pass an HTTPS origin, without credentials or a path');
const routes = ['/', '/lesson?course=html&lesson=html-01', '/privacy', '/certificate?course=html',
  '/assets/js/editor/runner-frame.js', '/sw.js', '/notes/field-notes', '/cover.jpg', '/tour.mp4', '/tour-en.vtt'];
const evidence = await Promise.all(routes.map(async (path) => {
  const response = await fetch(new URL(path, origin), { redirect: 'manual', signal: AbortSignal.timeout(15000) });
  const headers = response.headers;
  const csp = headers.get('content-security-policy') || '';
  const notes = path === '/notes/field-notes';
  const checks = {
    status: response.status === 200,
    nosniff: headers.get('x-content-type-options') === 'nosniff',
    frame: headers.get('x-frame-options') === (notes ? 'SAMEORIGIN' : 'DENY'),
    csp: notes ? /frame-ancestors\s+'self'/.test(csp) && /default-src\s+'none'/.test(csp) :
      /frame-ancestors\s+'none'/.test(csp) && /object-src\s+'none'/.test(csp) && !csp.includes("'unsafe-eval'"),
    referrer: headers.get('referrer-policy') === 'strict-origin-when-cross-origin',
    opener: headers.get('cross-origin-opener-policy') === 'same-origin',
    permissions: ['camera=()', 'microphone=()', 'geolocation=()'].every((entry) =>
      (headers.get('permissions-policy') || '').includes(entry))
  };
  if (path === '/sw.js') checks.cache = (headers.get('cache-control') || '').includes('no-cache');
  if (['/cover.jpg', '/tour.mp4', '/tour-en.vtt'].includes(path)) {
    checks.cors = headers.get('access-control-allow-origin') === '*';
  }
  if (response.body) await response.body.cancel();
  return { path, status: response.status, checks, hsts: headers.get('strict-transport-security'),
    contentType: headers.get('content-type'), passed: Object.values(checks).every(Boolean) };
}));
console.log(JSON.stringify({ origin: origin.origin, checkedAt: new Date().toISOString(), evidence }, null, 2));
assert(evidence.every((entry) => entry.passed), 'Production header parity check failed; review the reported route and policy.');

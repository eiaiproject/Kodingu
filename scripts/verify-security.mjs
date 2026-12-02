import { chromium, firefox, webkit } from 'playwright';
import { startServer } from './dev-server.mjs';

const engines = { chromium, firefox, webkit };
const name = process.argv[2] || 'chromium';
if (!Object.hasOwn(engines, name)) throw new Error('Choose chromium, firefox or webkit');
const server = await startServer({ port: 0 });
const requests = [];
server.server.on('request', (request) => {
  if (request.url.includes('security-canary')) requests.push(request.url);
});
let browser;
const assert = (condition, label) => {
  if (!condition) throw new Error('Security regression: ' + label);
  console.log('PASS security: ' + label);
};
try {
  browser = await engines[name].launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(server.url + '/404.html');
  // Use the same real CSP as learning pages; the canary is not persisted beyond this context.
  const results = await page.evaluate(async () => {
    const { runJavaScriptLesson, validateRunnerResult } = await import('/assets/js/editor/js-runner.js'); // NOSONAR: browser module
    const { parseLearnerDocument, restrictedPreviewMarkup } = await import('./assets/js/core/inert-document.js');
    const app = await import('/assets/js/core/app.js'); // NOSONAR: browser module
    localStorage.setItem('security-canary', 'parent-only');
    document.cookie = 'security-canary=parent-only; SameSite=Strict';
    document.body.dataset.securityCanary = 'parent-only';
    const address = location.origin + '/README.md?security-canary=detached';
    const markup = '<!doctype html><html lang="en"><head><title>Fixture</title><link rel="stylesheet" href="' + address + '"><meta http-equiv="refresh" content="0;url=' + address + '"></head><body class="fixture"><img src="' + address + '"><iframe src="' + address + '"></iframe><script src="' + address + '"></script></body></html>';
    const detached = parseLearnerDocument(markup);
    const restricted = restrictedPreviewMarkup(markup);
    const parsing = detached.defaultView === null && detached.URL === 'about:blank' && detached.title === 'Fixture' &&
      detached.body.className === 'fixture' && detached.querySelector('img').getAttribute('src') === address &&
      detached.querySelector('script')?.getAttribute('src') === address &&
      !restricted.includes('<script') && !restricted.includes('http-equiv="refresh"');
    // Exercise the actual visible profile as well as the detached parser.
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', '');
    const loaded = new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Preview fixture timed out')), 4000);
      frame.addEventListener('load', () => { clearTimeout(timer); resolve(); }, { once: true });
    });
    frame.srcdoc = restricted;
    document.body.append(frame);
    await loaded;
    frame.remove();
    const source = 'localStorage.setItem("fixture", "temporary");';
    const isolated = await runJavaScriptLesson(source, '<p>fixture</p>', [{
      async: true,
      run: async () => {
        let parentDenied;
        try { parentDenied = parent.document.body.dataset.securityCanary !== 'parent-only'; } catch { parentDenied = true; }
        let cookieDenied;
        try { cookieDenied = !document.cookie.includes('security-canary=parent-only'); } catch { cookieDenied = true; }
        let cacheDenied = false;
        try { await caches.keys(); } catch { cacheDenied = true; }
        let serviceWorkerDenied;
        try { serviceWorkerDenied = !await navigator.serviceWorker?.getRegistration(); } catch { serviceWorkerDenied = true; }
        let indexedDbDenied;
        try {
          indexedDbDenied = await new Promise((resolve) => {
            const request = indexedDB.open('security-canary');
            request.onerror = () => resolve(true);
            request.onsuccess = () => { request.result.close(); resolve(false); };
          });
        } catch { indexedDbDenied = true; }
        return parentDenied && cookieDenied && cacheDenied && serviceWorkerDenied && indexedDbDenied &&
          localStorage.getItem('security-canary') === null && localStorage.getItem('fixture') === 'temporary';
      }
    }]);
    const resource = await runJavaScriptLesson('const fixture = true;', '<p>fixture</p>', [{
      async: true,
      run: async () => {
        const url = new URL('/cover.jpg?security-canary=runner', document.baseURI);
        const connectionDenied = await fetch(url).then(() => false, () => true);
        const denied = (tag, address) => new Promise((resolve) => {
          const node = document.createElement(tag);
          const done = (blocked) => {
            node.remove();
            resolve(blocked);
          };
          node.onload = () => done(false);
          node.onerror = () => done(true);
          setTimeout(() => done(false), 1500);
          node.src = address;
          document.body.append(node);
        });
        const [imageDenied, scriptDenied] = await Promise.all([
          denied('img', url.href),
          denied('script', new URL('/assets/js/core/theme-init.js?security-canary=script', document.baseURI).href)
        ]);
        return connectionDenied && imageDenied && scriptDenied;
      }
    }]);
    const quota = await runJavaScriptLesson('const fixture = true;', '', [{
      run: () => {
        let rejected = false;
        try { localStorage.setItem('fixture', 'x'.repeat(600 * 1024)); } catch (error) {
          rejected = error.name === 'QuotaExceededError';
        }
        return rejected && localStorage.getItem('fixture') === null;
      }
    }]);
    const at = new Date().toISOString();
    const input = JSON.parse('{"version":2,"xp":9999,"completedChallenges":{"__proto__":{"xp":999},"constructor":{"xp":999},"unknown":{"xp":999}},"completedProjects":{"unknown":{"xp":999}},"projectChecks":{"__proto__":[0],"constructor":[1]}}');
    input.completed = { 'html-01': { at, xp: 999 } };
    localStorage.setItem('kodingu.progress.v1', JSON.stringify(input));
    const progress = app.getProgress();
    const restored = await app.importProgressPayload({ format: 'kodingu-progress', version: 2, progress: input, profile: { certificateName: '<b>fixture</b>' } });
    const envelope = { html: '', error: null, results: [] };
    return {
      detachedParsing: parsing,
      isolation: !isolated.error && isolated.results[0] === true && localStorage.getItem('security-canary') === 'parent-only',
      resource: !resource.error && resource.results[0] === true,
      temporaryQuota: !quota.error && quota.results[0] === true,
      envelope: validateRunnerResult(envelope, 0) && !validateRunnerResult({ ...envelope, error: { name: 'Error', message: 'x'.repeat(241) } }, 0) &&
        !validateRunnerResult({ ...envelope, error: { name: 'Error', message: 'x', line: -1 } }, 0) &&
        !validateRunnerResult({ ...envelope, extra: {} }, 0) &&
        !validateRunnerResult({ ...envelope, logs: [{ level: 'log', text: 'x', extra: {} }] }, 0) &&
        !validateRunnerResult({ ...envelope, results: [{ id: 0, passed: true, extra: {} }] }, 1),
      normalization: progress.xp === 25 && restored.xp === 25 && Object.keys(restored.completedChallenges).length === 0 &&
        Object.keys(progress.completedProjects).length === 0 && !Object.hasOwn(progress.projectChecks, '__proto__') &&
        !Object.hasOwn(progress.projectChecks, 'constructor'),
      textName: localStorage.getItem('kodingu.certificate.name') === '<b>fixture</b>'
    };
  });
  for (const [label, value] of Object.entries(results)) assert(value === true, label);
  assert(requests.length === 0, 'blocked runner and detached/preview canaries never reached the local server');
  await page.goto(server.url);
  await page.locator('#demo-code').fill('<p>Demo fixture</p><img src="/README.md?security-canary=demo">');
  await page.locator('#demo-run').click();
  const demo = page.frameLocator('#demo-frame');
  await demo.getByText('Demo fixture', { exact: true }).waitFor();
  await demo.locator('img').evaluate((img) => img.decode().catch(() => {}));
  assert(requests.length === 0, 'home demo renders learner markup and blocks unlisted resources');
  // Test the actual certificate rendering sink, not only storage preservation.
  await page.evaluate(() => {
    const at = new Date().toISOString();
    const completed = Object.fromEntries(Array.from({ length: 32 }, (_, index) => [
      'html-' + String(index + 1).padStart(2, '0'), { at, xp: 0 }
    ]));
    localStorage.setItem('kodingu.progress.v1', JSON.stringify({ version: 2, completed }));
    localStorage.setItem('kodingu.certificate.name', '<b>fixture</b>');
  });
  await page.goto(server.url + '/certificate.html?course=html');
  const certificate = page.locator('#certificate-name-display');
  assert(await certificate.textContent() === '<b>fixture</b>' && await certificate.locator('b').count() === 0,
    'certificate name is rendered as literal text, not markup');
  await context.close();

  const offline = await browser.newContext();
  try {
    const page = await offline.newPage();
    await page.goto(server.url);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    const evidence = await page.evaluate(async () => {
      await fetch('/README.md?security-canary=not-cacheable');
      await fetch('/cover.jpg?security-canary=unknown-query');
      await fetch('/lesson.html?course=html&lesson=html-99');
      const names = await caches.keys();
      const cache = await caches.open(names.find((name) => /^kodingu-v\d+$/.test(name)));
      const keys = await cache.keys();
      return {
        privateVariantsAbsent: !keys.some((request) => request.url.includes('security-canary') || request.url.includes('html-99')),
        shellPresent: Boolean(await cache.match('/privacy.html'))
      };
    });
    assert(evidence.privateVariantsAbsent && evidence.shellPresent, 'cache scope excludes unknown routes and queries');
    await page.goto(server.url + '/privacy.html');
    assert(await page.getByRole('heading', { name: 'Your learning data', exact: true }).isVisible(), 'privacy notice accessible');
  } finally {
    await offline.close();
  }
  console.log(JSON.stringify({ engine: name, results, runnerCanaryRequests: 0, cacheScope: true }));
} finally {
  await browser?.close();
  await server.close();
}

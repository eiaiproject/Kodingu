import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { startServer } from './dev-server.mjs';

const engines = { chromium, firefox, webkit };

// The child receives an allowlisted literal, never raw argv.
function engineName(argument) {
  switch (argument) {
    case 'firefox': return 'firefox';
    case 'webkit': return 'webkit';
    case 'chromium':
    case undefined: return 'chromium';
    default: throw new Error('Unknown browser engine');
  }
}

const name = engineName(process.argv[2]);

async function childRun() {
  const server = await startServer({ port: 0 });
  let browser;
  try {
    browser = await engines[name].launch();
    const context = await browser.newContext({ serviceWorkers: 'block' });
    const page = await context.newPage();
    await page.goto(server.url);
    const evidence = await page.evaluate(async () => {
      const { runJavaScriptLesson, preflightJavaScript } = await import('/assets/js/editor/js-runner.js'); // NOSONAR: browser URL
      const { runChecks } = await import('/assets/js/editor/workspace.js'); // NOSONAR: browser URL
      const initialFrames = document.querySelectorAll('iframe').length;
      const start = performance.now();
      // The external parent deadline also applies if a browser stops responding.
      const preflight = await preflightJavaScript('while (true) {}');
      const loopMs = performance.now() - start;
      const source = 'document.querySelector("p").textContent = "ready";';
      const samples = [];
      let correct = true;
      for (let index = 0; index < 12; index += 1) {
        const began = performance.now();
        const result = await runJavaScriptLesson(source, '<p>waiting</p>'); // NOSONAR: sequential timing
        samples.push(performance.now() - began);
        correct &&= result.error === null && result.doc.querySelector('p')?.textContent === 'ready';
      }
      const checkStart = performance.now();
      const check = await runChecks({ language: 'js', raw: source, preview: '<p>waiting</p>',
        tests: Array.from({ length: 6 }, () => ({ run: ({ doc }) => doc.querySelector('p').textContent === 'ready' })) });
      const checkMs = performance.now() - checkStart;
      const largeSource = '/*' + 'x'.repeat(128 * 1024) + '*/\n' + source;
      const largeStart = performance.now();
      const large = await runJavaScriptLesson(largeSource, '<p>waiting</p>');
      const largeSourceMs = performance.now() - largeStart;
      const domStart = performance.now();
      const dom = await runJavaScriptLesson('const list = document.querySelector("ul"); for (let i = 0; i < 1000; i += 1) { const item = document.createElement("li"); item.textContent = String(i); list.append(item); }', '<ul></ul>');
      const largeDomMs = performance.now() - domStart;
      const cssStart = performance.now();
      const css = await runChecks({ language: 'css', raw: 'p { margin: 2px; } @media(max-width: 500px) { p { margin: 8px; } }', preview: '<p>read</p>', tests: [{ widths: [390], run: ({ computed, at }) => computed('p').marginTop === '2px' && at(390).computed('p').marginTop === '8px' }] });
      const responsiveCssMs = performance.now() - cssStart;
      samples.sort((a, b) => a - b);
      return { preflight, loopMs, correct, samples: samples.length, runP50Ms: samples[5],
        runP95Ms: samples[Math.ceil(samples.length * 0.95) - 1], checkMs,
        largeSourceMs, largeDomMs, responsiveCssMs,
        largeSourcePassed: !large.error && large.doc.querySelector('p')?.textContent === 'ready',
        largeDomPassed: !dom.error && dom.doc.querySelectorAll('li').length === 1000,
        responsiveCssPassed: !css.error && css.results[0] === true,
        checkPassed: !check.error && check.results.length === 6 && check.results.every(Boolean),
        remainingFrames: document.querySelectorAll('iframe').length - initialFrames };
    });
    console.log(JSON.stringify({ engine: name, node: process.version, browser: browser.version(), ...evidence }));
    if (evidence.preflight !== 'timeout' || !evidence.correct || !evidence.checkPassed ||
        !evidence.largeSourcePassed || !evidence.largeDomPassed || !evidence.responsiveCssPassed ||
        evidence.remainingFrames !== 0) throw new Error('Supervised engine contract failed');
  } finally {
    await browser?.close();
    await server.close();
  }
}

if (process.argv.includes('--child')) {
  await childRun();
} else {
  // Independent Node parent; not a timeout on the browser event loop.
  // Linux CI uses a separate process group so the browser descendants are
  // cleaned up too. This supervises tests, not arbitrary production DOM code.
  const grouped = process.platform !== 'win32';
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), name, '--child'], {
    stdio: 'inherit', detached: grouped
  });
  const result = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      console.error('External engine watchdog expired (60 seconds).');
      try {
        if (grouped) process.kill(-child.pid, 'SIGKILL');
        else child.kill('SIGKILL');
      } catch (error) {
        console.error(error.message);
      }
      resolve(1);
    }, 60000);
    child.once('error', (error) => { clearTimeout(timer); reject(error); });
    child.once('exit', (code) => { clearTimeout(timer); resolve(code ?? 1); });
  });
  process.exitCode = result;
}

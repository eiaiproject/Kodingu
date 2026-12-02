import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { startServer } from './dev-server.mjs';

const engines = { chromium, firefox, webkit };
function browserName(value) {
  switch (value) {
    case 'chromium': return 'chromium';
    case 'firefox': return 'firefox';
    case 'webkit': return 'webkit';
    default: throw new Error('Choose chromium, firefox or webkit');
  }
}
const engine = browserName(process.argv[2]);
function probeName(value) {
  if (value === 'dom-dependent') return 'dom-dependent';
  if (value === 'event-handler') return 'event-handler';
  throw new Error('Unknown probe');
}

async function runChild(probe) {
  const server = await startServer({ port: 0 });
  let browser;
  try {
    browser = await engines[engine].launch();
    const page = await browser.newPage({ serviceWorkers: 'block' });
    await page.goto(server.url);
    await page.evaluate(() => import('/assets/js/editor/js-runner.js')); // NOSONAR: browser URL
    page.on('console', (message) => {
      if (message.text() === 'engine-probe-entered') process.send?.({ type: 'entered' });
    });
    process.send?.({ type: 'ready' });
    // These deliberately nonterminating fixtures run ONLY in this disposable
    // browser child under an independent OS-process watchdog.
    const result = await page.evaluate(async (kind) => {
      const { runJavaScriptLesson } = await import('/assets/js/editor/js-runner.js'); // NOSONAR: browser URL
      const source = kind === 'dom-dependent'
        ? 'if (document.querySelectorAll("button").length) { console.info("engine-probe-entered"); while (true) {} }'
        : 'document.querySelector("button").addEventListener("click", () => { console.info("engine-probe-entered"); while (true) {} });';
      const tests = kind === 'dom-dependent'
        ? [{ run: () => true }]
        : [{ run: ({ doc }) => { doc.querySelector('button').click(); return true; } }];
      const execution = await runJavaScriptLesson(source, '<button>Test</button>', tests);
      return { error: execution.error?.name ?? null, accepted: execution.results.some(Boolean),
        remainingFrames: document.querySelectorAll('iframe').length };
    }, probe);
    process.send?.({ type: 'result', result });
    if (!result.error || result.accepted || result.remainingFrames !== 0) process.exitCode = 1;
  } finally {
    await browser?.close();
    await server.close();
  }
}

async function supervise(probe) {
  const grouped = process.platform !== 'win32';
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), engine, '--child', probe], {
    stdio: ['ignore', 'inherit', 'inherit', 'ipc'], detached: grouped
  });
  return new Promise((resolve, reject) => {
    let ready = false;
    let entered = false;
    let result;
    let expired = false;
    let timer;
    const kill = () => {
      expired = true;
      try {
        if (grouped) process.kill(-child.pid, 'SIGKILL');
        else child.kill('SIGKILL');
      } catch (error) { console.error(error.message); }
    };
    timer = setTimeout(kill, 30000);
    child.on('message', (message) => {
      if (message.type === 'ready' && !ready) {
        ready = true;
        clearTimeout(timer);
        timer = setTimeout(kill, 18000);
      } else if (message.type === 'entered') entered = true;
      else if (message.type === 'result') result = message.result;
    });
    child.once('error', (error) => { clearTimeout(timer); reject(error); });
    child.once('exit', (code) => {
      clearTimeout(timer);
      // A supervised termination is evidence of a residual limitation, NOT
      // evidence that the production runner can interrupt arbitrary DOM code.
      let status = 'unexpected-failure';
      if (expired) status = 'external-watchdog-expired';
      else if (code === 0 && result) status = 'runner-returned-error';
      const evidence = { engine, probe, ready, entered, status, result: result ?? null };
      console.log(JSON.stringify(evidence));
      resolve(ready && (status === 'external-watchdog-expired' || status === 'runner-returned-error'));
    });
  });
}

if (process.argv[3] === '--child') {
  await runChild(probeName(process.argv[4]));
  process.disconnect?.();
} else {
  const results = [];
  for (const probe of ['dom-dependent', 'event-handler']) {
    results.push(await supervise(probe)); // NOSONAR: isolated process lifecycle
  }
  if (!results.every(Boolean)) process.exitCode = 1;
}

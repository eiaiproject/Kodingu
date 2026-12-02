import { parseLearnerDocument } from '../core/inert-document.js';
const CHANNEL = 'kodingu-runner';
const PREFLIGHT_CHANNEL = 'kodingu-preflight';
const TIMEOUT = 10000;
const PREFLIGHT_TIMEOUT = 6000;
let sequence = 0;
const MAX_SOURCE = 512 * 1024;
const MAX_SNAPSHOT = 2 * 1024 * 1024;
const policyMeta = (policy) => `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
const COMMON_POLICY = "connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; frame-src 'none'; font-src 'none'; img-src data:; media-src data:";
// Exact bootstrap paths (and local blob scripts) replace the broad script
// and stylesheet source grants inherited from the application.
function executionPolicy(bootstrap, workerSource) {
  const script = window.location.origin + '/assets/js/editor/' + bootstrap;
  return policyMeta(COMMON_POLICY + "; style-src 'unsafe-inline'; script-src " + script + " blob:; worker-src " + workerSource);
}
const PREFLIGHT_POLICY = executionPolicy('preflight-frame.js', 'blob:');
const RUNNER_POLICY = executionPolicy('runner-frame.js', "'none'");

function abortError() {
  const error = new Error('The execution was cancelled.');
  error.name = 'AbortError';
  return error;
}

function withAbort(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(abortError());
  return new Promise((resolve, reject) => {
    const abort = () => {
      signal.removeEventListener('abort', abort);
      reject(abortError());
    };
    signal.addEventListener('abort', abort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
  });
}

function blankDocument(preview) {
  return parseLearnerDocument(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"></head><body>${preview}</body></html>`
  );
}

function timeoutError(seconds) {
  const error = new Error(`The script did not finish within ${seconds} seconds.`);
  error.name = 'TimeoutError';
  return error;
}

// The preflight runs in a worker created inside a sandboxed frame. The worker
// inherits an opaque origin, so learner code never reaches site storage, and it
// runs off the page thread, so an endless loop can be terminated.
let workerSourcePromise;

function loadWorkerSource() {
  if (!workerSourcePromise) {
    workerSourcePromise = fetch('/assets/js/editor/preflight-worker.js', { signal: AbortSignal.timeout(PREFLIGHT_TIMEOUT) })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Preflight worker returned ${response.status}.`);
        const source = await response.text();
        if (!source.trim()) throw new Error('The preflight worker is empty.');
        return source;
      })
      .catch((error) => {
        workerSourcePromise = null;
        throw error;
      });
  }
  return workerSourcePromise;
}

function preflightDocument(source, token, workerSource) {
  const encodedPayload = JSON.stringify({
    source,
    token,
    workerSource,
    targetOrigin: window.location.origin
  }).replaceAll('<', String.raw`\u003c`);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">${PREFLIGHT_POLICY}</head><body data-kodingu-preflight-token="${token}" data-kodingu-preflight-target-origin="${window.location.origin}">
<script data-kodingu-preflight type="application/json" id="kodingu-preflight-source">${encodedPayload}</script>
<script data-kodingu-preflight src="/assets/js/editor/preflight-frame.js"></script>
</body></html>`;
}

export async function preflightJavaScript(source, signal) {
  if (signal?.aborted) return 'cancelled';
  if (typeof Worker === 'undefined') return 'unavailable';
  let workerSource;
  try {
    workerSource = await withAbort(loadWorkerSource(), signal);
  } catch (error) {
    if (signal?.aborted) return 'cancelled';
    console.warn('Kodingu: the script preflight could not load.', error);
    return 'unavailable';
  }
  if (signal?.aborted) return 'cancelled';
  return new Promise((resolve) => {
    let frame = null;
    let onMessage = null;
    let timer = 0;
    let settled = false;
    const abort = () => finish('cancelled');
    const finish = (result) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (onMessage) window.removeEventListener('message', onMessage);
      signal?.removeEventListener('abort', abort);
      frame?.remove();
      resolve(result);
    };
    try {
      const token = `preflight-${++sequence}`;
      frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('aria-hidden', 'true');
      frame.tabIndex = -1;
      frame.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;border:0;';
      onMessage = (event) => {
        if (event.origin !== 'null' || event.source !== frame.contentWindow) return;
        const data = event.data;
        if (!onlyFields(data, ['channel', 'token', 'result']) || data.channel !== PREFLIGHT_CHANNEL || data.token !== token) return;
        finish(['ok', 'timeout'].includes(data.result) ? data.result : 'unavailable');
      };
      window.addEventListener('message', onMessage);
      frame.srcdoc = preflightDocument(source, token, workerSource);
      signal?.addEventListener('abort', abort, { once: true });
      timer = window.setTimeout(() => finish('unavailable'), PREFLIGHT_TIMEOUT);
      document.body.append(frame);
    } catch (error) {
      console.warn('Kodingu: the script preflight could not start.', error);
      finish('unavailable');
    }
  });
}

export async function preflightError(source, signal) {
  if (String(source).length > MAX_SOURCE) {
    const error = new Error('This script is too large for the learning runner. Download your source and test it locally.');
    error.name = 'AssessmentError';
    return error;
  }
  const result = await preflightJavaScript(source, signal);
  if (result === 'cancelled') return abortError();
  if (result === 'ok') return null;
  if (result === 'timeout') return timeoutError(4);
  return new Error('The JavaScript checker could not start. Try Run or Check again.');
}

function runnerDocument(source, preview, requestId, tests, documentProfile) {
  const encodedPayload = JSON.stringify({
    source,
    targetOrigin: window.location.origin,
    tests: tests.map((test, index) => ({
      id: index,
      run: test.probe ? null : (test.run || test).toString(),
      probe: test.probe || null,
      observation: test.observation || null,
      async: test.async === true
    }))
  }).replaceAll('<', String.raw`\u003c`);
  const bootstrap = `
<script data-kodingu-runner type="application/json" id="kodingu-runner-source">${encodedPayload}</script>
<script data-kodingu-runner src="/assets/js/editor/runner-frame.js"></script>
`;
  if (documentProfile) {
    const doc = parseLearnerDocument(documentProfile);
    doc.head.insertAdjacentHTML('afterbegin', RUNNER_POLICY);
    doc.body.dataset.kodinguRunnerId = requestId;
    doc.body.insertAdjacentHTML('beforeend', bootstrap);
    return '<!DOCTYPE html>' + doc.documentElement.outerHTML;
  }
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">${RUNNER_POLICY}</head><body data-kodingu-runner-id="${requestId}">${preview}${bootstrap}</body></html>`;
}

function onlyFields(value, keys) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).every((key) => keys.includes(key)));
}

export function validateRunnerResult(payload, count) {
  if (!onlyFields(payload, ['channel', 'id', 'html', 'error', 'results', 'logs', 'droppedLogs'])) return false;
  if (payload.channel !== undefined && payload.channel !== CHANNEL) return false;
  if (payload.id !== undefined && (typeof payload.id !== 'string' || !/^kodingu-run-\\d{1,16}$/.test(payload.id))) return false;
  if (!payload || typeof payload.html !== 'string' || payload.html.length > MAX_SNAPSHOT ||
      !Array.isArray(payload.results) || payload.results.length !== count) return false;
  if (payload.logs !== undefined && (!Array.isArray(payload.logs) || payload.logs.length > 100 ||
      !Array.from(payload.logs).every((entry) => onlyFields(entry, ['level', 'text']) && ['log', 'info', 'warn', 'error'].includes(entry.level) &&
        typeof entry.text === 'string' && entry.text.length <= 512))) return false;
  if (payload.droppedLogs !== undefined && (!Number.isInteger(payload.droppedLogs) || payload.droppedLogs < 0 || payload.droppedLogs > 1000000)) return false;
  const validError = payload.error === null || (
    onlyFields(payload.error, ['name', 'message', 'line', 'column']) && typeof payload.error.name === 'string' && payload.error.name.length <= 64 &&
    typeof payload.error.message === 'string' && payload.error.message.length <= 240 &&
    (payload.error.line === undefined || (Number.isSafeInteger(payload.error.line) && payload.error.line > 0)) &&
    (payload.error.column === undefined || (Number.isSafeInteger(payload.error.column) && payload.error.column >= 0))
  );
  return Boolean(validError) && Array.from(payload.results).every((result, index) =>
    onlyFields(result, ['id', 'passed']) && result.id === index && typeof result.passed === 'boolean'
  );
}

function resultError(payload, valid) {
  if (valid && payload.error === null) return null;
  const error = new Error(valid
    ? payload.error.message.slice(0, 240)
    : 'The assessment returned an incomplete or invalid result.');
  error.name = valid ? payload.error.name.slice(0, 64) : 'AssessmentError';
  if (valid && Number.isInteger(payload.error.line) && payload.error.line > 0) {
    error.line = payload.error.line;
    if (Number.isInteger(payload.error.column) && payload.error.column >= 0) error.column = payload.error.column;
  }
  return error;
}

function resultFromPayload(payload, source, preview, tests) {
  const valid = validateRunnerResult(payload, tests.length);
  const doc = valid ? parseLearnerDocument(payload.html) : blankDocument(preview);
  const error = resultError(payload, valid);
  const results = valid && !error ? payload.results.map(({ passed }) => passed) : tests.map(() => false);
  return { doc, raw: source, css: '', error, results, logs: valid ? (payload.logs || []) : [], droppedLogs: valid ? (payload.droppedLogs || 0) : 0 };
}

export async function runJavaScriptLesson(raw, preview = '', tests = [], options = {}) {
  const source = String(raw || '');
  if (!source.trim()) {
    return {
      doc: blankDocument(preview),
      raw: source,
      css: '',
      error: null,
      results: tests.map(() => false)
    };
  }

  let error = null;
  if (options.signal?.aborted) error = abortError();
  else if (options.preflight !== false) error = await preflightError(source, options.signal);
  if (error) {
    return {
      doc: blankDocument(preview),
      raw: source,
      css: '',
      error,
      results: tests.map(() => false)
    };
  }

  if (options.signal?.aborted) return { doc: blankDocument(preview), raw: source, css: '', error: abortError(), results: tests.map(() => false) };
  const requestId = `kodingu-run-${++sequence}`;
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  // Lesson code moves focus in keyboard interactions such as roving tabindex.
  if (tests.length) frame.setAttribute('allow', 'focus-without-user-activation *');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;left:0;top:0;width:' + (options.documentProfile ? '1024px;height:768px' : '1px;height:1px') + ';border:0;opacity:0;pointer-events:none;z-index:-1;';

  return new Promise((resolve) => {
    let settled = false;
    const abort = () => finish({ html: '', error: { name: 'AbortError', message: 'The execution was cancelled.' }, results: tests.map((_, id) => ({ id, passed: false })) });
    const finish = (payload) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      options.signal?.removeEventListener('abort', abort);
      frame.remove();
      resolve(resultFromPayload(payload, source, preview, tests));
    };
    const onMessage = (event) => {
      if (event.origin !== 'null' || event.source !== frame.contentWindow) return;
      const payload = event.data;
      if (payload?.channel !== CHANNEL || payload.id !== requestId) return;
      finish(payload);
    };
    const timer = window.setTimeout(() => {
      finish({
        html: '',
        error: {
          name: 'TimeoutError',
          message: 'The script did not finish within 10 seconds.'
        },
        results: tests.map((_, id) => ({ id, passed: false }))
      });
    }, TIMEOUT);

    window.addEventListener('message', onMessage);
    options.signal?.addEventListener('abort', abort, { once: true });
    try {
      // Attach first so the frame is connected before its document loads.
      document.body.append(frame);
      frame.srcdoc = runnerDocument(source, preview, requestId, tests, options.documentProfile);
    } catch {
      finish({ html: '', error: { name: 'AssessmentError', message: 'The execution frame could not start.' }, results: tests.map((_, id) => ({ id, passed: false })) });
    }
  });
}

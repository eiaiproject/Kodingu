const CHANNEL = 'kodingu-runner';
const PREFLIGHT_CHANNEL = 'kodingu-preflight';
const TIMEOUT = 10000;
const PREFLIGHT_TIMEOUT = 6000;
let sequence = 0;

function blankDocument(preview) {
  return new DOMParser().parseFromString(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"></head><body>${preview}</body></html>`,
    'text/html'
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
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"></head><body data-kodingu-preflight-token="${token}" data-kodingu-preflight-target-origin="${window.location.origin}">
<script data-kodingu-preflight type="application/json" id="kodingu-preflight-source">${encodedPayload}</script>
<script data-kodingu-preflight src="/assets/js/editor/preflight-frame.js"></script>
</body></html>`;
}

export async function preflightJavaScript(source) {
  if (typeof Worker === 'undefined') return 'unavailable';
  let workerSource;
  try {
    workerSource = await loadWorkerSource();
  } catch (error) {
    console.warn('Kodingu: the script preflight could not load.', error);
    return 'unavailable';
  }
  return new Promise((resolve) => {
    let frame = null;
    let onMessage = null;
    let timer = 0;
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (onMessage) window.removeEventListener('message', onMessage);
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
        if (data?.channel !== PREFLIGHT_CHANNEL || data.token !== token) return;
        finish(['ok', 'timeout'].includes(data.result) ? data.result : 'unavailable');
      };
      window.addEventListener('message', onMessage);
      frame.srcdoc = preflightDocument(source, token, workerSource);
      document.body.append(frame);
      timer = window.setTimeout(() => finish('unavailable'), PREFLIGHT_TIMEOUT);
    } catch (error) {
      console.warn('Kodingu: the script preflight could not start.', error);
      finish('unavailable');
    }
  });
}

export async function preflightError(source) {
  const result = await preflightJavaScript(source);
  if (result === 'ok') return null;
  if (result === 'timeout') return timeoutError(4);
  return new Error('The JavaScript checker could not start. Try Run or Check again.');
}

function runnerDocument(source, preview, requestId, tests) {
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
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"></head><body data-kodingu-runner-id="${requestId}">${preview}
<script data-kodingu-runner type="application/json" id="kodingu-runner-source">${encodedPayload}</script>
<script data-kodingu-runner src="/assets/js/editor/runner-frame.js"></script>
</body></html>`;
}

export function validateRunnerResult(payload, count) {
  if (!payload || typeof payload.html !== 'string' ||
      !Array.isArray(payload.results) || payload.results.length !== count) return false;
  const validError = payload.error === null || (
    payload.error && typeof payload.error.name === 'string' && typeof payload.error.message === 'string'
  );
  return Boolean(validError) && Array.from(payload.results).every((result, index) =>
    result?.id === index && typeof result.passed === 'boolean'
  );
}

function resultFromPayload(payload, source, preview, tests) {
  const valid = validateRunnerResult(payload, tests.length);
  const doc = valid ? new DOMParser().parseFromString(payload.html, 'text/html') : blankDocument(preview);
  let error = null;
  if (!valid || payload.error !== null) {
    error = new Error(valid ? payload.error.message.slice(0, 240) : 'The assessment returned an incomplete or invalid result.');
    error.name = valid ? payload.error.name.slice(0, 64) : 'AssessmentError';
  }
  const results = valid && !error ? payload.results.map(({ passed }) => passed) : tests.map(() => false);
  return { doc, raw: source, css: '', error, results };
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

  const error = options.preflight === false ? null : await preflightError(source);
  if (error) {
    return {
      doc: blankDocument(preview),
      raw: source,
      css: '',
      error,
      results: tests.map(() => false)
    };
  }

  const requestId = `kodingu-run-${++sequence}`;
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  // Lesson code moves focus in keyboard interactions such as roving tabindex.
  frame.setAttribute('allow', 'focus-without-user-activation *');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;border:0;';
  frame.srcdoc = runnerDocument(source, preview, requestId, tests);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (payload) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener('message', onMessage);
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
    document.body.append(frame);
  });
}

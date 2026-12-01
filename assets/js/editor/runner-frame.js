(() => {
  const payloadNode = document.getElementById('kodingu-runner-source');
  const requestId = document.body.dataset.kodinguRunnerId;
  const state = { error: null };
  let targetOrigin = '';
  let finished = false;
  let testResults = [];
  let testSources = [];
  const resultEvent = new Event('kodingu-checks-ready');

  const finish = () => {
    if (finished) return;
    finished = true;
    document.querySelectorAll('[data-kodingu-runner]').forEach((node) => node.remove());
    if (!targetOrigin) return;
    parent.postMessage(
      {
        channel: 'kodingu-runner',
        id: requestId,
        html: '<!DOCTYPE html>' + document.documentElement.outerHTML,
        error: state.error,
        results: state.error ? testSources.map(({ id }) => ({ id, passed: false })) : testResults
      },
      targetOrigin
    );
  };

  window.addEventListener('error', (event) => {
    if (state.error) return;
    const error = event.error;
    state.error = {
      name: error?.name || 'Error',
      message: error?.message || String(event.message || 'Script error')
    };
  });

  window.addEventListener('unhandledrejection', (event) => {
    event.preventDefault();
    if (state.error) return;
    state.error = { name: 'Error', message: 'The script rejected a promise without handling it.' };
  });

  let payload;
  try {
    payload = JSON.parse(payloadNode?.textContent || '{}');
  } catch (error) {
    state.error = { name: 'Error', message: 'The script could not be read.' };
    finish();
    return;
  }

  const source = String(payload.source || '');
  testSources = Array.isArray(payload.tests) ? payload.tests : [];
  targetOrigin = String(payload.targetOrigin || '');

  const execute = (code, onDone) => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    const script = document.createElement('script');
    script.dataset.kodinguRunner = '';
    script.src = url;
    script.onload = () => {
      URL.revokeObjectURL(url);
      onDone();
    };
    script.onerror = () => {
      URL.revokeObjectURL(url);
      state.error = state.error || { name: 'Error', message: 'The script could not run.' };
      onDone();
    };
    document.body.append(script);
  };

  const runTests = () => {
    if (!testSources.length) {
      finish();
      return;
    }
    // Built-in checks travel as data and run through the fixed evaluator below.
    // Only custom checks need their function source evaluated.
    const serializedTests = testSources.map((test) =>
      test.run
        ? `{ id: ${test.id}, async: ${test.async}, run: (${test.run}) }`
        : `{ id: ${test.id}, async: false, probe: window.__kodinguProbes[${test.id}] }`
    ).join(',');
    window.__kodinguProbes = testSources.map((test) => test.probe);
    window.__kodinguRaw = source;
    window.__kodinguError = state.error;
    const helpers = String.raw`
      (() => {
        const normalize = (value) => (value || '').replace(/\s+/g, ' ').trim();
        const textOf = (doc, selector) => normalize(doc.querySelector(selector)?.textContent);
        const textsOf = (doc, selector) => Array.from(doc.querySelectorAll(selector)).map((node) => normalize(node.textContent));
        const attribute = (selector, name) => document.querySelector(selector)?.getAttribute(name);
        const evaluateProbe = (probe) => {
          switch (probe.kind) {
            case 'raw':
              return new RegExp(probe.pattern, probe.flags).test(window.__kodinguRaw);
            case 'exists':
              return Boolean(document.querySelector(probe.selector));
            case 'text':
              return textOf(document, probe.selector) === probe.expected;
            case 'texts':
              return textsOf(document, probe.selector).join('|') === probe.expected.join('|');
            case 'attr':
              return attribute(probe.selector, probe.name) === probe.expected;
            case 'attrIncludes':
              return (attribute(probe.selector, probe.name) || '').includes(probe.expected);
            case 'attrStarts':
              return (attribute(probe.selector, probe.name) || '').startsWith(probe.expected);
            case 'count':
              return document.querySelectorAll(probe.selector).length === probe.expected;
            default:
              return false;
          }
        };
        const tests = [${serializedTests}];
        const check = async ({ id, async, run, probe }) => {
          const result = probe
            ? evaluateProbe(probe)
            : run({ doc: document, raw: window.__kodinguRaw, css: '', error: window.__kodinguError });
          const passed = async ? await result : result;
          if (typeof passed !== 'boolean') throw new TypeError('Invalid assessment result');
          return { id, passed };
        };
        Promise.all(tests.map(check)).then(
          (results) => { window.__kodinguTestResults = { results }; },
          () => { window.__kodinguTestResults = { interrupted: true }; }
        ).then(() => document.dispatchEvent(new Event('kodingu-checks-ready')));
      })();
    `;
    document.addEventListener(resultEvent.type, () => {
      const outcome = window.__kodinguTestResults;
      if (outcome?.interrupted) {
        state.error ||= { name: 'AssessmentError', message: 'An assessment check could not finish.' };
      }
      testResults = outcome?.results ?? [];
      finish();
    }, { once: true });
    execute(helpers, () => {
      if (state.error) finish();
    });
  };

  // Sandboxed previews have an opaque origin, so the real localStorage throws.
  // A memory store lets storage lessons run without weakening the sandbox.
  const installStorage = () => {
    try {
      window.localStorage.getItem('kodingu.storage.check');
      return;
    } catch (error) {
      // Fall through to the temporary store.
    }
    const values = new Map();
    const storage = {
      getItem(key) {
        const value = values.get(String(key));
        return value === undefined ? null : value;
      },
      setItem(key, value) {
        values.set(String(key), String(value));
      },
      removeItem(key) {
        values.delete(String(key));
      },
      clear() {
        values.clear();
      },
      key(index) {
        return Array.from(values.keys())[Number(index)] ?? null;
      },
      get length() {
        return values.size;
      }
    };
    try {
      Object.defineProperty(window, 'localStorage', { configurable: true, value: storage });
    } catch (error) {
      // Storage calls will report the original browser error if this fails.
    }
  };

  installStorage();
  execute(source, runTests);
  window.setTimeout(() => {
    if (finished) return;
    state.error = state.error || {
      name: 'TimeoutError',
      message: 'The script did not finish within 4 seconds.'
    };
    testResults = [];
    finish();
  }, 4000);
})();

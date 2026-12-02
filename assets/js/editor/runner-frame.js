(() => {
  const payloadNode = document.getElementById('kodingu-runner-source');
  const requestId = document.body.dataset.kodinguRunnerId;
  const state = { error: null };
  let targetOrigin = '';
  let finished = false;
  let testResults = [];
  let testSources = [];
  const resultEvent = new Event('kodingu-checks-ready');
  const logs = [];
  let droppedLogs = 0;
  let learnerUrl = '';
  const MAX_SNAPSHOT = 2 * 1024 * 1024;
  const MAX_OBSERVATIONS = 2048;
  const record = (entries, entry) => {
    if (entries.length < MAX_OBSERVATIONS) entries.push(entry);
    else state.error ||= { name: 'AssessmentError', message: 'The assessment observation budget was exceeded. Try a smaller example.' };
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    document.querySelectorAll('[data-kodingu-runner]').forEach((node) => node.remove());
    if (!targetOrigin) return;
    // Reflect live form state only for the displayed snapshot. Event listeners,
    // focus, canvas pixels and storage are intentionally not serialized.
    if (!testSources.length) {
      document.querySelectorAll('input').forEach((node) => {
        if (!['password', 'file'].includes(node.type)) node.setAttribute('value', node.value);
        node.toggleAttribute('checked', node.checked);
      });
      document.querySelectorAll('textarea').forEach((node) => { node.textContent = node.value; });
      document.querySelectorAll('option').forEach((node) => node.toggleAttribute('selected', node.selected));
    }
    let html = '<!DOCTYPE html>' + document.documentElement.outerHTML;
    if (html.length > MAX_SNAPSHOT) {
      html = '';
      state.error = { name: 'AssessmentError', message: 'The result is too large for the learning preview. Download your source to test locally.' };
    }
    parent.postMessage(
      {
        channel: 'kodingu-runner',
        id: requestId,
        html,
        error: state.error,
        logs,
        droppedLogs,
        results: state.error ? testSources.map(({ id }) => ({ id, passed: false })) : testResults
      },
      targetOrigin
    );
  };

  window.addEventListener('error', (event) => {
    if (state.error) return;
    const error = event.error;
    state.error = {
      name: String(error?.name || 'Error').slice(0, 64),
      message: String(error?.message || event.message || 'Script error').slice(0, 240),
      ...(event.filename === learnerUrl && event.lineno > 0 ? { line: event.lineno, column: event.colno || 0 } : {})
    };
  });

  window.addEventListener('unhandledrejection', (event) => {
    event.preventDefault();
    if (state.error) return;
    const reason = event.reason;
    const detail = typeof reason === 'string' ? reason.slice(0, 160) : '';
    state.error = { name: 'Error', message: 'The script rejected a promise without handling it.' + (detail ? ' ' + detail : '') };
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

  const execute = (code, onDone, isLearner = false) => {
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    if (isLearner) learnerUrl = url;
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
      // A task boundary gives immediate microtasks/rejections a chance to
      // settle. Arbitrary timers and background promises are not awaited.
      window.setTimeout(finish, 0);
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
        const codeOnly = (raw) => raw.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\`(?:\\.|[^\`\\])*\`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
          (token) => token.replace(/[^\n]/g, ' '));
        const tests = [${serializedTests}];
        const check = async ({ id, async, run, probe }) => {
          const result = probe
            ? evaluateProbe(probe)
            : run({ doc: document, raw: window.__kodinguRaw, code: codeOnly(window.__kodinguRaw), css: '', error: window.__kodinguError, observed: window.__kodinguObserved });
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
      window.setTimeout(finish, 0);
    }, { once: true });
    execute(helpers, () => {
      if (state.error) finish();
    });
  };

  // Sandboxed previews have an opaque origin, so the real localStorage throws.
  // A memory store lets storage lessons run without weakening the sandbox.
  const installStorage = () => {
    // Never expose actual persistent storage through the learning shim, even
    // if a future browser changes its sandbox storage behavior.
    const values = new Map();
    let total = 0;
    const MAX_STORAGE_UNITS = 512 * 1024;
    const storage = {
      getItem(key) {
        const value = values.get(String(key));
        return value === undefined ? null : value;
      },
      setItem(key, value) {
        const name = String(key);
        const text = String(value);
        const previous = values.has(name) ? name.length + values.get(name).length : 0;
        const next = total - previous + name.length + text.length;
        if (next > MAX_STORAGE_UNITS || (!values.has(name) && values.size >= 1024)) {
          throw new DOMException('Temporary learning storage is full.', 'QuotaExceededError');
        }
        values.set(name, text);
        total = next;
      },
      removeItem(key) {
        const name = String(key);
        if (values.has(name)) total -= name.length + values.get(name).length;
        values.delete(name);
      },
      clear() {
        values.clear();
        total = 0;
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
  const observed = {};
  window.__kodinguObserved = observed;
  const watch = (object, method, record) => {
    const original = object[method];
    object[method] = function (...args) {
      return record(this, args, Reflect.apply(original, this, args));
    };
  };
  switch (testSources[0]?.observation) {
    case 'notes': {
      const notes = Array.from(document.querySelectorAll('.note'));
      const recordSelection = (_, _args, result) => {
        if (result.length === notes.length && notes.every((node, index) => result[index] === node)) {
          observed.selected = true;
        }
        return result;
      };
      watch(Document.prototype, 'querySelectorAll', recordSelection);
      watch(Element.prototype, 'querySelectorAll', recordSelection);
      break;
    }
    case 'topic-map': {
      observed.maps = [];
      observed.createdItems = new WeakSet();
      watch(Document.prototype, 'createElement', (_, _args, element) => {
        if (element.localName === 'li') observed.createdItems.add(element);
        return element;
      });
      observed.textNodes = new WeakSet();
      observed.htmlNodes = new WeakSet();
      const innerHTML = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
      Object.defineProperty(Element.prototype, 'innerHTML', {
        ...innerHTML,
        set(value) {
          observed.htmlNodes.add(this);
          innerHTML.set.call(this, value);
        }
      });
      const textContent = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      Object.defineProperty(Node.prototype, 'textContent', {
        ...textContent,
        set(value) {
          observed.textNodes.add(this);
          textContent.set.call(this, value);
        }
      });
      watch(Array.prototype, 'map', (array, _args, result) => {
        record(observed.maps, { array, result });
        return result;
      });
      break;
    }
    case 'storage': {
      const replacement = '{"name":"Grace","lessons":7}';
      observed.stringified = [];
      watch(JSON, 'stringify', (_, [value], result) => {
        record(observed.stringified, { value, result });
        return result;
      });
      watch(JSON, 'parse', (_, [value], result) => {
        if (value === replacement) observed.parsed = true;
        return result;
      });
      watch(localStorage, 'getItem', (_, [key], result) => {
        if (key === 'kodingu.draft' && result === null) observed.readMissing = true;
        if (key === 'kodingu.profile' && result !== null) return replacement;
        return result;
      });
      watch(localStorage, 'setItem', (_, [key, value], result) => {
        if (key === 'kodingu.profile') observed.saved = value;
        return result;
      });
      break;
    }
    case 'saved-draft':
      localStorage.setItem('kodingu.draft', 'Saved draft');
      break;
    case 'diagnostics':
      observed.logs = [];
      observed.warnings = [];
      watch(console, 'log', (_, args, result) => {
        record(observed.logs, args.map((value) => value && typeof value === 'object'
          ? { name: value.name, lessons: value.lessons }
          : value));
        return result;
      });
      watch(console, 'warn', (_, args, result) => {
        record(observed.warnings, args.map(String));
        return result;
      });
      window.Number = new Proxy(Number, {
        apply(target, receiver, args) {
          const result = Reflect.apply(target, receiver, args);
          if (args[0] === '3' && result === 3) {
            observed.converted = true;
            return 7;
          }
          return result;
        }
      });
      break;
  }
  if (!testSources.length) {
    // Do not traverse arbitrary objects or invoke learner-defined conversion
    // hooks while collecting diagnostics. Only primitive values are expanded.
    const describe = (value) => {
      if (value === null) return 'null';
      if (typeof value === 'object') return '[object]';
      if (typeof value === 'function') return '[function]';
      return String(value).slice(0, 512);
    };
    for (const level of ['log', 'info', 'warn', 'error']) {
      console[level] = (...args) => {
        if (logs.length >= 100) { droppedLogs = Math.min(droppedLogs + 1, 1000000); return; }
        logs.push({ level, text: args.slice(0, 10).map(describe).join(' ').slice(0, 512) });
      };
    }
  }
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    execute(source, runTests, true);
    window.setTimeout(() => {
      if (finished) return;
      state.error = state.error || {
        name: 'TimeoutError',
        message: 'The script did not finish within 4 seconds.'
      };
      testResults = [];
      finish();
    }, 4000);
  };
  const schedule = () => {
    requestAnimationFrame(start);
    // Hidden tabs pause animation frames; the fallback keeps Run from timing out.
    window.setTimeout(start, 250);
  };
  // Firefox reports empty computed styles until the frame has been laid out.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule, { once: true });
  } else {
    schedule();
  }
})();

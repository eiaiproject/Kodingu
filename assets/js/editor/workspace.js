import { restrictedPreviewMarkup } from '../core/inert-document.js';
import { buildCssDocument, buildPreviewDocument, escapeHtml, icon, toast } from '../core/app.js';
import { cssValue, evaluateProbe, textContrast, textOf } from '../data/data-helpers.js';
import { isEditorComposing, wireEditorHistory } from './editor-history.js';
import { preflightError, runJavaScriptLesson } from './js-runner.js';

export function renderScriptError(mount, error) {
  if (!mount) return;
  mount.hidden = !error;
  if (!error) {
    mount.textContent = '';
    return;
  }
  const label = error.name === 'AssessmentError' ? 'Check interrupted' : 'Script error';
  mount.textContent = `${label}: ${error.message}`;
}

function setCheckGuidance(text) {
  const guidance = document.querySelector('[data-check-guidance]');
  if (guidance) guidance.textContent = text;
}

export function renderChecks(results, error, details = []) {
  const items = document.querySelectorAll('.check-item');
  results.forEach((pass, index) => {
    const item = items[index];
    if (!item) return;
    item.classList.toggle('is-pass', pass);
    item.classList.toggle('is-fail', !pass && !error);
    const iconMount = item.querySelector('.check-icon');
    const stateMount = item.querySelector('.check-state');
    const resultIcon = icon(pass ? 'CircleCheck' : 'CircleX', { size: 16 });
    const resultLabel = pass ? 'Pass' : 'Needs work';
    if (iconMount) iconMount.innerHTML = error ? '<span class="check-pending"></span>' : resultIcon;
    if (stateMount) stateMount.textContent = error ? 'Interrupted' : resultLabel;
    const observation = item.querySelector('[data-check-observation]');
    if (observation) observation.textContent = !error && !pass && details[index] ? ' ' + details[index] : '';
  });
  const summary = document.querySelector('#checks-summary');
  if (summary && error) {
    summary.textContent = 'Check interrupted. Try again after reviewing the error.';
    setCheckGuidance(error.name === 'AssessmentError'
      ? 'Choose Check code to retry. If the interruption repeats, save your draft before reloading.'
      : 'Fix the error, then choose Check code again.');
  } else if (summary) {
    const passed = results.filter(Boolean).length;
    const allPassed = passed === results.length;
    summary.textContent = allPassed
      ? `All ${results.length} passed`
      : `${passed} of ${results.length} passed`;
    setCheckGuidance(allPassed
      ? 'All checks passed. Review the remaining criteria, then finish.'
      : 'Read each check below, then compare the code with the requirements and the hint.');
  }
}

export function resetChecks(stale = false) {
  document.querySelectorAll('.check-item').forEach((item) => {
    item.classList.remove('is-pass', 'is-fail');
    const iconMount = item.querySelector('.check-icon');
    const stateMount = item.querySelector('.check-state');
    if (iconMount) iconMount.innerHTML = '<span class="check-pending"></span>';
    if (stateMount) stateMount.textContent = stale ? 'Stale' : 'Not run';
    const observation = item.querySelector('[data-check-observation]');
    if (observation) observation.textContent = '';
  });
  const summary = document.querySelector('#checks-summary');
  if (summary) summary.textContent = stale ? 'Code changed. Check again.' : 'Not run';
  setCheckGuidance(stale
    ? 'Code changed. Check again to test the current draft.'
    : 'Choose Check code to test this draft.');
}

async function loadHtmlDocument(html, signal, width = 1024) {
  const frame = document.createElement('iframe');
  // Off-screen instead of hidden: a display:none frame has no layout boxes,
  // which would make the layout() check report a zero width.
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.position = 'fixed';
  frame.style.left = '-10000px';
  frame.style.top = '0';
  frame.style.border = '0';
  frame.style.width = `${width}px`;
  frame.style.height = '768px';
  // Same-origin access is needed to query the document; scripts stay disabled.
  frame.sandbox = 'allow-same-origin';
  try {
    await loadFrame(frame, String(html ?? ''), signal, () => document.body.append(frame));
    // The browser has already enforced the meta CSP. Do not count the
    // engine-injected policy as an authored HTML assessment element.
    const policy = frame.contentDocument.head.firstElementChild;
    if (policy?.matches('[data-kodingu-preview-policy]')) policy.remove();
    return frame;
  } catch (error) {
    frame.remove();
    throw error;
  }
}

// A load owns its listeners and deadline; cancellation settles the promise
// even when the browser never emits load.
function loadFrame(frame, html, signal, attach) {
  return new Promise((resolve, reject) => {
    let timer;
    const finish = (error) => {
      window.clearTimeout(timer);
      frame.removeEventListener('load', loaded);
      signal?.removeEventListener('abort', cancelled);
      if (error) {
        // Stop the obsolete visible document's pending navigation as well as
        // the wait. Assessment frames are removed by their owner.
        if (!attach && frame.isConnected) frame.srcdoc = '';
        reject(error);
      } else resolve();
    };
    const loaded = () => finish();
    const cancelled = () => finish(new DOMException('Execution cancelled.', 'AbortError'));
    if (signal?.aborted) {
      cancelled();
      return;
    }
    frame.addEventListener('load', loaded, { once: true });
    signal?.addEventListener('abort', cancelled, { once: true });
    timer = window.setTimeout(() => finish(assessmentError('The preview or assessment document could not load. Try again.')), 4000);
    try {
      frame.srcdoc = attach || frame.isConnected ? restrictedPreviewMarkup(html) : html;
      attach?.();
      if (!frame.isConnected) finish();
    } catch (error) {
      finish(error);
    }
  });
}

function assessmentError(message) {
  const error = new Error(message);
  error.name = 'AssessmentError';
  return error;
}

function evidenceDetail(test, context) {
  const evidence = test.evidence;
  if (!evidence) return '';
  try {
    if (evidence.kind === 'css') {
      const actual = cssValue(context.css, evidence.selector, evidence.property, evidence.media) || 'missing';
      return `Declared ${evidence.property}: ${actual}; expected ${evidence.expected}.`;
    }
    if (evidence.kind === 'cssIncludes') {
      const actual = cssValue(context.css, evidence.selector, evidence.property, evidence.media) || 'missing';
      return `Declared ${evidence.property}: ${actual}; expected it to include ${evidence.expected}.`;
    }
    if (evidence.kind === 'text') {
      return `Found ${JSON.stringify(textOf(context.doc, evidence.selector))}; expected ${JSON.stringify(evidence.expected)}.`;
    }
    if (evidence.kind === 'texts') {
      const actual = Array.from(context.doc.querySelectorAll(evidence.selector)).map((node) => node.textContent.trim());
      return `Found ${JSON.stringify(actual)}; expected ${JSON.stringify(evidence.expected)}.`;
    }
    if (evidence.kind === 'count') {
      return `Found ${context.doc.querySelectorAll(evidence.selector).length}; expected ${evidence.expected}.`;
    }
    if (evidence.kind === 'exists') {
      return `No element matches ${evidence.selector}.`;
    }
    if (evidence.kind === 'attr' || evidence.kind === 'attrIncludes' || evidence.kind === 'attrStarts') {
      const actual = context.doc.querySelector(evidence.selector)?.getAttribute(evidence.name);
      let expected = evidence.expected;
      if (evidence.kind === 'attrIncludes') expected = `to include ${expected}`;
      if (evidence.kind === 'attrStarts') expected = `to start with ${expected}`;
      return `Found ${JSON.stringify(actual ?? null)}; expected ${expected}.`;
    }
  } catch {
    return '';
  }
  return '';
}

function inspection(frame) {
  const doc = frame.contentDocument;
  const renderedElement = (selector) => doc.querySelector(selector);
  return {
    doc,
    computed: (selector, pseudo) => {
      const element = renderedElement(selector);
      if (!element) return null;
      return frame.contentWindow.getComputedStyle(element, pseudo);
    },
    contrast: (selector) => textContrast(renderedElement(selector)),
    layout: (selector) => {
      const box = renderedElement(selector)?.getBoundingClientRect();
      return box ? { width: box.width, height: box.height, x: box.x, y: box.y } : null;
    }
  };
}

async function runDomChecks(language, preview, tests, raw, signal) {
  const frames = new Map();
  const widths = new Set([1024, ...(language === 'css' ? tests.flatMap((test) => test.widths || []) : [])]);
  const css = language === 'css' ? raw : '';
  try {
    const ready = await Promise.allSettled([...widths].map(async (width) => {
      const frame = await loadHtmlDocument(language === 'css' ? buildCssDocument(css, preview) : raw, signal, width);
      frames.set(width, frame);
      if (!frame.contentDocument) throw assessmentError('The assessment document is unavailable.');
    }));
    const failedFrame = ready.find((result) => result.status === 'rejected');
    if (failedFrame) throw failedFrame.reason;
    const at = (width) => inspection(frames.get(width));
    const context = { ...at(1024), raw, css, at };
    const details = [];
    const results = tests.map((test, index) => {
      const result = test.run ? test.run(context) : evaluateProbe(test.probe, context);
      if (typeof result !== 'boolean') {
        throw assessmentError('An assessment check returned an invalid result.');
      }
      if (!result) {
        const detail = test.observe ? test.observe(context) : evidenceDetail(test, context);
        if (typeof detail !== 'string') throw assessmentError('An assessment observation was invalid.');
        details[index] = detail.trim().slice(0, 240);
      }
      return result;
    });
    return { error: null, results, details };
  } finally {
    frames.forEach((frame) => frame.remove());
  }
}

export async function runChecks({ language, preview, tests, raw, signal }) {
  const interrupted = (error) => ({ error, results: tests.map(() => false) });
  if (signal?.aborted) return interrupted(new DOMException('Execution cancelled.', 'AbortError'));
  if (!tests.length) return interrupted(assessmentError('There are no checks available for this exercise.'));
  if (language === 'js') return runJavaScriptChecks({ preview, tests, raw, signal });
  try {
    return await runDomChecks(language, preview, tests, raw, signal);
  } catch (error) {
    return interrupted(error?.name === 'AssessmentError' ? error : assessmentError('An assessment check could not finish.'));
  }
}

async function runJavaScriptChecks({ preview, tests, raw, signal }) {
  const interrupted = (error) => ({ error, results: tests.map(() => false) });
  const probes = tests.flatMap((test) => typeof test.preflight === 'string' ? [test.preflight] : []);
  const preflightSource = [String(raw || ''), ...probes].join('\n;\n');
  const error = await preflightError(preflightSource, signal);
  if (error) return interrupted(error);
  const runs = [];
  // Fresh contexts preserve test independence; cap concurrent DOM frames.
  for (let offset = 0; offset < tests.length; offset += 3) {
    if (signal?.aborted) return interrupted(new DOMException('Execution cancelled.', 'AbortError'));
    runs.push(...await Promise.all(tests.slice(offset, offset + 3).map((test) =>
      runJavaScriptLesson(raw, preview, [test], { preflight: false, signal }))));
    const failure = runs.find((run) => run.error);
    if (failure) return interrupted(failure.error);
  }
  const failedRun = runs.find((run) => run.error);
  if (failedRun) return interrupted(failedRun.error);
  return { error: null, results: runs.map((run) => run.results[0] === true) };
}

function checkItemsMarkup(tests) {
  return tests
    .map(
      (test, index) => `
        <li class="check-item" data-check="${index}">
          <span class="check-icon"><span class="check-pending"></span></span>
          <span>${escapeHtml(test.label)}<span data-check-observation></span></span>
          <span class="check-state">Not run</span>
        </li>
      `
    )
    .join('');
}

function workspaceTaskMarkup(task) {
  if (!task) return '';
  const prompt = task.prompt ? `<p>${escapeHtml(task.prompt)}</p>` : '';
  const items = (task.requirements || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const requirements = items ? `<ul class="requirements">${items}</ul>` : '';
  return `
    <details class="ws-task">
      <summary>Task and requirements</summary>
      ${prompt}
      ${requirements}
    </details>`;
}

/**
 * Shared workspace markup for the lesson, challenge, and project pages.
 * Keep the ids in sync with mountWorkspace(), which wires them by id.
 */
export function workspaceMarkup({
  file = 'index.html',
  editorLabel = 'Your HTML',
  editorId = 'editor-code',
  frameId = 'editor-frame',
  errorId = 'script-error',
  runId = 'run-code',
  checkId = 'check-code',
  resetId = 'reset-code',
  value = '',
  tests = [],
  task = null,
  frameTitle = 'Preview of your page',
  frameSandbox = '',
  frameAllow = '',
  showChecks = true,
  showCheck = true,
  allowResetRecovery = true,
  downloadMarkup = '',
  previewNote = '',
  actionNote = 'Ctrl+Enter runs. Ctrl+Shift+Enter checks.'
}) {
  const panelId = (name) => `${editorId}-panel-${name}`;
  const tabId = (name) => `${editorId}-tab-${name}`;
  const titleId = (name) => `${editorId}-title-${name}`;
  return `
    <div class="workspace" data-workspace data-ws-panel="code" data-file="${escapeHtml(file)}">
      <div class="ws-tabs" role="tablist" aria-label="Workspace panels">
        <button class="ws-tab" id="${tabId('code')}" type="button" role="tab" data-ws-tab="code" aria-selected="true" aria-controls="${panelId('code')}" tabindex="0">Code</button>
        <button class="ws-tab" id="${tabId('preview')}" type="button" role="tab" data-ws-tab="preview" aria-selected="false" aria-controls="${panelId('preview')}" tabindex="-1">Preview</button>
        ${showChecks ? `<button class="ws-tab" id="${tabId('checks')}" type="button" role="tab" data-ws-tab="checks" aria-selected="false" aria-controls="${panelId('checks')}" tabindex="-1">Checks</button>` : ''}
      </div>
      ${workspaceTaskMarkup(task)}

      <div class="ws-body">
        <section class="ws-pane ws-editor" id="${panelId('code')}" aria-labelledby="${titleId('code')}" data-ws-title="${titleId('code')}" data-ws-panel="code">
          <div class="ws-pane-head">
            <span class="editor-file" id="${titleId('code')}"><span class="sr-only">Code editor: </span>${escapeHtml(file)}</span>
            <span class="save-status" data-save-status data-state="idle">Draft saves automatically</span>
            <span class="sr-only" data-save-announcer role="status"></span>
            <div class="save-recovery" data-save-recovery hidden>
              <button class="button button-secondary button-small" type="button" data-retry-save>Retry save</button>
              <button class="button button-secondary button-small" type="button" data-download-draft>Download code</button>
            </div>
            <details class="editor-menu">
              <summary>More ${icon('ChevronDown', { size: 14 })}</summary>
              <div class="editor-menu-list">
                <button class="button button-quiet button-small" type="button" data-editor-undo disabled>Undo</button>
                <button class="button button-quiet button-small" type="button" data-editor-redo disabled>Redo</button>
                <button class="button button-quiet button-small" id="${resetId}" type="button">Reset code</button>
                <button class="button button-quiet button-small" type="button" data-download-draft>Download code</button>
                <p class="menu-note">${allowResetRecovery
                  ? 'Reset returns the starter and clears this draft. You can restore your code until you edit, reset again, or leave the page.'
                  : 'Reset returns the starter and clears this draft. It cannot be undone.'}</p>
                <label class="editor-size-row" for="${editorId}-size">Text size
                  <span class="select-control">
                    <select id="${editorId}-size" data-editor-size-select aria-label="Editor text size">
                      <option value="small">Small</option>
                      <option value="normal" selected>Normal</option>
                      <option value="large">Large</option>
                    </select>
                    ${icon('ChevronDown', { size: 14 })}
                  </span>
                </label>
                <details class="shortcuts">
                  <summary>Keyboard shortcuts</summary>
                  <p class="menu-note">On Mac, press Command in place of Ctrl.</p>
                  <ul>
                    <li><kbd>Ctrl</kbd> + <kbd>Enter</kbd> Run the preview</li>
                    ${showCheck ? '<li><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Enter</kbd> Check the code</li>' : ''}
                    <li><kbd>Ctrl</kbd> + <kbd>]</kbd> Indent the selection</li>
                    <li><kbd>Ctrl</kbd> + <kbd>[</kbd> Outdent the selection</li>
                    <li><kbd>Ctrl</kbd> + <kbd>Z</kbd> Undo</li>
                    <li><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> Redo</li>
                    <li><kbd>Tab</kbd> moves to the next control</li>
                  </ul>
                </details>
              </div>
            </details>
          </div>
          ${allowResetRecovery ? `<div class="reset-recovery" data-reset-recovery hidden>
            <p>Your previous code is still available.</p>
            <div class="reset-recovery-actions">
              <button class="button button-secondary button-small" type="button" data-reset-restore>Restore code</button>
              <button class="button button-quiet button-small" type="button" data-reset-dismiss>Dismiss</button>
            </div>
          </div>` : ''}
          <div class="editor-shell">
            <div class="editor-gutter" data-editor-gutter aria-hidden="true"></div>
            <label class="sr-only" for="${editorId}">${escapeHtml(editorLabel)}</label>
            <span class="sr-only" id="${editorId}-keyboard-help">Tab moves to the next control. Control or Command plus Enter runs the preview.${showCheck ? ' Add Shift to check the code.' : ''} Keyboard shortcuts are listed in More.</span>
            <textarea class="editor-code" id="${editorId}" aria-describedby="${editorId}-keyboard-help" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off">${escapeHtml(value)}</textarea>
          </div>
          <output class="editor-error" id="${errorId}" hidden></output>
        </section>

        <section class="ws-pane ws-preview" id="${panelId('preview')}" aria-labelledby="${titleId('preview')}" data-ws-title="${titleId('preview')}" data-ws-panel="preview">
          <div class="ws-pane-head">
            <span class="ws-pane-title" id="${titleId('preview')}" tabindex="-1">Preview</span>
            <span class="preview-status" role="status" data-preview-status data-state="idle">Not run</span>
            <div class="preview-tools">
              <label class="split-control">Split
                <span class="select-control select-control-compact">
                  <select data-split-select aria-label="Workspace split">
                    <option value="equal">Equal</option>
                    <option value="code">More code</option>
                    <option value="preview">More preview</option>
                  </select>
                  ${icon('ChevronDown', { size: 14 })}
                </span>
              </label>
              <label class="preview-width">Width
                <span class="select-control select-control-compact">
                  <select data-preview-width aria-label="Preview viewport width">
                    <option value="full">Fit</option>
                    <option value="375">375 px</option>
                    <option value="768">768 px</option>
                    <option value="1024">1024 px</option>
                  </select>
                  ${icon('ChevronDown', { size: 14 })}
                </span>
              </label>
              <button class="ws-tool" type="button" data-preview-refresh title="Run the preview again">${icon('RotateCw', { size: 14 })} <span>Run</span></button>
              <button class="ws-tool" type="button" data-preview-hide>Hide</button>
              <button class="ws-tool" type="button" data-preview-expand aria-pressed="false" title="Show the preview across the workspace">${icon('Maximize2', { size: 14 })} <span>Expand</span></button>
            </div>
          </div>
          ${previewNote ? `<p class="preview-note">${escapeHtml(previewNote)}</p>` : ''}
          <output class="editor-error" data-preview-error hidden></output>
          <details class="preview-note" data-run-console hidden><summary>Console output</summary><pre data-console-lines></pre></details>
          <div class="preview-stage" data-preview-stage role="region" aria-label="Preview viewport">
            <div class="preview-viewport" data-preview-viewport data-width="full">
              <iframe id="${frameId}" title="${escapeHtml(frameTitle)}" sandbox="${frameSandbox}" ${frameAllow ? `allow="${escapeHtml(frameAllow)}"` : ''}></iframe>
            </div>
            <p class="preview-empty" data-preview-empty>Run to see your page here.</p>
          </div>
        </section>

        ${showChecks ? `
        <section class="ws-pane ws-checks" id="${panelId('checks')}" aria-labelledby="${titleId('checks')}" data-ws-title="${titleId('checks')}" data-ws-panel="checks">
          <div class="checks-head"><span class="ws-pane-title" id="${titleId('checks')}" tabindex="-1">Checks</span><span id="checks-summary" role="status" aria-live="polite" aria-atomic="true">Not run</span></div>
          <p class="checks-guidance" data-check-guidance>Choose Check code to test this draft.</p>
          <output class="editor-error" data-check-error hidden></output>
          <button class="button button-secondary button-small check-retry" type="button" data-check-retry hidden>Try check again</button>
          <ul id="test-list">${checkItemsMarkup(tests)}</ul>
        </section>` : ''}
      </div>

      <div class="workspace-actions">
        <div class="workspace-actions-primary">
          <button class="button button-secondary" id="${runId}" type="button" aria-keyshortcuts="Control+Enter Meta+Enter">
            ${icon('Play', { size: 15 })} Run
          </button>
          ${showCheck ? `<button class="button button-primary" id="${checkId}" type="button" aria-keyshortcuts="Control+Shift+Enter Meta+Shift+Enter">
            ${icon('Check', { size: 15 })} Check code
          </button>` : ''}
        </div>
        <p class="workspace-action-note">${escapeHtml(actionNote)}</p>
        <div class="workspace-actions-secondary">
          <button class="button button-quiet button-small ws-return" type="button" data-return-to-code>Return to code</button>
          <button class="button button-secondary button-small" type="button" data-preview-show hidden>Show preview</button>
          ${downloadMarkup}
        </div>
      </div>
    </div>
  `;
}

export function createPreviewRunner({ editor, frame, build, onBuild, onStatus, isEmpty }) {
  let sequence = 0;
  let renderedValue = null;
  let pending = false;
  let disposed = false;
  let active = null;

  const runPreview = async () => {
    if (disposed) return null;
    if (!editor || !frame || !('srcdoc' in frame)) {
      onStatus?.('unavailable');
      return null;
    }
    active?.abort();
    const controller = new AbortController();
    active = controller;
    const request = ++sequence;
    const value = editor.value;
    pending = true;
    onStatus?.('running');
    try {
      const result = await build(value, controller.signal);
      // Latest request wins; an older promise cannot overwrite a newer preview.
      if (disposed || request !== sequence) return null;
      const error = typeof result === 'string' ? null : result.error;
      if (error) {
        onBuild?.(result);
        onStatus?.('error', error, renderedValue !== null);
        return result;
      }
      renderedValue = null;
      await loadFrame(frame, typeof result === 'string' ? result : result.html, controller.signal);
      if (disposed || request !== sequence) return null;
      if (typeof result !== 'string') onBuild?.(result);
      renderedValue = value;
      onStatus?.(isEmpty?.(value) ? 'empty' : 'current');
      return result;
    } catch (error) {
      if (disposed || request !== sequence) return null;
      onStatus?.('error', error, renderedValue !== null);
      return null;
    } finally {
      if (request === sequence) {
        pending = false;
        active = null;
      }
    }
  };

  const markStale = () => {
    if (pending) {
      sequence += 1;
      active?.abort();
      active = null;
      pending = false;
      onStatus?.('stale');
    } else if (renderedValue !== null && editor?.value !== renderedValue) {
      onStatus?.('stale');
    }
  };

  const dispose = () => {
    disposed = true;
    sequence += 1;
    active?.abort();
    active = null;
  };

  const cancel = () => {
    if (pending) markStale();
  };
  return { runPreview, markStale, cancel, dispose };
}

function createDraftStore({ editor, draftKey, onSaveStatus }) {
  let saveTimer;
  let savedValue = editor?.value;
  let savedState = 'idle';
  let resetPending = false;
  let storedValue;
  try {
    storedValue = draftKey ? localStorage.getItem(draftKey) : null;
    if (storedValue !== null) savedState = 'saved';
  } catch {
    savedState = 'unavailable';
  }

  const saveDraft = () => {
    if (!draftKey || !editor) return true;
    if (resetPending && editor.value === savedValue) return clearDraft();
    let current;
    try {
      current = localStorage.getItem(draftKey);
    } catch {
      onSaveStatus?.('unavailable');
      return false;
    }
    try {
      // A failed initial read is not evidence of a conflicting saved draft.
      // Adopt only an empty slot or the exact current source; never overwrite
      // an unknown nonempty revision.
      if (storedValue === undefined && (current === null || current === editor.value)) {
        storedValue = current;
        savedState = current === null ? 'idle' : 'saved';
      }
      if (current !== storedValue && current !== editor.value) {
        onSaveStatus?.('conflict');
        return false;
      }
      if (!resetPending && editor.value === savedValue && storedValue !== undefined &&
          (current === editor.value || (current === null && savedState === 'idle'))) {
        onSaveStatus?.(savedState);
        return savedState !== 'unavailable';
      }
      localStorage.setItem(draftKey, editor.value);
      storedValue = editor.value;
      savedValue = editor.value;
      savedState = 'saved';
      resetPending = false;
      onSaveStatus?.(savedState);
      return true;
    } catch {
      onSaveStatus?.('error');
      return false;
    }
  };

  const clearDraft = () => {
    if (!draftKey) return;
    savedValue = editor?.value;
    try {
      const current = localStorage.getItem(draftKey);
      if (storedValue === undefined && current === null) storedValue = null;
      if (current !== storedValue && current !== null) {
        resetPending = true;
        onSaveStatus?.('conflict');
        return false;
      }
      localStorage.removeItem(draftKey);
      storedValue = null;
      savedState = 'idle';
      resetPending = false;
      onSaveStatus?.(savedState);
      return true;
    } catch {
      resetPending = true;
      onSaveStatus?.('error');
      return false;
    }
  };

  const cancelSave = () => window.clearTimeout(saveTimer);
  const flushDraft = () => {
    cancelSave();
    return saveDraft();
  };
  const scheduleSave = () => {
    cancelSave();
    onSaveStatus?.('saving');
    saveTimer = window.setTimeout(saveDraft, 400);
  };

  return { saveDraft, clearDraft, cancelSave, flushDraft, scheduleSave };
}

function createCheckRunner({
  editor,
  language,
  preview,
  tests,
  errorMount,
  beforeCheck,
  onCheck,
  onEdit,
  runPreview,
  saveDraft,
  setCheckPending,
  state
}) {
  const root = editor?.closest('[data-workspace]');
  const checkError = root?.querySelector('[data-check-error]');
  const retryButton = root?.querySelector('[data-check-retry]');
  const setRetryVisible = (visible) => {
    if (!retryButton) return;
    if (!visible && document.activeElement === retryButton) {
      root.querySelector('.ws-checks .ws-pane-title')?.focus({ preventScroll: true });
    }
    retryButton.hidden = !visible;
  };
  let lastCheckedValue = null;
  let checkSequence = 0;
  let checking = false;
  let editedDuringCheck = false;
  let activeCheck = null;
  let disposed = false;

  const checkCode = async () => {
    if (!editor || checking || disposed) return [];
    activeCheck = new AbortController();
    checking = true;
    editedDuringCheck = false;
    const value = editor.value;
    const request = ++checkSequence;
    saveDraft();
    beforeCheck?.();
    resetChecks();
    renderScriptError(checkError, null);
    setRetryVisible(false);
    setCheckPending(true);
    state.testsPassed = false;
    onCheck?.();
    try {
      const { error, results, details } = await runChecks({ language, preview, tests, raw: value, signal: activeCheck.signal });
      // A result is stale if the editor changed or a newer check started.
      if (request !== checkSequence || editedDuringCheck || editor.value !== value) return results;
      renderScriptError(errorMount, error);
      renderScriptError(checkError, error);
      lastCheckedValue = value;
      checking = false;
      state.testsPassed = !error && results.length === tests.length && results.length > 0 && results.every((result) => result === true);
      renderChecks(results, error, details);
      setRetryVisible(Boolean(error));
      if (!error) void runPreview();
      onCheck?.(results);
      if (!error) toast(state.testsPassed ? 'All checks passed.' : 'Some checks need work.');
      return results;
    } catch {
      if (request === checkSequence && !editedDuringCheck) {
        const error = assessmentError('Checks are unavailable. Try Check code again.');
        state.testsPassed = false;
        renderScriptError(checkError, error);
        renderChecks(tests.map(() => false), error);
        setRetryVisible(true);
        onCheck?.();
      }
      return [];
    } finally {
      if (request === checkSequence) {
        checking = false;
        activeCheck = null;
        setCheckPending(false);
      }
    }
  };

  const noteEdit = () => {
    if (checking || (lastCheckedValue !== null && editor.value !== lastCheckedValue)) {
      editedDuringCheck = checking;
      activeCheck?.abort();
      lastCheckedValue = null;
      state.testsPassed = false;
      resetChecks(true);
      onEdit?.();
    }
    renderScriptError(errorMount, null);
    renderScriptError(checkError, null);
  };

  const resetState = () => {
    checkSequence += 1;
    activeCheck?.abort();
    activeCheck = null;
    checking = false;
    setCheckPending(false);
    lastCheckedValue = null;
    state.testsPassed = false;
    resetChecks();
    renderScriptError(errorMount, null);
    renderScriptError(checkError, null);
    setRetryVisible(false);
  };

  const canFinish = () => state.testsPassed === true && !checking && lastCheckedValue === editor?.value;

  return { checkCode, noteEdit, resetState, canFinish, isChecking: () => checking,
    dispose: () => { disposed = true; resetState(); } };
}

function updateCheckPending({ checkButton, runButton, pending }) {
  if (checkButton) {
    if (pending && document.activeElement === checkButton) {
      checkButton.closest('[data-workspace]')?.querySelector('.ws-checks .ws-pane-title')?.focus({ preventScroll: true });
    }
    checkButton.disabled = pending;
    if (pending) checkButton.setAttribute('aria-busy', 'true');
    else checkButton.removeAttribute('aria-busy');
  }
  if (runButton) runButton.disabled = pending;
  const summary = document.querySelector('#checks-summary');
  if (summary && pending) summary.textContent = 'Checking...';
  if (pending) setCheckGuidance('Testing the current draft.');
}

function createResetHandler({
  editor,
  starter,
  resetState,
  cancelSave,
  clearDraft,
  saveDraft,
  editorHistory,
  onReset,
  onRestore,
  refreshEditor,
  runPreview,
  resetMessage,
  resetDetails,
  allowRecovery = true
}) {
  const root = editor?.closest('[data-workspace]');
  const recoveryBar = allowRecovery ? root?.querySelector('[data-reset-recovery]') : null;
  const listeners = new AbortController();
  let recovery = null;

  const hideRecovery = () => {
    recovery = null;
    if (recoveryBar) recoveryBar.hidden = true;
  };

  const reset = () => {
    if (!editor) return;
    const additionalEffects = resetDetails?.();
    const message = [
      'Reset the editor to the starter? Your current code will be replaced.',
      allowRecovery
        ? 'You can restore it until you edit or reset again.'
        : 'This cannot be undone.',
      additionalEffects
    ].filter(Boolean).join(' ');
    if (
      (editor.value !== starter || additionalEffects) &&
      !window.confirm(message)
    ) {
      return;
    }
    const snapshot = editor.value === starter && !additionalEffects ? null : {
      value: editor.value,
      start: editor.selectionStart,
      end: editor.selectionEnd,
      direction: editor.selectionDirection
    };
    hideRecovery();
    resetState();
    cancelSave();
    editor.value = starter;
    editorHistory?.reset();
    refreshEditor?.();
    clearDraft();
    const menu = editor.closest('.ws-pane')?.querySelector('.editor-menu');
    if (menu) menu.open = false;
    onReset?.();
    void runPreview();
    if (snapshot && recoveryBar) {
      recovery = snapshot;
      recoveryBar.hidden = false;
    }
    toast(snapshot ? 'Editor reset. Previous code can be restored.' : resetMessage);
    editor.focus();
  };

  const restore = () => {
    if (!editor || !recovery) return;
    const snapshot = recovery;
    hideRecovery();
    // Checks and preview state belong to the current source. Never revive a
    // prior pass, and never execute restored learner scripts automatically.
    resetState();
    cancelSave();
    editor.value = snapshot.value;
    editorHistory?.reset();
    editor.setSelectionRange(snapshot.start, snapshot.end, snapshot.direction);
    refreshEditor?.();
    const saved = saveDraft();
    onRestore?.();
    toast(saved
      ? 'Previous code restored. Run and check it again.'
      : 'Previous code restored, but it could not be saved. Download a copy before leaving.');
    editor.focus();
  };

  recoveryBar?.querySelector('[data-reset-restore]')?.addEventListener('click', restore, { signal: listeners.signal });
  recoveryBar?.querySelector('[data-reset-dismiss]')?.addEventListener('click', () => {
    hideRecovery();
    editor?.focus();
  }, { signal: listeners.signal });

  return {
    reset,
    restore,
    noteEdit: () => { if (recovery) hideRecovery(); },
    dispose: () => listeners.abort()
  };
}

const SAVE_LABELS = {
  idle: 'Draft saves automatically',
  unavailable: 'Saved drafts could not be read. Download a copy before leaving.',
  saved: 'Saved on this device',
  saving: 'Saving changes…',
  error: 'Not saved. Copy or download your code before leaving.',
  conflict: 'Another draft may have changed. Download this code before reloading; the saved draft was not overwritten.'
};

const PREVIEW_LABELS = {
  idle: 'Not run',
  running: 'Rendering…',
  current: 'Up to date',
  empty: 'Up to date · empty page',
  stale: 'Edited, run again',
  error: 'Preview failed',
  unavailable: 'Preview unavailable. Check code or download your source.'
};

function previewErrorText(error) {
  if (!error?.message) return '';
  if (!Number.isInteger(error.line)) return error.message;
  const column = error.column ? `, column ${error.column}` : '';
  return `${error.message} (line ${error.line}${column})`;
}

function previewStatusLabel(state, measured, hasPreviousOutput) {
  let label = PREVIEW_LABELS[state] || PREVIEW_LABELS.idle;
  if (state === 'error' && hasPreviousOutput) label += ' · showing previous output';
  return state === 'current' && measured ? `${measured} px · up to date` : label;
}

function wireWorkspaceShell({ editor, reset, checkCode, runPreview, saveDraft, onSaveStatus, onSizeChange }) {
  const listeners = new AbortController();
  const listenerOptions = { signal: listeners.signal };
  const root = editor?.closest('[data-workspace]');
  const saveStatus = root?.querySelector('[data-save-status]');
  const saveAnnouncer = root?.querySelector('[data-save-announcer]');
  const menu = root?.querySelector('.editor-menu');
  const saveRecovery = root?.querySelector('[data-save-recovery]');
  root?.querySelector('[data-retry-save]')?.addEventListener('click', () => {
    if (saveDraft()) editor.focus();
  }, listenerOptions);
  root?.querySelectorAll('[data-download-draft]').forEach((button) => {
    button.addEventListener('click', () => {
      const filename = (root.dataset.file || 'kodingu-code.txt').replace(/[^\w.-]+/g, '-');
      const url = URL.createObjectURL(new Blob([editor.value], { type: 'text/plain' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      root.append(link);
      link.click();
      link.remove();
      const menu = button.closest('.editor-menu');
      if (menu) {
        menu.removeAttribute('open');
        menu.querySelector('summary')?.focus();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(`Downloaded ${filename}.`);
    }, listenerOptions);
  });
  menu?.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.stopPropagation();
    event.preventDefault();
    const nested = event.target.closest('.shortcuts[open]');
    if (nested) {
      nested.open = false;
      nested.querySelector('summary')?.focus();
      return;
    }
    menu.open = false;
    menu.querySelector('summary').focus();
  }, listenerOptions);
  const closeMenuOnOutside = (event) => {
    if (!menu?.open || menu.contains(event.target)) return;
    if (menu.contains(document.activeElement)) menu.querySelector('summary')?.focus();
    menu.open = false;
  };
  document.addEventListener('pointerdown', closeMenuOnOutside, listenerOptions);
  document.addEventListener('focusin', (event) => {
    if (menu?.open && !menu.contains(event.target)) menu.open = false;
  }, listenerOptions);
  const previewError = root?.querySelector('[data-preview-error]');
  const consolePanel = root?.querySelector('[data-run-console]');
  const consoleLines = root?.querySelector('[data-console-lines]');
  const showConsole = (result) => {
    if (!consolePanel || !consoleLines) return;
    const logs = result?.logs || [];
    const lines = logs.map((entry) => '[' + entry.level + '] ' + entry.text);
    if (result?.droppedLogs) lines.push('Additional entries omitted: ' + result.droppedLogs);
    consoleLines.textContent = lines.join('\n');
    consolePanel.hidden = !lines.length;
  };
  const previewStatus = root?.querySelector('[data-preview-status]');
  const viewport = root?.querySelector('[data-preview-viewport]');
  const previewStage = root?.querySelector('[data-preview-stage]');
  const widthSelect = root?.querySelector('[data-preview-width]');
  const expandButton = root?.querySelector('[data-preview-expand]');
  const refreshButton = root?.querySelector('[data-preview-refresh]');
  const hideButton = root?.querySelector('[data-preview-hide]');
  const showButton = root?.querySelector('[data-preview-show]');
  const previewEmpty = root?.querySelector('[data-preview-empty]');
  const splitSelect = root?.querySelector('[data-split-select]');
  const sizeSelect = root?.querySelector('[data-editor-size-select]');
  const tabs = [...(root?.querySelectorAll('[data-ws-tab]') || [])];
  const panels = [...(root?.querySelectorAll('.ws-pane') || [])];
  const smallWorkspace = matchMedia('(max-width: 900px)');
  const syncPanelRoles = () => {
    tabs.forEach((tab, index) => {
      const panel = panels[index];
      if (smallWorkspace.matches) {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
      } else {
        panel.removeAttribute('role');
        panel.setAttribute('aria-labelledby', panel.dataset.wsTitle);
      }
    });
  };
  syncPanelRoles();
  let lastWorkspaceFocus = null;
  document.addEventListener('focusin', (event) => {
    lastWorkspaceFocus = root?.contains(event.target) ? event.target : null;
  }, listenerOptions);
  smallWorkspace.addEventListener('change', () => {
    syncPanelRoles();
    const active = document.activeElement;
    const fallbackFocus = active === document.body ? lastWorkspaceFocus : null;
    const previous = root?.contains(active) ? active : fallbackFocus;
    if (!previous) return;
    if (smallWorkspace.matches) {
      const pane = previous.closest('.ws-pane');
      if (pane) {
        setPanel(pane.dataset.wsPanel);
        if (!previous.getClientRects().length || document.activeElement === document.body) {
          tabs.find((tab) => tab.dataset.wsTab === pane.dataset.wsPanel)?.focus();
        }
      } else if (!previous.getClientRects().length) {
        tabs.find((tab) => tab.dataset.wsTab === root.dataset.wsPanel)?.focus();
      }
    } else if (previous.matches('[data-ws-tab]')) {
      const pane = panels.find((panel) => panel.dataset.wsPanel === previous.dataset.wsTab);
      const target = pane?.querySelector('textarea, .ws-pane-title');
      if (target?.getClientRects().length) target.focus();
      else root.querySelector('[data-preview-show]:not([hidden])')?.focus();
    }
  }, listenerOptions);

  const setSaveState = (state) => {
    if (!saveStatus) return;
    saveStatus.dataset.state = state;
    saveStatus.textContent = SAVE_LABELS[state] || SAVE_LABELS.saved;
    const failed = state === 'error' || state === 'unavailable' || state === 'conflict';
    if (saveRecovery) {
      if (!failed && saveRecovery.contains(document.activeElement)) editor.focus({ preventScroll: true });
      saveRecovery.hidden = !failed;
    }
    if (saveAnnouncer && saveAnnouncer.textContent !== (failed ? SAVE_LABELS[state] : '')) {
      saveAnnouncer.textContent = failed ? SAVE_LABELS[state] : '';
    }
    onSaveStatus?.(state);
  };

  const setPreviewState = (state, error, hasPreviousOutput = false) => {
    if (state === 'running' || state === 'stale') showConsole(null);
    if (previewError) {
      previewError.hidden = !error;
      previewError.textContent = previewErrorText(error);
    }
    if (previewEmpty) {
      previewEmpty.hidden = state !== 'idle' || Boolean(root?.querySelector('iframe')?.srcdoc);
    }
    if (previewStatus) {
      previewStatus.dataset.state = state;
      const measured = viewport ? Math.round(viewport.getBoundingClientRect().width) : 0;
      const message = previewStatusLabel(state, measured, hasPreviousOutput);
      if (previewStatus.textContent !== message) previewStatus.textContent = message;
    }
  };

  const setPanel = (name) => {
    if (!root) return;
    const moveFocus = document.activeElement?.closest('.ws-pane') && smallWorkspace.matches;
    root.dataset.wsPanel = name;
    tabs.forEach((tab) => {
      const active = tab.dataset.wsTab === name;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && moveFocus && !document.activeElement?.getClientRects().length) tab.focus();
      if (active) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  };

  root?.querySelector('[data-return-to-code]')?.addEventListener('click', () => {
    setPanel('code');
    tabs[0]?.focus();
  }, listenerOptions);

  const showResult = (name) => {
    setPanel(name);
    if (!smallWorkspace.matches) return;
    const heading = root?.querySelector(`.ws-pane[data-ws-panel="${name}"] .ws-pane-title`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      tab.focus({ preventScroll: true });
      setPanel(tab.dataset.wsTab);
    }, listenerOptions);
    tab.addEventListener('keydown', (event) => {
      const step = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
      if (!step && event.key !== 'Home' && event.key !== 'End') return;
      event.preventDefault();
      let next;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else next = (index + step + tabs.length) % tabs.length;
      tabs[next].focus();
      setPanel(tabs[next].dataset.wsTab);
    }, listenerOptions);
  });

  const updateViewport = () => {
    if (!viewport || !widthSelect) return;
    const value = widthSelect.value;
    viewport.dataset.width = value;
    viewport.style.setProperty('--preview-frame-width', value === 'full' ? '100%' : `${value}px`);
    const measured = Math.round(viewport.getBoundingClientRect().width);
    if (measured && previewStage) {
      if (measured > previewStage.clientWidth) previewStage.tabIndex = 0;
      else previewStage.removeAttribute('tabindex');
    }
    if (measured && previewStatus?.dataset.state === 'current') {
      const message = `${measured} px · up to date`;
      if (previewStatus.textContent !== message) previewStatus.textContent = message;
    }
  };

  const splitPreference = 'kodingu.ui.split';
  const sizePreference = 'kodingu.ui.editorSize';
  const applySplit = (value) => {
    const valid = ['equal', 'code', 'preview'].includes(value) ? value : 'equal';
    if (!root) return;
    if (valid === 'equal') delete root.dataset.split;
    else root.dataset.split = valid;
    if (splitSelect) splitSelect.value = valid;
  };
  const applyEditorSize = (value) => {
    const valid = ['small', 'normal', 'large'].includes(value) ? value : 'normal';
    if (!root) return;
    if (valid === 'normal') delete root.dataset.editorSize;
    else root.dataset.editorSize = valid;
    if (sizeSelect) sizeSelect.value = valid;
  };
  try {
    applySplit(localStorage.getItem(splitPreference));
  } catch {
    applySplit('equal');
  }
  try {
    applyEditorSize(localStorage.getItem(sizePreference));
  } catch {
    applyEditorSize('normal');
  }
  splitSelect?.addEventListener('change', () => {
    applySplit(splitSelect.value);
    try {
      localStorage.setItem(splitPreference, splitSelect.value);
    } catch {
      // The selected layout still applies for this visit.
    }
  }, listenerOptions);
  sizeSelect?.addEventListener('change', () => {
    applyEditorSize(sizeSelect.value);
    try {
      localStorage.setItem(sizePreference, sizeSelect.value);
    } catch {
      // The selected size still applies for this visit.
    }
    onSizeChange?.();
  }, listenerOptions);

  const widthPreference = 'kodingu.ui.previewWidth';
  try {
    const stored = localStorage.getItem(widthPreference);
    if ([...widthSelect.options].some(({ value }) => value === stored)) widthSelect.value = stored;
  } catch {
    // Fit remains selected when storage is unavailable.
  }
  widthSelect?.addEventListener('change', () => {
    updateViewport();
    try {
      localStorage.setItem(widthPreference, widthSelect.value);
    } catch {
      // The current viewport still uses the selection.
    }
  }, listenerOptions);
  const resizeObserver = new ResizeObserver(updateViewport);
  if (viewport) resizeObserver.observe(viewport);
  if (previewStage) resizeObserver.observe(previewStage);

  expandButton?.addEventListener('click', () => {
    if (!root) return;
    const expanded = root.classList.toggle('is-preview-expanded');
    expandButton.setAttribute('aria-pressed', String(expanded));
    const label = expandButton.querySelector('span');
    if (label) label.textContent = expanded ? 'Restore' : 'Expand';
    expandButton.title = expanded ? 'Restore the split view' : 'Show the preview across the workspace';
    if (expanded) setPanel('preview');
  }, listenerOptions);

  hideButton?.addEventListener('click', () => {
    if (root.classList.contains('is-preview-expanded')) expandButton.click();
    root.classList.add('is-preview-hidden');
    showButton.hidden = false;
    showButton.focus();
  }, listenerOptions);
  showButton?.addEventListener('click', () => {
    root.classList.remove('is-preview-hidden');
    showButton.hidden = true;
    hideButton.focus();
  }, listenerOptions);

  refreshButton?.addEventListener('click', () => {
    showResult('preview');
    void runPreview();
  }, listenerOptions);

  const run = () => {
    root?.classList.remove('is-preview-hidden');
    if (showButton) showButton.hidden = true;
    showResult('preview');
    return runPreview();
  };

  const check = async () => {
    showResult('checks');
    return checkCode();
  };

  return {
    root,
    run,
    check,
    reset: () => {
      setPanel('code');
      reset();
    },
    setSaveState,
    setPreviewState,
    showConsole,
    setPanel,
    updateViewport,
    showSplit: () => {
      if (root?.classList.contains('is-preview-expanded')) expandButton?.click();
      if (root?.classList.contains('is-preview-hidden')) showButton?.click();
    },
    dispose: () => {
      resizeObserver.disconnect();
      listeners.abort();
    }
  };
}

function createEditorGutter(editor, root) {
  const gutter = root?.querySelector('[data-editor-gutter]');
  if (!gutter || !editor) return null;
  const listeners = new AbortController();
  let lines = 0;
  let frame = 0;
  const syncScroll = () => { gutter.scrollTop = editor.scrollTop; };
  const render = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    // Count without allocating an array of the whole source. Coalesce
    // frequent native input events into one visual update per frame.
    const value = editor.value;
    let count = 1;
    for (let index = value.indexOf('\n'); index !== -1; index = value.indexOf('\n', index + 1)) count += 1;
    if (count !== lines) {
      lines = count;
      const numbers = [];
      for (let index = 1; index <= count; index += 1) numbers.push(String(index));
      gutter.textContent = numbers.join('\n');
    }
    syncScroll();
  };
  editor.addEventListener('input', () => {
    if (!frame) frame = requestAnimationFrame(render);
  }, { signal: listeners.signal });
  editor.addEventListener('scroll', syncScroll, { signal: listeners.signal });
  render();
  return { render, syncScroll, dispose: () => {
    cancelAnimationFrame(frame);
    listeners.abort();
  } };
}

function wireEditorAssistance(editor, history) {
  const INDENT = '  ';
  const listeners = new AbortController();

  editor.addEventListener('keydown', (event) => {
    if (isEditorComposing(editor, event)) return;

    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const direction = editor.selectionDirection;
    const value = editor.value;

    if ((event.metaKey || event.ctrlKey) && !event.altKey && (event.key === ']' || event.key === '[')) {
      event.preventDefault();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const lineEndRaw = value.indexOf('\n', end);
      const lineEnd = lineEndRaw === -1 ? value.length : lineEndRaw;
      const block = value.slice(lineStart, lineEnd);
      const lines = block.split('\n');
      let firstGain = 0;
      let totalGain = 0;
      let lastLoss = 0;
      const changed = lines.map((line, index) => {
        if (event.key === ']') {
          if (index === 0) firstGain = INDENT.length;
          totalGain += INDENT.length;
          return INDENT + line;
        }
        const removed = /^ {1,2}/.exec(line)?.[0].length ?? 0;
        if (index === 0) firstGain = -removed;
        if (index === lines.length - 1) lastLoss = removed;
        totalGain -= removed;
        return removed ? line.slice(removed) : line;
      }).join('\n');
      if (changed !== block) {
        const nextStart = Math.max(lineStart, start + firstGain);
        const lastStart = value.lastIndexOf('\n', end - 1) + 1;
        const nextEnd = Math.max(nextStart, end + totalGain + Math.max(0, lastLoss - (end - lastStart)));
        history.edit(() => {
          editor.setRangeText(changed, lineStart, lineEnd, 'end');
          editor.setSelectionRange(nextStart, nextEnd, direction);
        });
      }
      return;
    }

    if (event.key === 'Enter' && !event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const line = value.slice(lineStart, start);
      const indent = /^[\t ]*/.exec(line)?.[0] || '';
      const opensBlock = /[{(:]\s*$/.test(line) && !/^\s*[\])}]/.test(value.slice(start));
      const text = `\n${indent}${opensBlock ? INDENT : ''}`;
      event.preventDefault();
      history.edit(() => editor.setRangeText(text, start, end, 'end'));
    }
  }, { signal: listeners.signal });
  return () => listeners.abort();
}

function wireWorkspace({
  editor,
  runButton,
  checkButton,
  shell,
  noteEdit,
  scheduleSave,
  flushDraft,
  markStalePreview
}) {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  editor?.addEventListener('input', () => {
    markStalePreview();
    noteEdit();
    scheduleSave();
  }, options);

  window.addEventListener('pagehide', flushDraft, options);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushDraft();
  }, options);

  editor?.addEventListener('keydown', (event) => {
    if (isEditorComposing(editor, event) || event.altKey || !(event.metaKey || event.ctrlKey) || event.key !== 'Enter') return;
    event.preventDefault();
    if (event.shiftKey && checkButton) void shell.check();
    else void shell.run();
  }, options);

  runButton?.addEventListener('click', () => void shell.run(), options);
  checkButton?.addEventListener('click', () => void shell.check(), options);
  return () => listeners.abort();
}

export function mountWorkspace(options) {
  const {
    editor,
    frame,
    errorMount,
    runButton,
    checkButton,
    resetButton,
    language = 'html',
    preview = '',
    tests = [],
    starter = '',
    draftKey = '',
    build,
    onBuild,
    beforeCheck,
    onCheck,
    onEdit,
    onReset,
    onSaveStatus,
    resetDetails,
    allowResetRecovery = true,
    resetMessage = 'Editor reset to the starter.'
  } = options;

  const state = { testsPassed: false };
  let shell;
  const { runPreview, markStale, cancel: cancelPreview, dispose } = createPreviewRunner({
    editor,
    frame,
    onBuild: (result) => {
      shell?.showConsole(result);
      onBuild?.(result);
    },
    onStatus: (...args) => shell?.setPreviewState(...args),
    isEmpty: !build && language === 'html' ? (value) => !value.trim() : undefined,
    build: build || ((value, signal) => buildPreviewDocument(value, { language, preview, signal }))
  });
  const { saveDraft, clearDraft, cancelSave, flushDraft, scheduleSave } = createDraftStore({
    editor,
    draftKey,
    onSaveStatus: (status) => shell?.setSaveState(status)
  });
  const setCheckPending = (pending) => updateCheckPending({ checkButton, runButton, pending });
  const { checkCode, noteEdit, resetState, canFinish, isChecking, dispose: disposeCheck } = createCheckRunner({
    editor,
    language,
    preview,
    tests,
    errorMount,
    beforeCheck: () => {
      cancelPreview();
      beforeCheck?.();
    },
    onCheck,
    onEdit: () => {
      markStale();
      onEdit?.();
    },
    runPreview,
    saveDraft,
    setCheckPending,
    state
  });
  const editorHistory = editor ? wireEditorHistory(editor) : null;
  let gutter = null;
  const resetHandler = createResetHandler({
    editor,
    editorHistory,
    starter,
    resetState,
    cancelSave,
    clearDraft,
    saveDraft,
    onReset,
    onRestore: () => {
      markStale();
      // The pending reset preview belongs to the starter, not the restored code.
      if (frame && 'srcdoc' in frame) frame.srcdoc = '';
      shell?.setPreviewState('stale');
      onReset?.();
    },
    refreshEditor: () => gutter?.render(),
    runPreview,
    resetMessage,
    resetDetails,
    allowRecovery: allowResetRecovery
  });

  let disposed = false;
  const requestPreview = () => {
    if (disposed || isChecking()) return null;
    saveDraft();
    return runPreview();
  };
  shell = wireWorkspaceShell({
    editor,
    reset: resetHandler.reset,
    checkCode,
    runPreview: requestPreview,
    saveDraft,
    onSaveStatus,
    onSizeChange: () => gutter?.render()
  });
  gutter = createEditorGutter(editor, shell.root);
  let initialSaveState = 'idle';
  try {
    if (draftKey && localStorage.getItem(draftKey) !== null) initialSaveState = 'saved';
  } catch {
    initialSaveState = 'unavailable';
  }
  shell.setSaveState(initialSaveState);

  const detachWorkspace = wireWorkspace({
    editor,
    runButton,
    checkButton,
    shell,
    noteEdit,
    scheduleSave,
    flushDraft,
    markStalePreview: markStale
  });
  const detachEditorAssistance = editor ? wireEditorAssistance(editor, editorHistory) : null;
  const recoveryListeners = new AbortController();
  editor?.addEventListener('input', () => resetHandler.noteEdit(), { signal: recoveryListeners.signal });
  shell.root?.querySelector('[data-check-retry]')?.addEventListener('click', () => { void shell.check(); }, { signal: recoveryListeners.signal });
  shell.updateViewport();

  resetButton?.addEventListener('click', () => shell.reset(), { signal: recoveryListeners.signal });

  return {
    state,
    runPreview: requestPreview,
    checkCode: () => disposed ? [] : shell.check(),
    canFinish,
    reset: () => { if (!disposed) shell.reset(); },
    saveDraft,
    setPanel: shell.setPanel,
    setPreviewState: shell.setPreviewState,
    showSplit: shell.showSplit,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      detachWorkspace();
      recoveryListeners.abort();
      shell.dispose();
      disposeCheck();
      dispose();
      flushDraft();
      cancelSave();
      detachEditorAssistance?.();
      resetHandler.dispose();
      gutter?.dispose();
      editorHistory?.dispose();
    }
  };
}

export function wireToggle(buttonSelector, panelSelector, showLabel, hideLabel, onOpen) {
  const button = document.querySelector(buttonSelector);
  const panel = document.querySelector(panelSelector);
  button?.addEventListener('click', () => {
    if (!panel) return;
    const open = panel.hidden;
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? hideLabel : showLabel;
    if (open) onOpen?.();
  });
}

export function wireCopyCode(root) {
  const timers = new WeakMap();
  let lastMessage = '';

  root?.addEventListener('click', async (event) => {
    const button = event.target.closest('.copy-code');
    if (!button) return;
    const code = button.closest('.code-block')?.querySelector('code')?.textContent || '';
    const status = button.closest('.copy-actions')?.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(code);
      const original = button.dataset.copyOriginal || button.innerHTML;
      button.dataset.copyOriginal = original;
      button.innerHTML = `${icon('Check', { size: 14 })} Copy`;
      let message = 'Copied';
      if (message === lastMessage) message += '\u00A0';
      lastMessage = message;
      if (status) {
        status.dataset.state = 'success';
        status.textContent = message;
      }
      window.clearTimeout(timers.get(button));
      const timer = window.setTimeout(() => {
        button.innerHTML = original;
        delete button.dataset.copyOriginal;
        if (status) {
          status.textContent = '';
          delete status.dataset.state;
        }
        timers.delete(button);
      }, 2000);
      timers.set(button, timer);
    } catch (error) {
      // Clipboard access can be denied, so point the learner at manual copy.
      console.warn('Kodingu: clipboard copy failed.', error);
      if (status) {
        status.dataset.state = 'error';
        status.textContent = 'Copy failed';
      }
      toast('Copy failed. Select the code and copy it.');
    }
  });
}

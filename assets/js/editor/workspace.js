import { buildPreviewDocument, escapeHtml, icon, toast } from '../core/app.js';
import { textContrast } from '../data/data-helpers.js';
import { wireEditorHistory } from './editor-history.js';
import { preflightError, runJavaScriptLesson } from './js-runner.js';

export function renderScriptError(mount, error) {
  if (!mount) return;
  mount.hidden = !error;
  mount.textContent = error ? `Script error: ${error.message}` : '';
}

export function renderChecks(results, error) {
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
  });
  const summary = document.querySelector('#checks-summary');
  if (summary && error) {
    summary.textContent = 'Check interrupted. Try again after reviewing the error.';
  } else if (summary) {
    const passed = results.filter(Boolean).length;
    summary.textContent = passed === results.length
      ? `All ${results.length} passed`
      : `${passed} of ${results.length} passed`;
  }
}

export function resetChecks(stale = false) {
  document.querySelectorAll('.check-item').forEach((item) => {
    item.classList.remove('is-pass', 'is-fail');
    const iconMount = item.querySelector('.check-icon');
    const stateMount = item.querySelector('.check-state');
    if (iconMount) iconMount.innerHTML = '<span class="check-pending"></span>';
    if (stateMount) stateMount.textContent = stale ? 'Stale' : 'Not run';
  });
  const summary = document.querySelector('#checks-summary');
  if (summary) summary.textContent = stale ? 'Code changed. Check again.' : 'Not run';
}

async function loadHtmlDocument(html) {
  const frame = document.createElement('iframe');
  frame.hidden = true;
  // Same-origin access is needed to query the document; scripts stay disabled.
  frame.sandbox = 'allow-same-origin';
  const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
  frame.srcdoc = String(html ?? '');
  document.body.append(frame);
  await loaded;
  return frame;
}

export async function runChecks({ language, preview, tests, raw }) {
  if (language === 'js') {
    const error = await preflightError(String(raw || ''));
    if (error) {
      return { error, results: tests.map(() => false) };
    }
    const runs = await Promise.all(
      tests.map((test) => runJavaScriptLesson(raw, preview, [test], { preflight: false }))
    );
    const failedRun = runs.find((run) => run.error);
    return {
      error: failedRun?.error || null,
      results: runs.map((run) => !run.error && Boolean(run.results[0]))
    };
  }

  const docFrame = await loadHtmlDocument(language === 'css' ? preview : raw);
  const doc = docFrame.contentDocument;
  const css = language === 'css' ? raw : '';
  const styleFrame = language === 'css' ? await loadHtmlDocument(preview) : docFrame;
  if (language === 'css') {
    const style = styleFrame.contentDocument.createElement('style');
    style.textContent = css;
    styleFrame.contentDocument.head.append(style);
  }
  const renderedElement = (selector) => styleFrame.contentDocument.querySelector(selector);
  try {
    const results = tests.map((test) => {
      try {
        return Boolean(test.run({
          doc, raw, css,
          computed: (selector) => getComputedStyle(renderedElement(selector)),
          contrast: (selector) => textContrast(renderedElement(selector))
        }));
      } catch {
        return false;
      }
    });
    return { error: null, results };
  } finally {
    docFrame.remove();
    if (styleFrame !== docFrame) styleFrame.remove();
  }
}

function checkItemsMarkup(tests) {
  return tests
    .map(
      (test, index) => `
        <li class="check-item" data-check="${index}">
          <span class="check-icon"><span class="check-pending"></span></span>
          <span>${escapeHtml(test.label)}</span>
          <span class="check-state">Not run</span>
        </li>
      `
    )
    .join('');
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
  frameTitle = 'Preview of your page',
  frameSandbox = '',
  frameAllow = '',
  showChecks = true,
  showCheck = true,
  downloadMarkup = '',
  previewNote = '',
  actionNote = 'Ctrl+Enter runs. Ctrl+Shift+Enter checks.'
}) {
  const panelId = (name) => `${editorId}-panel-${name}`;
  const tabId = (name) => `${editorId}-tab-${name}`;
  return `
    <div class="workspace" data-workspace data-ws-panel="code" data-file="${escapeHtml(file)}">
      <div class="ws-tabs" role="tablist" aria-label="Workspace panels">
        <button class="ws-tab" id="${tabId('code')}" type="button" role="tab" data-ws-tab="code" aria-selected="true" aria-controls="${panelId('code')}" tabindex="0">Code</button>
        <button class="ws-tab" id="${tabId('preview')}" type="button" role="tab" data-ws-tab="preview" aria-selected="false" aria-controls="${panelId('preview')}" tabindex="-1">Preview</button>
        ${showChecks ? `<button class="ws-tab" id="${tabId('checks')}" type="button" role="tab" data-ws-tab="checks" aria-selected="false" aria-controls="${panelId('checks')}" tabindex="-1">Checks</button>` : ''}
      </div>

      <div class="ws-body">
        <section class="ws-pane ws-editor" id="${panelId('code')}" role="tabpanel" aria-labelledby="${tabId('code')}" data-ws-panel="code">
          <div class="ws-pane-head">
            <span class="editor-file">${escapeHtml(file)}</span>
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
                <p class="menu-note">Reset returns the starter and clears this draft. It cannot be undone.</p>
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
          <label class="sr-only" for="${editorId}">${escapeHtml(editorLabel)}</label>
          <textarea class="editor-code" id="${editorId}" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off">${escapeHtml(value)}</textarea>
          <output class="editor-error" id="${errorId}" hidden></output>
        </section>

        <section class="ws-pane ws-preview" id="${panelId('preview')}" role="tabpanel" aria-labelledby="${tabId('preview')}" data-ws-panel="preview">
          <div class="ws-pane-head">
            <span class="ws-pane-title">Preview</span>
            <span class="preview-status" role="status" data-preview-status data-state="idle">Not run</span>
            <div class="preview-tools">
              <label class="preview-width">Width
                <span class="select-control">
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
          <div class="preview-stage" data-preview-stage aria-label="Preview viewport">
            <div class="preview-viewport" data-preview-viewport data-width="full">
              <iframe id="${frameId}" title="${escapeHtml(frameTitle)}" sandbox="${frameSandbox}" ${frameAllow ? `allow="${escapeHtml(frameAllow)}"` : ''}></iframe>
            </div>
          </div>
        </section>

        ${showChecks ? `
        <section class="ws-pane ws-checks" id="${panelId('checks')}" role="tabpanel" aria-labelledby="${tabId('checks')}" data-ws-panel="checks">
          <div class="checks-head"><span class="ws-pane-title">Checks</span><span id="checks-summary" aria-live="polite">Not run</span></div>
          <output class="editor-error" data-check-error hidden></output>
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
          <button class="button button-secondary button-small" type="button" data-preview-show hidden>Show preview</button>
          ${downloadMarkup}
        </div>
      </div>
    </div>
  `;
}

export function createPreviewRunner({ editor, frame, build, onBuild, onStatus }) {
  let sequence = 0;
  let renderedValue = null;
  let pending = false;
  let disposed = false;

  const runPreview = async () => {
    if (!editor || !frame || disposed) return null;
    const request = ++sequence;
    const value = editor.value;
    pending = true;
    onStatus?.('running');
    try {
      const result = await build(value);
      // Latest request wins; an older promise cannot overwrite a newer preview.
      if (disposed || request !== sequence) return null;
      const error = typeof result === 'string' ? null : result.error;
      if (error) {
        onBuild?.(result);
        onStatus?.('error', error);
        return result;
      }
      frame.srcdoc = typeof result === 'string' ? result : result.html;
      if (frame.isConnected) {
        await new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
      }
      if (disposed || request !== sequence) return null;
      if (typeof result !== 'string') onBuild?.(result);
      renderedValue = value;
      onStatus?.('current');
      return result;
    } catch (error) {
      if (disposed || request !== sequence) return null;
      onStatus?.('error', error);
      return null;
    } finally {
      if (request === sequence) pending = false;
    }
  };

  const markStale = () => {
    if (pending) {
      sequence += 1;
      pending = false;
      onStatus?.('stale');
    } else if (renderedValue !== null && editor?.value !== renderedValue) {
      onStatus?.('stale');
    }
  };

  const dispose = () => {
    disposed = true;
    sequence += 1;
  };

  return { runPreview, markStale, dispose };
}

function createDraftStore({ editor, draftKey, onSaveStatus }) {
  let saveTimer;
  let savedValue = editor?.value;
  let savedState = 'idle';
  let resetPending = false;
  try {
    if (draftKey && localStorage.getItem(draftKey) !== null) savedState = 'saved';
  } catch {
    savedState = 'unavailable';
  }

  const saveDraft = () => {
    if (!draftKey || !editor) return true;
    if (resetPending && editor.value === savedValue) return clearDraft();
    if (!resetPending && editor.value === savedValue) {
      onSaveStatus?.(savedState);
      return true;
    }
    try {
      localStorage.setItem(draftKey, editor.value);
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
      localStorage.removeItem(draftKey);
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
  const checkError = editor?.closest('[data-workspace]')?.querySelector('[data-check-error]');
  let lastCheckedValue = null;
  let checkSequence = 0;
  let checking = false;
  let editedDuringCheck = false;

  const checkCode = async () => {
    if (!editor || checking) return [];
    checking = true;
    editedDuringCheck = false;
    const value = editor.value;
    const request = ++checkSequence;
    saveDraft();
    beforeCheck?.();
    resetChecks();
    renderScriptError(checkError, null);
    setCheckPending(true);
    state.testsPassed = false;
    onCheck?.();
    try {
      const { error, results } = await runChecks({ language, preview, tests, raw: value });
      // A result is stale if the editor changed or a newer check started.
      if (request !== checkSequence || editedDuringCheck || editor.value !== value) return results;
      renderScriptError(errorMount, error);
      renderScriptError(checkError, error);
      lastCheckedValue = value;
      state.testsPassed = !error && results.length > 0 && results.every(Boolean);
      renderChecks(results, error);
      if (!error) void runPreview();
      onCheck?.(results);
      if (!error) toast(state.testsPassed ? 'All checks passed.' : 'Some checks need work.');
      return results;
    } catch {
      if (request === checkSequence && !editedDuringCheck) {
        const error = new Error('Checks are unavailable. Try Check code again.');
        state.testsPassed = false;
        renderScriptError(checkError, error);
        renderChecks(tests.map(() => false), error);
        onCheck?.();
      }
      return [];
    } finally {
      if (request === checkSequence) {
        checking = false;
        setCheckPending(false);
      }
    }
  };

  const noteEdit = () => {
    if (checking || (lastCheckedValue !== null && editor.value !== lastCheckedValue)) {
      editedDuringCheck = checking;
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
    checking = false;
    setCheckPending(false);
    lastCheckedValue = null;
    state.testsPassed = false;
    resetChecks();
    renderScriptError(errorMount, null);
    renderScriptError(checkError, null);
  };

  return { checkCode, noteEdit, resetState };
}

function updateCheckPending({ checkButton, runButton, pending }) {
  if (checkButton) {
    checkButton.disabled = pending;
    if (pending) checkButton.setAttribute('aria-busy', 'true');
    else checkButton.removeAttribute('aria-busy');
  }
  if (runButton) runButton.disabled = pending;
  const summary = document.querySelector('#checks-summary');
  if (summary && pending) summary.textContent = 'Checking...';
}

function createResetHandler({
  editor,
  starter,
  resetState,
  cancelSave,
  clearDraft,
  editorHistory,
  onReset,
  runPreview,
  resetMessage,
  resetDetails
}) {
  return () => {
    if (!editor) return;
    const additionalEffects = resetDetails?.();
    const message = ['Reset the editor to the starter? Your current code will be discarded.', additionalEffects]
      .filter(Boolean).join(' ');
    if (
      (editor.value !== starter || additionalEffects) &&
      !window.confirm(message)
    ) {
      return;
    }
    resetState();
    cancelSave();
    editor.value = starter;
    editorHistory?.reset();
    clearDraft();
    const menu = editor.closest('.ws-pane')?.querySelector('.editor-menu');
    if (menu) menu.open = false;
    onReset?.();
    void runPreview();
    toast(resetMessage);
    editor.focus();
  };
}

const SAVE_LABELS = {
  idle: 'Draft saves automatically',
  unavailable: 'Saved drafts could not be read. Download a copy before leaving.',
  saved: 'Saved on this device',
  saving: 'Saving changes…',
  error: 'Not saved. Copy or download your code before leaving.'
};

const PREVIEW_LABELS = {
  idle: 'Not run',
  running: 'Rendering…',
  current: 'Up to date',
  stale: 'Edited, run again',
  error: 'Preview failed'
};

function wireWorkspaceShell({ editor, reset, checkCode, runPreview, saveDraft, onSaveStatus }) {
  const root = editor?.closest('[data-workspace]');
  const saveStatus = root?.querySelector('[data-save-status]');
  const saveAnnouncer = root?.querySelector('[data-save-announcer]');
  const menu = root?.querySelector('.editor-menu');
  const saveRecovery = root?.querySelector('[data-save-recovery]');
  root?.querySelector('[data-retry-save]')?.addEventListener('click', () => {
    if (saveDraft()) editor.focus();
  });
  root?.querySelector('[data-download-draft]')?.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([editor.value], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = root.dataset.file;
    root.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  menu?.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.stopPropagation();
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  const previewError = root?.querySelector('[data-preview-error]');
  const previewStatus = root?.querySelector('[data-preview-status]');
  const viewport = root?.querySelector('[data-preview-viewport]');
  const previewStage = root?.querySelector('[data-preview-stage]');
  const widthSelect = root?.querySelector('[data-preview-width]');
  const expandButton = root?.querySelector('[data-preview-expand]');
  const refreshButton = root?.querySelector('[data-preview-refresh]');
  const hideButton = root?.querySelector('[data-preview-hide]');
  const showButton = root?.querySelector('[data-preview-show]');
  const tabs = [...(root?.querySelectorAll('[data-ws-tab]') || [])];

  const setSaveState = (state) => {
    if (!saveStatus) return;
    saveStatus.dataset.state = state;
    saveStatus.textContent = SAVE_LABELS[state] || SAVE_LABELS.saved;
    const failed = state === 'error' || state === 'unavailable';
    if (saveRecovery) saveRecovery.hidden = !failed;
    if (saveAnnouncer && saveAnnouncer.textContent !== (failed ? SAVE_LABELS[state] : '')) {
      saveAnnouncer.textContent = failed ? SAVE_LABELS[state] : '';
    }
    onSaveStatus?.(state);
  };

  const setPreviewState = (state, error) => {
    if (previewError) {
      previewError.hidden = !error;
      previewError.textContent = error?.message || '';
    }
    if (previewStatus) {
      previewStatus.dataset.state = state;
      const measured = viewport ? Math.round(viewport.getBoundingClientRect().width) : 0;
      previewStatus.textContent = state === 'current' && measured
        ? `${measured} px · up to date`
        : PREVIEW_LABELS[state] || PREVIEW_LABELS.idle;
    }
  };

  const setPanel = (name) => {
    if (!root) return;
    const moveFocus = document.activeElement?.closest('.ws-pane') && matchMedia('(max-width: 900px)').matches;
    root.dataset.wsPanel = name;
    tabs.forEach((tab) => {
      const active = tab.dataset.wsTab === name;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && moveFocus && !document.activeElement?.getClientRects().length) tab.focus();
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => setPanel(tab.dataset.wsTab));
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
    });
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
      previewStatus.textContent = `${measured} px · up to date`;
    }
  };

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
  });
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
  });

  hideButton?.addEventListener('click', () => {
    if (root.classList.contains('is-preview-expanded')) expandButton.click();
    root.classList.add('is-preview-hidden');
    showButton.hidden = false;
    showButton.focus();
  });
  showButton?.addEventListener('click', () => {
    root.classList.remove('is-preview-hidden');
    showButton.hidden = true;
    hideButton.focus();
  });

  refreshButton?.addEventListener('click', () => {
    setPanel('preview');
    void runPreview();
  });

  const run = () => {
    root?.classList.remove('is-preview-hidden');
    if (showButton) showButton.hidden = true;
    setPanel('preview');
    return runPreview();
  };

  const check = async () => {
    setPanel('checks');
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
    setPanel,
    updateViewport,
    dispose: () => resizeObserver.disconnect()
  };
}

function wireEditorAssistance(editor, history) {
  const INDENT = '  ';
  const listeners = new AbortController();

  editor.addEventListener('keydown', (event) => {
    if (event.isComposing) return;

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
  });

  window.addEventListener('pagehide', flushDraft, options);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushDraft();
  }, options);

  editor?.addEventListener('keydown', (event) => {
    if (event.isComposing || event.altKey || !(event.metaKey || event.ctrlKey) || event.key !== 'Enter') return;
    event.preventDefault();
    if (event.shiftKey && checkButton) void shell.check();
    else void shell.run();
  });

  runButton?.addEventListener('click', () => void shell.run());
  checkButton?.addEventListener('click', () => void shell.check());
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
    resetMessage = 'Editor reset to the starter.'
  } = options;

  const state = { testsPassed: false };
  let shell;
  const { runPreview, markStale, dispose } = createPreviewRunner({
    editor,
    frame,
    onBuild,
    onStatus: (status, error) => shell?.setPreviewState(status, error),
    build: build || ((value) => buildPreviewDocument(value, { language, preview }))
  });
  const { saveDraft, clearDraft, cancelSave, flushDraft, scheduleSave } = createDraftStore({
    editor,
    draftKey,
    onSaveStatus: (status) => shell?.setSaveState(status)
  });
  const setCheckPending = (pending) => updateCheckPending({ checkButton, runButton, pending });
  const { checkCode, noteEdit, resetState } = createCheckRunner({
    editor,
    language,
    preview,
    tests,
    errorMount,
    beforeCheck,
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
  const reset = createResetHandler({
    editor,
    editorHistory,
    starter,
    resetState,
    cancelSave,
    clearDraft,
    onReset,
    runPreview,
    resetMessage,
    resetDetails
  });

  shell = wireWorkspaceShell({
    editor,
    reset,
    checkCode,
    runPreview: () => {
      saveDraft();
      return runPreview();
    },
    saveDraft,
    onSaveStatus
  });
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
  shell.updateViewport();

  resetButton?.addEventListener('click', () => shell.reset());

  return {
    state,
    runPreview: () => {
      saveDraft();
      return runPreview();
    },
    checkCode: () => shell.check(),
    reset: () => shell.reset(),
    saveDraft,
    setPanel: shell.setPanel,
    setPreviewState: shell.setPreviewState,
    dispose: () => {
      dispose();
      shell.dispose();
      detachWorkspace();
      detachEditorAssistance?.();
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

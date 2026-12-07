const HISTORY_LIMIT = 100;
const GROUP_DELAY = 750;
const HISTORY_SOURCE_BUDGET = 2 * 1024 * 1024; // Logical UTF-16 code units, not a heap estimate.
const GROUPABLE_INPUTS = new Set(['insertText', 'deleteContentBackward', 'deleteContentForward']);
const composingEditors = new WeakSet();

export function isEditorComposing(editor, event) {
  // Some IMEs report the committing key with isComposing false.
  return composingEditors.has(editor) || event.isComposing || event.key === 'Process' || event.keyCode === 229;
}

function pushSnapshot(stack, snapshot) {
  stack.push(snapshot);
  let total = stack.reduce((size, entry) => size + entry.value.length, 0);
  while (stack.length > HISTORY_LIMIT || (stack.length > 1 && total > HISTORY_SOURCE_BUDGET)) {
    total -= stack.shift().value.length;
  }
}

function historyAction(inputType) {
  if (inputType === 'historyUndo') return 'undo';
  if (inputType === 'historyRedo') return 'redo';
  return null;
}

export function wireEditorHistory(editor) {
  const undo = [];
  const redo = [];
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const menu = editor.closest('.ws-editor')?.querySelector('.editor-menu');
  const undoButton = menu?.querySelector('[data-editor-undo]');
  const redoButton = menu?.querySelector('[data-editor-redo]');
  const read = () => ({
    value: editor.value,
    start: editor.selectionStart,
    end: editor.selectionEnd,
    direction: editor.selectionDirection
  });

  let current = read();
  let beforeInput = null;
  let compositionStart = null;
  let compositionBlurTimer;
  let group = null;
  let notifying = false;

  function updateActions() {
    if (undoButton) undoButton.disabled = !undo.length;
    if (redoButton) redoButton.disabled = !redo.length;
  }

  function notify(inputType) {
    notifying = true;
    try {
      editor.dispatchEvent(new InputEvent('input', { bubbles: true, inputType }));
    } finally {
      notifying = false;
    }
  }

  function record(before, after, inputType) {
    current = after;
    if (before.value === after.value) return;

    const time = performance.now();
    const groupable = GROUPABLE_INPUTS.has(inputType) && before.start === before.end && after.start === after.end;
    const continues = groupable && group?.inputType === inputType && time - group.time <= GROUP_DELAY &&
      before.start === group.end && before.value === group.value;
    if (!continues) pushSnapshot(undo, before);
    group = groupable ? { inputType, time, end: after.end, value: after.value } : null;
    redo.length = 0;
    updateActions();
  }

  function restore(snapshot) {
    if (editor.value !== snapshot.value) editor.value = snapshot.value;
    editor.setSelectionRange(snapshot.start, snapshot.end, snapshot.direction);
    current = snapshot;
  }

  function move(action, before = read()) {
    const source = action === 'undo' ? undo : redo;
    const destination = action === 'undo' ? redo : undo;
    const next = source.pop();
    beforeInput = null;
    group = null;
    if (!next) {
      restore(before);
      return false;
    }
    pushSnapshot(destination, before);
    restore(next);
    updateActions();
    return true;
  }

  function applyHistory(action) {
    if (!move(action)) return;
    notify(action === 'undo' ? 'historyUndo' : 'historyRedo');
  }

  editor.addEventListener('beforeinput', (event) => {
    beforeInput = read();
    const action = historyAction(event.inputType);
    if (!action || !event.cancelable || isEditorComposing(editor, event)) return;
    event.preventDefault();
    applyHistory(action);
  }, options);

  editor.addEventListener('input', (event) => {
    if (notifying) return;
    const before = beforeInput || current;
    beforeInput = null;
    const action = historyAction(event.inputType);
    if (compositionStart || event.isComposing) return;
    if (action) move(action, before);
    else record(before, read(), event.inputType);
  }, options);

  function finishComposition() {
    clearTimeout(compositionBlurTimer);
    composingEditors.delete(editor);
    if (!compositionStart) return;
    record(compositionStart, read());
    compositionStart = null;
    beforeInput = null;
  }

  editor.addEventListener('compositionstart', () => {
    clearTimeout(compositionBlurTimer);
    if (!compositionStart) compositionStart = read();
    composingEditors.add(editor);
    group = null;
  }, options);

  editor.addEventListener('compositionend', finishComposition, options);
  editor.addEventListener('blur', () => {
    // Prefer the native compositionend, but avoid a permanently stuck
    // shortcut guard if a platform omits it when the editor loses focus.
    if (compositionStart) {
      clearTimeout(compositionBlurTimer);
      compositionBlurTimer = setTimeout(finishComposition, 0);
    }
    group = null;
  }, options);

  editor.addEventListener('keydown', (event) => {
    if (isEditorComposing(editor, event) || event.altKey || !(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key !== 'z' && !(key === 'y' && event.ctrlKey && !event.shiftKey)) return;
    event.preventDefault();
    applyHistory(key === 'y' || event.shiftKey ? 'redo' : 'undo');
  }, options);

  function useMenu(action) {
    menu.open = false;
    editor.focus();
    applyHistory(action);
  }

  undoButton?.addEventListener('click', () => useMenu('undo'), options);
  redoButton?.addEventListener('click', () => useMenu('redo'), options);
  updateActions();

  return {
    edit(change) {
      const before = read();
      change();
      beforeInput = null;
      record(before, read());
      if (before.value !== current.value) notify('insertReplacementText');
    },
    reset() {
      undo.length = 0;
      redo.length = 0;
      current = read();
      beforeInput = null;
      compositionStart = null;
      clearTimeout(compositionBlurTimer);
      composingEditors.delete(editor);
      group = null;
      updateActions();
    },
    dispose() {
      clearTimeout(compositionBlurTimer);
      composingEditors.delete(editor);
      listeners.abort();
    }
  };
}

// Real engine checks. Assertions distinguish supported behavior from intentionally
// controlled intervention. No claim of equivalence for arbitrary JavaScript.
export async function verifyEngineClosure(page, base, assert) {
  await page.goto(base);
  const outcomes = await page.evaluate(async () => {
    const { runJavaScriptLesson } = await import('/assets/js/editor/js-runner.js'); // NOSONAR: browser URL
    const { runChecks, mountWorkspace, createPreviewRunner } = await import('/assets/js/editor/workspace.js'); // NOSONAR: browser URL
    const run = (source, preview, observation, predicate) => runJavaScriptLesson(source, preview,
      [{ observation, run: predicate }]);
    const noteSource = 'document.querySelector("#out").textContent = Array.from(document.querySelectorAll(".note")).map(n => n.textContent).join(",");';
    const noteFixture = '<p class="note">one</p><p class="note">two</p><p id="out"></p>';
    const normal = await run(noteSource, noteFixture, null, ({ doc }) => doc.querySelector('#out').textContent === 'one,two');
    const observed = await run(noteSource, noteFixture, 'notes', ({ doc, observed }) =>
      observed.selected === true && doc.querySelector('#out').textContent === 'one,two');
    const mapSource = 'const names = ["one", "two"].map(x => x.toUpperCase()); for (const name of names) { const li = document.createElement("li"); li.textContent = name; document.querySelector("ul").append(li); }';
    const normalMap = await run(mapSource, '<ul></ul>', null, ({ doc }) => doc.querySelector('ul').textContent === 'ONETWO');
    const observedMap = await run(mapSource, '<ul></ul>', 'topic-map', ({ doc, observed }) => {
      const items = Array.from(doc.querySelectorAll('li'));
      return observed.maps.some(({ result }) => result.join(',') === 'ONE,TWO') &&
        items.every((item) => observed.createdItems.has(item) && observed.textNodes.has(item)) &&
        doc.querySelector('ul').textContent === 'ONETWO';
    });
    const storageSource = 'localStorage.setItem("kodingu.profile", JSON.stringify({name:"Ada",lessons:3})); document.querySelector("p").textContent = JSON.parse(localStorage.getItem("kodingu.profile")).name;';
    const normalStorage = await run(storageSource, '<p></p>', null, ({ doc }) => doc.querySelector('p').textContent === 'Ada');
    const intervened = await run(storageSource, '<p></p>', 'storage', ({ doc, observed }) =>
      observed.parsed === true && typeof observed.saved === 'string' && doc.querySelector('p').textContent === 'Grace');
    const saved = await run('document.querySelector("p").textContent = localStorage.getItem("kodingu.draft");', '<p></p>', 'saved-draft',
      ({ doc }) => doc.querySelector('p').textContent === 'Saved draft');
    const diagnostic = 'const n = Number("3"); console.log(n); document.querySelector("p").textContent = n;';
    const normalNumber = await run(diagnostic, '<p></p>', null, ({ doc }) => doc.querySelector('p').textContent === '3');
    const observedNumber = await run(diagnostic, '<p></p>', 'diagnostics', ({ doc, observed }) =>
      observed.converted === true && observed.logs.some((args) => args[0] === 7) && doc.querySelector('p').textContent === '7');
    const pass = (value) => !value.error && value.results[0] === true;
    const microtask = await runJavaScriptLesson('Promise.resolve().then(() => { document.querySelector("p").textContent = "settled"; });', '<p>pending</p>');
    const rejected = await runChecks({ language: 'js', raw: 'const value = 1;', preview: '<p></p>', tests: [
      { async: true, run: async () => { throw new Error('fixture rejection'); } }
    ] });
    const overflow = await run('for (let i = 0; i < 2050; i += 1) [1].map(x => x);', '<p></p>', 'topic-map', () => true);
    const initial = document.querySelectorAll('iframe').length;
    const controller = new AbortController();
    const pending = runJavaScriptLesson('const value = 1;', '', [{
      async: true, run: () => new Promise(() => {})
    }], { preflight: false, signal: controller.signal });
    // Wait until a real runner frame has been attached; cancel during pending work.
    await new Promise((resolve) => setTimeout(resolve, 150));
    const attached = document.querySelectorAll('iframe').length > initial;
    controller.abort();
    const cancelled = await pending;
    const cleaned = document.querySelectorAll('iframe').length === initial;
    // Exercise all exported workspace entry points using a connected editor and frame.
    const holder = document.createElement('div');
    const editor = document.createElement('textarea');
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', '');
    holder.append(editor, frame);
    document.body.append(holder);
    editor.value = 'const x = 1;';
    let builds = 0;
    const workspace = mountWorkspace({ editor, frame, language: 'js', tests: [
      { async: true, run: () => new Promise(() => {}) }
    ], build: () => { builds += 1; return '<p>preview</p>'; } });
    const checking = workspace.checkCode();
    const blocked = workspace.runPreview() === null;
    workspace.dispose();
    workspace.dispose();
    await checking;
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    const disposed = workspace.runPreview() === null && builds === 0 && !workspace.canFinish();
    holder.remove();
    // Cancel a real visible-frame load after srcdoc has been assigned. An
    // already scheduled load event must not mark a superseded request current.
    const visible = document.createElement('iframe');
    visible.setAttribute('sandbox', '');
    document.body.append(visible);
    const input = document.createElement('textarea');
    input.value = 'first';
    let status = '';
    const preview = createPreviewRunner({ editor: input, frame: visible,
      build: () => '<p>first</p>', onStatus: (next) => { status = next; } });
    const load = preview.runPreview();
    await Promise.resolve();
    input.value = 'second';
    preview.markStale();
    await load;
    const staleLoad = status === 'stale' && visible.srcdoc === '';
    preview.dispose();
    visible.remove();
    return {
      observationNotes: pass(normal) && pass(observed),
      observationMap: pass(normalMap) && pass(observedMap),
      storageIntervention: pass(normalStorage) && pass(intervened) && pass(saved),
      numberIntervention: pass(normalNumber) && pass(observedNumber),
      microtask: !microtask.error && microtask.doc.querySelector('p').textContent === 'settled',
      rejection: Boolean(rejected.error) && rejected.results.every((value) => value === false),
      observationBudget: overflow.error?.name === 'AssessmentError' && overflow.results[0] === false,
      activeCancellation: attached && cleaned && cancelled.error?.name === 'AbortError',
      workspaceCoordination: blocked && disposed,
      staleLoad
    };
  });
  for (const [name, passed] of Object.entries(outcomes)) {
    assert(passed === true, 'engine closure: ' + name, JSON.stringify(outcomes));
  }
  // Simulate a read error only for the relevant storage key; never change
  // storage semantics globally for other application state.
  await page.addInitScript(() => {
    const original = Storage.prototype.getItem;
    window.__draftReadBlocked = true;
    Storage.prototype.getItem = function (key) {
      if (window.__draftReadBlocked && key === 'kodingu.draft.html-01') throw new Error('fixture read failure');
      return original.call(this, key);
    };
  });
  await page.evaluate(() => localStorage.removeItem('kodingu.draft.html-01'));
  const lesson = base + '/lesson.html?course=html&lesson=html-01#code';
  await page.goto(lesson);
  await page.locator('[data-save-status][data-state="unavailable"]').waitFor();
  await page.evaluate(() => { window.__draftReadBlocked = false; });
  await page.locator('#editor-code').fill('<p>Recovered draft</p>');
  await page.locator('[data-save-status][data-state="saved"]').waitFor({ timeout: 5000 });
  assert(await page.evaluate(() => localStorage.getItem('kodingu.draft.html-01')) === '<p>Recovered draft</p>',
    'engine closure: recovery after failed read of an empty slot');
  // A same-URL navigation with #code can keep the existing document and
  // its already-unblocked Storage hook. Force a fresh document instead.
  await page.reload();
  await page.locator('[data-save-status][data-state="unavailable"]').waitFor();
  await page.evaluate(() => { window.__draftReadBlocked = false; });
  await page.locator('#editor-code').fill('<p>Unseen draft edit</p>');
  await page.locator('[data-save-status][data-state="conflict"]').waitFor({ timeout: 5000 });
  assert(await page.evaluate(() => localStorage.getItem('kodingu.draft.html-01')) === '<p>Recovered draft</p>' &&
    await page.locator('#editor-code').inputValue() === '<p>Unseen draft edit</p>',
  'engine closure: unknown existing draft is preserved after read recovery');
}

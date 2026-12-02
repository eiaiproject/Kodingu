import { verifyEngineClosure } from './verify-engine-closure.mjs';

// Engine-specific browser regression tests. These exercise the production
// modules under the dev server's actual _headers, not a mocked runner.
export async function verifyEngine(browser, base, assert) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    await page.goto(base);
    const observations = await page.evaluate(async () => {
      const { runJavaScriptLesson, validateRunnerResult, preflightJavaScript } =
        await import('/assets/js/editor/js-runner.js'); // NOSONAR: browser URL
      const { runChecks, createPreviewRunner } = await import('/assets/js/editor/workspace.js'); // NOSONAR: browser URL
      const { buildProjectPreview, buildPreviewDocument } = await import('/assets/js/core/preview.js'); // NOSONAR: browser URL
      const source = "console.log('hello', 42); console.warn('notice'); document.querySelector('input').value = 'Ada';";
      const result = await runJavaScriptLesson(source, '<input value="initial">');
      const logged = !result.error && result.logs?.[0]?.text === 'hello 42' &&
        result.logs?.[1]?.level === 'warn' && result.doc.querySelector('input')?.value === 'Ada';
      const bounded = await runJavaScriptLesson("for (let i = 0; i < 105; i += 1) console.log(i);");
      const strict = validateRunnerResult({ html: '', error: null, results: [], logs: [] }, 0) &&
        !validateRunnerResult({ html: '', error: null, results: [], logs: [{ level: 'other', text: 'bad' }] }, 0) &&
        !validateRunnerResult({ html: '', error: null, results: [], logs: [{ level: 'log', text: 'x'.repeat(513) }] }, 0);
      const before = document.querySelectorAll('iframe').length;
      const controller = new AbortController();
      const pending = runJavaScriptLesson('const fixture = 1;', '', [{
        async: true, run: () => new Promise(() => {})
      }], { signal: controller.signal, preflight: false });
      controller.abort();
      const aborted = await pending;
      const cancelledPreflight = await preflightJavaScript('const fixture = 1;', controller.signal);
      const cancelledCheck = await runChecks({ language: 'html', raw: '<p>x</p>', tests: [{ run: () => true }], signal: controller.signal });
      const clean = document.querySelectorAll('iframe').length === before;
      const project = await buildProjectPreview('<!doctype html><html lang="en"><head><title>Studio</title><style>body{color:rgb(1,2,3)}</style><script type="application/json" id="data">{"name":"Ada"}</script></head><body class="studio"><p id="out"></p><script>document.querySelector("#out").textContent = document.title + " " + document.body.className + " " + getComputedStyle(document.body).color + " " + JSON.parse(document.querySelector("#data").textContent).name;</script></body></html>');
      const parsed = new DOMParser().parseFromString(project.html, 'text/html');
      const unsupported = await buildProjectPreview('<script type="module">export const value = 1;</script>');
      const css = 'body { margin: 7px; font-size: 19px; }';
      const cssFixture = '<p>Read</p>';
      const cssPreview = await buildPreviewDocument(css, { language: 'css', preview: cssFixture });
      const cssDoc = new DOMParser().parseFromString(cssPreview, 'text/html');
      const cssCheck = await runChecks({ language: 'css', preview: cssFixture, raw: css, tests: [{
        run: ({ computed }) => computed('body').marginTop === '7px' && computed('body').fontSize === '19px'
      }] });
      // A real connected iframe with a controlled build and a superseding edit.
      const frame = document.createElement('iframe');
      frame.setAttribute('sandbox', '');
      document.body.append(frame);
      const editor = document.createElement('textarea');
      let status = '';
      let signal;
      let complete;
      const preview = createPreviewRunner({ editor, frame, onStatus: (value) => { status = value; },
        build: (_value, activeSignal) => {
          signal = activeSignal;
          return new Promise((resolve) => { complete = resolve; });
        } });
      editor.value = 'first';
      const old = preview.runPreview();
      editor.value = 'second';
      preview.markStale();
      complete('<p>old</p>');
      await old;
      const obsolete = signal.aborted && status === 'stale' && !frame.srcdoc;
      preview.dispose();
      frame.remove();
      return {
        logged, bounded: bounded.logs?.length === 100 && bounded.droppedLogs === 5, strict,
        cancellation: aborted.error?.name === 'AbortError' && cancelledPreflight === 'cancelled' &&
          cancelledCheck.error?.name === 'AbortError' && clean,
        project: !project.error && parsed.title === 'Studio' && parsed.querySelector('#out')?.textContent === 'Studio studio rgb(1, 2, 3) Ada',
        unsupported: Boolean(unsupported.error),
        css: cssDoc.querySelector('style')?.textContent === css && cssCheck.results[0] === true,
        obsolete
      };
    });
    for (const [name, passed] of Object.entries(observations)) {
      assert(passed === true, 'engine: ' + name, JSON.stringify(observations));
    }
    // A second tab with a conflicting draft must not silently replace the
    // stored version. The new source remains downloadable in the editor.
    const second = await context.newPage();
    const url = base + '/lesson.html?course=html&lesson=html-01#code';
    await page.goto(url);
    await second.goto(url);
    await page.locator('#editor-code').fill('<p>First revision</p>');
    await page.locator('[data-save-status][data-state="saved"]').waitFor();
    await second.locator('#editor-code').fill('<p>Second revision</p>');
    await second.locator('[data-save-status][data-state="conflict"]').waitFor();
    assert(await second.locator('#editor-code').inputValue() === '<p>Second revision</p>' &&
      await second.evaluate(() => localStorage.getItem('kodingu.draft.html-01')) === '<p>First revision</p>' &&
      await second.locator('.save-recovery [data-download-draft]').isVisible(),
    'engine: conflicting tabs preserve both sources and offer download');
    await second.close();
    await verifyEngineClosure(page, base, assert);
  } finally {
    await context.close();
  }
}

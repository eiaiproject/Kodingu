import { firefox, webkit } from 'playwright';
import { startServer } from './dev-server.mjs';
import { verifyEngine } from './verify-engine.mjs';
import { verifyProjects } from './verify-projects.mjs';
import { runSeries } from './series.mjs';
import { checkWorkerLifecycle, checkOfflineRepair, checkAccessibilityInteractions, checkAccessibilityClosure, checkPedagogicalReview, checkStaticRecall, checkPedagogicalExamples } from './verify-regressions.mjs';

const pages = [
  { path: '/index.html', name: 'home', selector: '#home-courses .path-step', count: 3 },
  { path: '/catalog.html', name: 'catalog', selector: '.catalog-item', count: 3 },
  { path: '/course-html', name: 'course', selector: 'details.module', count: null },
  { path: '/projects.html', name: 'projects', selector: '.project-row', count: 4 },
  { path: '/progress.html', name: 'progress', selector: '.resume-card', count: 1 },
  { path: '/lesson.html?course=html&lesson=html-01#code', name: 'workspace', selector: '.workspace', count: 1 }
];

const failures = [];
const server = await startServer({ port: 0 });

function check(condition, message, detail) {
  if (condition) {
    console.log(`  ok    ${message}`);
  } else {
    failures.push(message);
    const failure = `  FAIL  ${message}`;
    console.log(detail ? `${failure} :: ${detail}` : failure);
  }
}

await runSeries([['Firefox', firefox], ['WebKit', webkit]], async ([name, type]) => {
  console.log(`\n${name}`);
  const browser = await type.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    serviceWorkers: 'block',
    reducedMotion: 'reduce'
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') pageErrors.push(message.text());
  });

  await runSeries(pages, async (target) => {
    const response = await page.goto(`${server.url}${target.path}`, { waitUntil: 'load' });
    await page.waitForSelector(target.selector, { timeout: 15000 });
    const metrics = await page.evaluate((selector) => ({
      h1: document.querySelectorAll('h1').length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      count: document.querySelectorAll(selector).length
    }), target.selector);
    check(
      response?.status() === 200 && metrics.h1 === 1 && metrics.overflow <= 1,
      `${target.name}: loads with one h1 and no horizontal overflow`,
      JSON.stringify(metrics)
    );
    if (target.count !== null) {
      check(metrics.count === target.count, `${target.name}: renders ${target.count} expected items`, String(metrics.count));
    }
  });

  await page.goto(`${server.url}/course-html`, { waitUntil: 'load' });
  await page.waitForSelector('details.module');
  const second = page.locator('details.module').nth(1);
  await second.locator('summary.module-summary').click();
  check(await second.evaluate((node) => node.open), 'course: native module disclosure opens');

  await page.goto(`${server.url}/progress.html`, { waitUntil: 'load' });
  await page.waitForSelector('#reset-progress');
  await page.locator('#reset-progress').click();
  await page.waitForSelector('#confirm-dialog[open]', { timeout: 5000 });
  const dialog = await page.evaluate(() => ({
    title: document.querySelector('#confirm-title')?.textContent.trim() || '',
    focused: document.activeElement?.id || ''
  }));
  check(
    dialog.title === 'Delete learning data?' && dialog.focused === 'confirm-cancel',
    'progress: native dialog opens on Cancel',
    JSON.stringify(dialog)
  );
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('#confirm-dialog')?.open, { timeout: 5000 });
  const afterClose = await page.evaluate(() => ({
    focused: document.activeElement?.id || '',
    status: document.querySelector('#data-status')?.textContent.trim() || ''
  }));
  check(
    afterClose.focused === 'reset-progress' && afterClose.status === 'Delete cancelled.',
    'progress: Escape dismisses without deleting and restores focus',
    JSON.stringify(afterClose)
  );

  await page.goto(`${server.url}/lesson.html?course=html&lesson=html-01#code`);
  await page.getByRole('region', { name: 'Code editor: index.html' }).waitFor();
  check(await page.getByRole('region', { name: 'Preview', exact: true }).isVisible(),
    'workspace: desktop exposes named, simultaneous regions');

  await page.setViewportSize({ width: 390, height: 500 });
  const tabs = page.getByRole('tablist', { name: 'Workspace panels' });
  const codeTab = tabs.getByRole('tab', { name: 'Code', exact: true });
  const editor = page.locator('#editor-code');
  await page.locator('.ws-body').getByRole('tabpanel', { name: 'Code', exact: true }).waitFor();
  await codeTab.focus();
  await codeTab.press('ArrowRight');
  const preview = page.locator('.ws-body').getByRole('tabpanel', { name: 'Preview', exact: true });
  await preview.waitFor();
  check(await preview.isVisible() && !await editor.isVisible(),
    'workspace: ArrowRight selects only the preview on a short viewport');
  await page.getByRole('button', { name: 'Return to code' }).press('Enter');
  check(await editor.isVisible() && await codeTab.evaluate((tab) => document.activeElement === tab),
    'workspace: Return to code restores the editor tab and its focus');

  const source = '<style>@media (min-width: 750px) { h1 { font-size: 48px } }</style><h1>Viewport test</h1>';
  await editor.fill(source);
  await page.locator('#run-code').click();
  const width = preview.getByRole('combobox', { name: 'Preview viewport width' });
  const frame = page.frameLocator('#editor-frame');
  const heading = frame.getByRole('heading', { name: 'Viewport test' });
  await width.selectOption('375');
  const narrow = await heading.evaluate((node) => [innerWidth, getComputedStyle(node).fontSize]);
  await width.selectOption('768');
  const wide = await heading.evaluate((node) => [innerWidth, getComputedStyle(node).fontSize]);
  check(narrow[0] === 375 && wide[0] === 768 && narrow[1] !== '48px' && wide[1] === '48px',
    'workspace: presets drive the actual learner media query', JSON.stringify({ narrow, wide }));

  await page.getByRole('button', { name: 'Return to code' }).click();
  await editor.press('End');
  await editor.press('Space');
  await editor.press('Control+z');
  check(await editor.inputValue() === source, 'workspace: keyboard Undo restores the edited draft');

  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'kodingu.draft.html-01') throw new DOMException('Storage full', 'QuotaExceededError');
      return write.call(this, key, value);
    };
  });
  await editor.fill(source + '\n<!-- Draft edit -->');
  await page.locator('[data-save-status][data-state="error"]').waitFor();
  check(await page.getByRole('button', { name: 'Retry save', exact: true }).isVisible(),
    'workspace: a failed draft write offers recovery');

  check(!pageErrors.length, `${name}: no page or console errors`, pageErrors.slice(0, 3).join(' | '));
  await context.close();
  const accessibilityContext = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' });
  try {
    const interactionPage = await accessibilityContext.newPage();
    await checkAccessibilityInteractions(interactionPage, server.url, check);
    await interactionPage.close();
    const closurePage = await accessibilityContext.newPage();
    await checkAccessibilityClosure(closurePage, server.url, check);
    await closurePage.close();
    await checkPedagogicalReview(await accessibilityContext.newPage(), server.url, check);
  } finally {
    await accessibilityContext.close();
  }
  await verifyProjects(browser, server.url, check);
  await verifyEngine(browser, server.url, check);
  await checkWorkerLifecycle(browser, check);
  await checkOfflineRepair(browser, server.url, check);
  await checkStaticRecall(browser, server.url, check);
  await checkPedagogicalExamples(browser, check);
  await browser.close();
});

await server.close();

if (failures.length) {
  console.log(`\n${failures.length} cross-browser checks failed.`);
  process.exitCode = 1;
} else {
  console.log('\nCross-browser smoke checks passed.');
}

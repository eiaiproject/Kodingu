import { firefox, webkit } from 'playwright';
import { startServer } from './dev-server.mjs';
import { runSeries } from './series.mjs';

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
  await second.locator('summary').click();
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

  check(!pageErrors.length, `${name}: no page or console errors`, pageErrors.slice(0, 3).join(' | '));
  await context.close();
  await browser.close();
});

await server.close();

if (failures.length) {
  console.log(`\n${failures.length} cross-browser checks failed.`);
  process.exitCode = 1;
} else {
  console.log('\nCross-browser smoke checks passed.');
}

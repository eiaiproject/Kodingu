import { chromium } from 'playwright';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './dev-server.mjs';
import { runSeries } from './series.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = join(root, 'artifacts', 'audit');

const WIDTHS = [1920, 1440, 1280, 1080, 1024, 768, 414, 390, 360, 320];
const THEMES = ['light', 'dark'];
const SHORT_VIEWPORTS = [
  { width: 390, height: 500 },
  { width: 320, height: 480 }
];

const PAGES = [
  { id: 'home', url: '/index.html' },
  { id: 'catalog', url: '/catalog.html' },
  { id: 'course-html', url: '/course-html' },
  { id: 'lesson-html', url: '/lesson.html?course=html&lesson=html-01' },
  { id: 'lesson-workspace', url: '/lesson.html?course=html&lesson=html-01#code' },
  { id: 'lesson-css', url: '/lesson.html?course=css&lesson=css-01#code' },
  { id: 'lesson-js', url: '/lesson.html?course=js&lesson=js-01#code' },
  { id: 'practice', url: '/practice.html' },
  { id: 'challenge', url: '/challenge.html?challenge=extra-html-01' },
  { id: 'projects', url: '/projects.html' },
  { id: 'project', url: '/project.html?project=project-recipe' },
  { id: 'progress', url: '/progress.html' },
  { id: 'certificate', url: '/certificate.html?course=html' },
  { id: 'notfound', url: '/404.html' }
];

const STATIC_PAGES = (await readdir(join(root, 'lessons')))
  .filter((name) => name.endsWith('.html'))
  .sort()
  .map((name) => ({ id: name.replace(/\.html$/, ''), url: `/lessons/${name}` }));

const SHOTS = new Set([
  'light:1440:home',
  'dark:1440:home',
  'light:1440:catalog',
  'dark:1440:catalog',
  'light:1440:course-html',
  'dark:1440:course-html',
  'light:1440:projects',
  'dark:1440:projects',
  'light:1440:progress',
  'dark:1440:progress',
  'light:390:projects',
  'light:390:progress',
  'light:1280:home',
  'light:1280:catalog',
  'light:1280:course-html',
  'light:1280:lesson-html',
  'light:1440:lesson-workspace',
  'light:1920:lesson-workspace',
  'dark:1440:lesson-workspace',
  'light:390:lesson-workspace',
  'dark:390:lesson-workspace',
  'light:1280:practice',
  'light:1280:progress',
  'light:390:home',
  'light:390:catalog',
  'light:390:course-html',
  'light:390:lesson-html',
  'light:390:lesson-js',
  'light:390:practice',
  'light:390:progress',
  'light:320:home',
  'dark:1280:home',
  'dark:390:lesson-html',
  'dark:390:progress'
]);

const MEASURE = (options = {}) => {
  const vw = window.innerWidth;
  const visible = (el) => {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const label = (el) =>
    (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48);
  const selectorOf = (el) => {
    const cls = String(el.className || '').trim().split(/\s+/).find(Boolean);
    return el.tagName.toLowerCase() + (cls ? '.' + cls : '');
  };

  const measureDuplicateIds = () => {
    const idCounts = new Map();
    document.querySelectorAll('[id]').forEach((el) => {
      idCounts.set(el.id, (idCounts.get(el.id) || 0) + 1);
    });
    return [...idCounts.entries()].filter(([, count]) => count > 1).map(([id]) => id);
  };

  const clippedByAncestor = (el) => {
    let parent = el.parentElement;
    while (parent && parent !== document.documentElement) {
      const style = getComputedStyle(parent);
      if (style.overflowX !== 'visible' && parent.getBoundingClientRect().right <= vw + 1) {
        return true;
      }
      parent = parent.parentElement;
    }
    return false;
  };

  const measureOverflow = () => {
    const outside = [];
    for (const el of document.querySelectorAll('body *')) {
      if (!visible(el)) continue;
      if (getComputedStyle(el).position === 'fixed') continue;
      const rect = el.getBoundingClientRect();
      if (rect.right <= vw + 1 && rect.left >= -1) continue;
      if (!clippedByAncestor(el)) {
        outside.push({
          sel: selectorOf(el),
          left: Math.round(rect.left),
          right: Math.round(rect.right)
        });
      }
    }
    return outside;
  };

  const measureSmallControls = () => {
    const controlSelector =
      'button, input, select, textarea, .button, .icon-button, .catalog-title, .course-row-link, .challenge-row, .lesson-row a, .project-title, .sidebar-toggle, .nav-toggle, .site-nav a';
    const smallControls = [];
    for (const el of document.querySelectorAll(controlSelector)) {
      if (!visible(el)) continue;
      if (getComputedStyle(el).display === 'inline' && el.tagName === 'A' && !el.closest('.site-nav')) continue;
      if (el.tagName === 'INPUT' && (el.type === 'radio' || el.type === 'checkbox')) {
        const labelRect = el.closest('label')?.getBoundingClientRect();
        if (labelRect && labelRect.width >= 44 && labelRect.height >= 44) continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width < 44 || rect.height < 44) {
        smallControls.push({
          sel: selectorOf(el),
          label: label(el),
          w: Math.round(rect.width),
          h: Math.round(rect.height)
        });
      }
    }
    return smallControls;
  };

  const parseColor = (value) => {
    const match = /rgba?\(([^)]+)\)/.exec(value);
    if (!match) return null;
    const parts = match[1].split(/[,/]+/).map(Number);
    if (parts.length < 3 || parts.some((part) => !Number.isFinite(part))) return null;
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  };
  const channel = (value) => {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : Math.pow((part + 0.055) / 1.055, 2.4);
  };
  const luminance = (color) =>
    0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b);
  const contrast = (first, second) => {
    const one = luminance(first);
    const two = luminance(second);
    return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
  };
  const backgroundOf = (el) => {
    let node = el;
    while (node && node !== document.documentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage && style.backgroundImage !== 'none') return null;
      const color = parseColor(style.backgroundColor);
      if (color && color.a > 0.5) return color;
      node = node.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };

  const measureContrast = () => {
    const failures = [];
    let unknown = 0;
    for (const el of document.querySelectorAll(
      'h1, h2, h3, p, li, a, button, span, dd, dt, label, output'
    )) {
      if (!visible(el)) continue;
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      if (!text || el.children.length > 0) continue;
      const style = getComputedStyle(el);
      const size = Number.parseFloat(style.fontSize);
      if (!Number.isFinite(size) || size < 10) continue;
      const foreground = parseColor(style.color);
      const background = backgroundOf(el);
      if (!foreground || !background) {
        unknown += 1;
        continue;
      }
      const ratio = contrast(foreground, background);
      const bold = Number.parseInt(style.fontWeight, 10) >= 700;
      const large = size >= 24 || (bold && size >= 18.66);
      const required = large ? 3 : 4.5;
      if (ratio + 0.01 < required) {
        failures.push({
          sel: selectorOf(el),
          ratio: Number(ratio.toFixed(2)),
          required,
          text: text.slice(0, 40)
        });
      }
    }
    return { failures, unknown };
  };

  const measureSymmetry = () => {
    const shells = [...document.querySelectorAll('.shell')].map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        left: Math.round(rect.left),
        right: Math.round(vw - rect.right),
        width: Math.round(rect.width)
      };
    });
    const shellMismatches = shells.filter((item) => Math.abs(item.left - item.right) > 1);
    const spreads = {};
    for (const selector of [
      '.stat',
      '.course-row',
      '.history-card',
      '.catalog-item'
    ]) {
      const widths = [...document.querySelectorAll(selector)]
        .filter(visible)
        .map((el) => Math.round(el.getBoundingClientRect().width));
      if (widths.length > 1) {
        spreads[selector] = {
          count: widths.length,
          min: Math.min(...widths),
          max: Math.max(...widths),
          spread: Math.max(...widths) - Math.min(...widths)
        };
      }
    }
    return { shells, shellMismatches, spreads };
  };

  const measureGridGaps = () => {
    const gridGaps = [];
    for (const grid of document.querySelectorAll(
      '.hero-grid, .method-grid, .split-grid, .course-hero-grid, .lesson-layout'
    )) {
      const outer = grid.getBoundingClientRect();
      const children = [...grid.children].filter(visible).map((el) => el.getBoundingClientRect());
      if (children.length < 2) continue;
      // A stacked layout shares one left edge and may cap its measure; that is a column, not a lopsided grid.
      const lefts = children.map((rect) => Math.round(rect.left));
      if (lefts.every((left) => Math.abs(left - lefts[0]) <= 1)) continue;
      const leftGap = Math.round(Math.min(...children.map((rect) => rect.left)) - outer.left);
      const rightGap = Math.round(outer.right - Math.max(...children.map((rect) => rect.right)));
      if (leftGap > 1 || rightGap > 1) {
        gridGaps.push({ cls: String(grid.className), leftGap, rightGap });
      }
    }
    return gridGaps;
  };

  const measureWideText = () => {
    const wideText = [];
    const selectors = [
      '.theory p',
      '.theory li',
      '.goal p',
      '.requirements li',
      '.lede',
      '.course-description',
      '.challenge-prompt',
      '.project-related',
      '.project-body > p',
      '.project-footnote',
      '.planned-block > p',
      '.data-note p'
    ].join(', ');
    for (const el of document.querySelectorAll(selectors)) {
      if (!visible(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter(
        (rect) => rect.width > 1 && rect.height > 1
      );
      if (!rects.length) continue;
      const size = Number.parseFloat(getComputedStyle(el).fontSize);
      if (!Number.isFinite(size) || size <= 0) continue;
      const width = Math.max(...rects.map((rect) => rect.width));
      const chars = width / (size * 0.5);
      if (chars > 80) {
        wideText.push({ sel: selectorOf(el), chars: Math.round(chars), width: Math.round(width) });
      }
    }
    return wideText;
  };

  if (options.textOnly) return { wideText: measureWideText() };

  const duplicateIds = measureDuplicateIds();
  const outside = measureOverflow();
  const smallControls = measureSmallControls();
  const contrastResult = measureContrast();
  const symmetry = measureSymmetry();
  const gridGaps = measureGridGaps();
  const wideText = measureWideText();
  const h1 = document.querySelector('h1');
  const h2 = document.querySelector('h2');

  return {
    viewport: { w: vw, h: window.innerHeight },
    overflow: {
      doc: document.documentElement.scrollWidth - vw,
      body: document.body.scrollWidth - vw
    },
    outside,
    smallControls,
    duplicateIds,
    h1Count: document.querySelectorAll('h1').length,
    emptyLinks: [...document.querySelectorAll('a')].filter(
      (el) => !el.textContent.trim() && !el.getAttribute('aria-label') && !el.querySelector('svg')
    ).length,
    contrast: contrastResult,
    symmetry,
    gridGaps,
    wideText,
    type: {
      h1: h1 ? getComputedStyle(h1).fontSize : null,
      h2: h2 ? getComputedStyle(h2).fontSize : null,
      body: getComputedStyle(document.body).fontSize
    }
  };
};

const report = [];
const server = await startServer({ port: 0 });
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();

await runSeries(THEMES, async (theme) => {
  await runSeries(WIDTHS, async (width) => {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      serviceWorkers: 'block',
      reducedMotion: 'reduce'
    });
    await context.addInitScript((value) => {
      localStorage.setItem('kodingu.theme', value);
    }, theme);
    const page = await context.newPage();

    await runSeries(PAGES, async (target) => {
      await page.goto(`${server.url}${target.url}`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(120);
      const metrics = await page.evaluate(MEASURE);
      report.push({ theme, width, page: target.id, ...metrics });

      if (target.id === 'home' && await page.locator('#nav-toggle').isVisible()) {
        await page.locator('#nav-toggle').click();
        const openMenu = await page.evaluate(MEASURE);
        report.push({ theme, width, page: 'home-menu-open', ...openMenu });
        await page.keyboard.press('Escape');
      }

      if (SHOTS.has(`${theme}:${width}:${target.id}`)) {
        const dir = join(outDir, theme, String(width));
        await mkdir(dir, { recursive: true });
        await page.screenshot({ path: join(dir, `${target.id}.png`), fullPage: true });
      }
    });
    await context.close();
  });
});

// Short viewports catch sticky actions and clipped controls that a tall
// emulated phone can hide. Run the full page set in both themes.
await runSeries(THEMES, async (theme) => {
  await runSeries(SHORT_VIEWPORTS, async ({ width, height }) => {
    const context = await browser.newContext({
      viewport: { width, height },
      serviceWorkers: 'block',
      reducedMotion: 'reduce'
    });
    await context.addInitScript((value) => {
      localStorage.setItem('kodingu.theme', value);
    }, theme);
    const page = await context.newPage();
    await runSeries(PAGES, async (target) => {
      await page.goto(`${server.url}${target.url}`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(120);
      const metrics = await page.evaluate(MEASURE);
      report.push({ theme, width, height, short: true, page: target.id, ...metrics });
    });
    await context.close();
  });
});

// Static reading pages share the typography but are not in PAGES above. They
// read without JavaScript, so a lighter pass checks every one at three widths.
const staticWide = [];
await runSeries([1280, 768, 390], async (width) => {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    serviceWorkers: 'block',
    reducedMotion: 'reduce'
  });
  await context.addInitScript(() => localStorage.setItem('kodingu.theme', 'light'));
  const page = await context.newPage();
  await runSeries(STATIC_PAGES, async (target) => {
    await page.goto(`${server.url}${target.url}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(80);
    const metrics = await page.evaluate(MEASURE, { textOnly: true });
    staticWide.push({ width, page: target.id, ...metrics });
  });
  await context.close();
});

// A 1024px tablet has a coarse pointer even though the width looks like desktop.
const touchReport = [];
{
  const context = await browser.newContext({
    viewport: { width: 1024, height: 900 },
    hasTouch: true,
    serviceWorkers: 'block',
    reducedMotion: 'reduce'
  });
  await context.addInitScript(() => {
    localStorage.setItem('kodingu.theme', 'light');
  });
  const page = await context.newPage();
  await runSeries(PAGES, async (target) => {
    await page.goto(`${server.url}${target.url}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(120);
    const metrics = await page.evaluate(MEASURE);
    touchReport.push({ theme: 'light', width: 1024, touch: true, page: target.id, ...metrics });
  });
  await context.close();
}
report.push(...touchReport);

// Populated header is the densest state; check it separately.
await runSeries([390, 320], async (width) => {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    serviceWorkers: 'block'
  });
  await context.addInitScript(() => {
    localStorage.setItem('kodingu.theme', 'light');
    localStorage.setItem(
      'kodingu.progress.v1',
      JSON.stringify({
        version: 2,
        xp: 2310,
        streak: 5,
        lastLessonDay: new Date().toISOString().slice(0, 10),
        completed: { 'html-01': { at: new Date().toISOString(), xp: 25 } },
        history: []
      })
    );
  });
  const page = await context.newPage();
  await page.goto(`${server.url}/index.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  const metrics = await page.evaluate(MEASURE);
  report.push({ theme: 'light', width, page: 'home-populated', ...metrics });
  await mkdir(join(outDir, 'light', String(width)), { recursive: true });
  await page.screenshot({
    path: join(outDir, 'light', String(width), 'home-populated.png'),
    fullPage: true
  });
  await context.close();
});

const focusIssues = [];
{
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    serviceWorkers: 'block'
  });
  const page = await context.newPage();
  await runSeries(
    [
      ['home', '/index.html'],
      ['lesson', '/lesson.html?course=html&lesson=html-01'],
      ['lesson workspace', '/lesson.html?course=html&lesson=html-01#code']
    ],
    async ([name, url]) => {
      await page.goto(`${server.url}${url}`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await runSeries(Array.from({ length: 22 }), async () => {
        await page.keyboard.press('Tab');
        const missing = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body || el === document.documentElement) return null;
          if (el.tagName === 'IFRAME') return null;
          const style = getComputedStyle(el);
          const ring =
            (style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) > 0) ||
            style.boxShadow !== 'none';
          if (ring) return null;
          return {
            tag: el.tagName.toLowerCase(),
            cls: String(el.className || '').slice(0, 32),
            label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 28)
          };
        });
        if (missing) focusIssues.push({ page: name, ...missing });
      });
    }
  );
  await context.close();
}

const reducedContext = await browser.newContext({
  viewport: { width: 390, height: 900 },
  reducedMotion: 'reduce',
  serviceWorkers: 'block'
});
const reducedPage = await reducedContext.newPage();
await reducedPage.goto(`${server.url}/index.html`, { waitUntil: 'load' });
const reducedMotion = await reducedPage.evaluate(
  () => getComputedStyle(document.querySelector('.button')).transitionDuration
);
await reducedContext.close();

{
  const context = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: 'block' });
  await context.addInitScript(() => localStorage.setItem('kodingu.theme', 'light'));
  const page = await context.newPage();
  await page.goto(`${server.url}/index.html`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.hero-demo').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(outDir, 'light', '390', 'home-demo-viewport.png') });
  await page.goto(`${server.url}/lesson.html?course=html&lesson=html-01#code`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.workspace').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(outDir, 'light', '390', 'lesson-editor-viewport.png') });
  if (await page.locator('.ws-tab[data-ws-tab="preview"]').isVisible()) {
    await page.locator('.ws-tab[data-ws-tab="preview"]').click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: join(outDir, 'light', '390', 'lesson-preview-viewport.png') });
  }
  await context.close();
}

await browser.close();
await server.close();

await writeFile(join(outDir, 'report.json'), JSON.stringify(report, null, 2));
await writeFile(join(outDir, 'static-wide.json'), JSON.stringify(staticWide, null, 2));

const totals = {
  renders: report.length,
  overflow: report.filter((entry) => entry.overflow.doc > 0 || entry.overflow.body > 0).length,
  outside: report.filter((entry) => entry.outside.length > 0).length,
  smallTouchTargets: report.filter((entry) => (entry.width <= 1024 || entry.touch) && entry.smallControls.length).length,
  compactDesktopControls: report.filter((entry) => entry.width > 1024 && !entry.touch && entry.smallControls.length).length,
  emptyLinks: report.reduce((sum, entry) => sum + entry.emptyLinks, 0),
  contrastFailures: report.reduce((sum, entry) => sum + entry.contrast.failures.length, 0),
  duplicateIds: report.filter((entry) => entry.duplicateIds.length > 0).length,
  h1NotOne: report.filter((entry) => entry.h1Count !== 1).length,
  asymmetricShells: report.reduce((sum, entry) => sum + entry.symmetry.shellMismatches.length, 0),
  gridGaps: report.reduce((sum, entry) => sum + entry.gridGaps.length, 0),
  wideText: report.filter((entry) => entry.wideText.length > 0).length,
  staticPages: staticWide.length,
  staticWideText: staticWide.reduce((sum, entry) => sum + entry.wideText.length, 0),
  focusIssues: focusIssues.length,
  reducedMotionTransition: reducedMotion
};

console.log(JSON.stringify(totals, null, 2));
const required = [
  'overflow', 'outside', 'smallTouchTargets', 'emptyLinks', 'contrastFailures', 'duplicateIds',
  'h1NotOne', 'asymmetricShells', 'gridGaps', 'wideText', 'staticWideText', 'focusIssues'
];
const violations = required.filter((key) => totals[key] > 0);
if (Number.parseFloat(reducedMotion) > 0.001) violations.push('reducedMotionTransition');
if (violations.length) {
  console.error(`UI requirements failed: ${violations.join(', ')}`);
  process.exitCode = 1;
}

for (const entry of staticWide) {
  if (!entry.wideText.length) continue;
  const details = entry.wideText.map((item) => `${item.sel}:${item.chars}ch`).join(',');
  console.log(`light ${entry.width} ${entry.page}: wide:${details}`);
}

for (const entry of report) {
  const gaps = entry.gridGaps
    .map((gap) => `${gap.cls}:${gap.leftGap}/${gap.rightGap}`)
    .join(',');
  const issues = [
    entry.overflow.doc > 0 ? `doc+${entry.overflow.doc}` : '',
    entry.outside.length ? `outside:${entry.outside.length}` : '',
    entry.smallControls.length ? `small:${entry.smallControls.length}` : '',
    entry.contrast.failures.length ? `contrast:${entry.contrast.failures.length}` : '',
    entry.symmetry.shellMismatches.length ? `asym:${entry.symmetry.shellMismatches.length}` : '',
    entry.gridGaps.length ? `grid:${gaps}` : '',
    entry.wideText.length ? `wide:${entry.wideText.length}` : ''
  ].filter(Boolean);
  if (issues.length) {
    console.log(`${entry.theme} ${entry.width} ${entry.page}: ${issues.join(' ')}`);
  }
}

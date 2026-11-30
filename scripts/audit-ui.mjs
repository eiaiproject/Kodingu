import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './dev-server.mjs';
import { runSeries } from './series.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const cli = {};
for (let index = 2; index < process.argv.length; index += 1) {
  const value = process.argv[index];
  if (!value.startsWith('--')) continue;
  const [key, inline] = value.slice(2).split('=');
  if (inline !== undefined) cli[key] = inline;
  else if (process.argv[index + 1] && !process.argv[index + 1].startsWith('--')) cli[key] = process.argv[++index];
  else cli[key] = true;
}
const rootOverride = cli.root ? resolve(String(cli.root)) : null;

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
  { id: 'lesson-quiz', url: '/lesson.html?course=html&lesson=html-01#quiz' },
  { id: 'lesson-finish', url: '/lesson.html?course=html&lesson=html-01#complete' },
  { id: 'lesson-workspace', url: '/lesson.html?course=html&lesson=html-01#code' },
  { id: 'lesson-css', url: '/lesson.html?course=css&lesson=css-01#code' },
  { id: 'lesson-js', url: '/lesson.html?course=js&lesson=js-01#code' },
  { id: 'practice', url: '/practice.html' },
  { id: 'challenge', url: '/challenge.html?challenge=extra-html-01' },
  { id: 'projects', url: '/projects.html' },
  { id: 'project', url: '/project.html?project=project-recipe' },
  { id: 'progress', url: '/progress.html' },
  { id: 'certificate', url: '/certificate.html?course=html' },
  { id: 'offline', url: '/offline.html' },
  { id: 'notfound', url: '/404.html' }
];

const STATIC_PAGES = (await readdir(join(root, 'lessons')))
  .filter((name) => name.endsWith('.html'))
  .sort()
  .map((name) => ({ id: name.replace(/\.html$/, ''), url: `/lessons/${name}` }));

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

  const measureWideLists = () => {
    const wideText = [];
    for (const el of document.querySelectorAll('.theory li, .requirements li')) {
      if (!visible(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter(
        (rect) => rect.width > 1 && rect.height > 1
      );
      if (!rects.length) continue;
      const style = getComputedStyle(el);
      const size = Number.parseFloat(style.fontSize);
      if (!Number.isFinite(size) || size <= 0) continue;
      const width = Math.max(...rects.map((rect) => rect.width));
      // Measure the real advance of "0" in this element's font. Assuming
      // 0.5em overestimates the character count for Public Sans and reports
      // a 68ch measure as roughly 82 characters.
      const probe = document.createElement('span');
      probe.textContent = '0';
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:inherit';
      el.append(probe);
      const ch = probe.getBoundingClientRect().width || size * 0.5;
      probe.remove();
      const chars = width / ch;
      if (chars > 76) {
        wideText.push({ sel: selectorOf(el), chars: Math.round(chars) });
      }
    }
    return wideText;
  };

  const measureParagraphs = () => {
    const issues = [];
    for (const paragraph of document.querySelectorAll('p')) {
      if (!visible(paragraph)) continue;
      const bounds = paragraph.getBoundingClientRect();
      const style = getComputedStyle(paragraph);
      const parent = paragraph.parentElement;
      const layout = getComputedStyle(parent);
      const flex = layout.display.includes('flex');
      const grid = layout.display.includes('grid');
      const singleColumn = !(flex || grid) ||
        (flex && layout.flexDirection.startsWith('column')) ||
        (grid && /^\d+(?:\.\d+)?px$/.test(layout.gridTemplateColumns));
      const available = parent.clientWidth - Number.parseFloat(layout.paddingLeft) - Number.parseFloat(layout.paddingRight);
      const capped = style.maxInlineSize !== 'none' && style.maxInlineSize !== '100%';
      if (capped) {
        // A deliberate reading column is valid. Check that its actual measure
        // is readable and that the text stays inside the container.
        const size = Number.parseFloat(style.fontSize);
        const probe = document.createElement('span');
        probe.textContent = '0';
        probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:inherit';
        paragraph.append(probe);
        const ch = probe.getBoundingClientRect().width || size * 0.5;
        probe.remove();
        const chars = ch > 0 ? bounds.width / ch : 0;
        if (bounds.width > available + 1) {
          issues.push(`${selectorOf(paragraph)} reading column exceeds its parent`);
        }
        if (bounds.width < available - 1 && chars > 0 && chars < 40) {
          issues.push(`${selectorOf(paragraph)} reading column ${Math.round(chars)}ch is too narrow`);
        }
        if (chars > 80) {
          issues.push(`${selectorOf(paragraph)} reading column ${Math.round(chars)}ch is too wide`);
        }
      } else if (singleColumn && style.position === 'static' && available > 0 && Math.abs(bounds.width - available) > 1) {
        issues.push(`${selectorOf(paragraph)} width ${Math.round(bounds.width)}/${Math.round(available)}`);
      }
      const text = document.createRange();
      text.selectNodeContents(paragraph);
      if ([...text.getClientRects()].some(({ left, right }) => left < bounds.left - 1 || right > bounds.right + 1)) {
        issues.push(`${selectorOf(paragraph)} text overflow`);
      }
    }
    return issues;
  };

  // Group real line fragments and convert each line to characters. This is a
  // readability check, not a container check; a short final line is normal.
  const measureProseLines = () => {
    const measured = [];
    const issues = [];
    for (const el of document.querySelectorAll('.theory p, .goal p, .challenge-prompt, .feedback > span')) {
      if (!visible(el)) continue;
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      if (text.length < 200) continue;
      const size = Number.parseFloat(getComputedStyle(el).fontSize);
      if (!Number.isFinite(size) || size <= 0) continue;
      const probe = document.createElement('span');
      probe.textContent = '0';
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:inherit';
      el.append(probe);
      const ch = probe.getBoundingClientRect().width || size * 0.5;
      probe.remove();
      const range = document.createRange();
      range.selectNodeContents(el);
      const lines = [];
      for (const rect of range.getClientRects()) {
        if (rect.width <= 1 || rect.height <= 1) continue;
        const line = lines.find((item) => Math.abs(item.top - rect.top) < 2);
        if (line) {
          line.left = Math.min(line.left, rect.left);
          line.right = Math.max(line.right, rect.right);
        } else {
          lines.push({ top: rect.top, left: rect.left, right: rect.right });
        }
      }
      const widths = lines.map((line) => (line.right - line.left) / ch);
      if (widths.length < 3) continue;
      const longLines = widths.filter((width) => width > 76).length;
      const record = {
        sel: selectorOf(el),
        lines: widths.length,
        maxChars: Math.round(Math.max(...widths)),
        longLines
      };
      measured.push(record);
      if (longLines >= 2) {
        issues.push(`${record.sel} ${record.maxChars}ch on ${longLines} lines`);
      }
    }
    return { issues, measured };
  };

  const proseLines = measureProseLines();
  const textMetrics = {
    wideText: measureWideLists(),
    paragraphIssues: measureParagraphs(),
    longProse: proseLines.issues,
    proseMeasured: proseLines.measured
  };
  if (options.textOnly) return textMetrics;

  const duplicateIds = measureDuplicateIds();
  const outside = measureOverflow();
  const smallControls = measureSmallControls();
  const contrastResult = measureContrast();
  const symmetry = measureSymmetry();
  const gridGaps = measureGridGaps();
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
    ...textMetrics,
    type: {
      h1: h1 ? getComputedStyle(h1).fontSize : null,
      h2: h2 ? getComputedStyle(h2).fontSize : null,
      body: getComputedStyle(document.body).fontSize
    }
  };
};

const report = [];
const server = await startServer({ port: 0, root: rootOverride || undefined });
const browser = await chromium.launch();
const browserVersion = browser.version();

// Negative and positive fixtures for the prose detector. A passing audit that
// cannot catch overlong or clipped text is not evidence.
const proseFixtures = [];
{
  const fixturePage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const prose = 'A quiet lesson explains one idea, then asks the learner to write it. '.repeat(40);
  await fixturePage.setContent(
    `<style>body{margin:0}.theory{display:grid}p{font:16px/1.6 sans-serif;inline-size:100%}</style><div class="theory"><p>${prose}</p></div>`
  );
  const overlong = await fixturePage.evaluate(MEASURE);
  proseFixtures.push({ name: 'overlong prose is flagged', pass: overlong.longProse.length > 0, detail: overlong.longProse });

  await fixturePage.setContent(
    `<style>body{margin:0}.theory{display:grid}p{font:16px/1.6 sans-serif;inline-size:100%;max-inline-size:68ch}</style><div class="theory"><p>${prose}</p></div>`
  );
  const constrained = await fixturePage.evaluate(MEASURE);
  proseFixtures.push({ name: 'constrained prose passes', pass: constrained.longProse.length === 0 && constrained.paragraphIssues.length === 0, detail: constrained.longProse });

  await fixturePage.setContent(
    `<style>body{margin:0}.clip{inline-size:300px;overflow:hidden}p{font:16px/1.6 sans-serif;white-space:nowrap;margin:0}</style><div class="clip"><p>${prose}</p></div>`
  );
  const clipped = await fixturePage.evaluate(MEASURE);
  proseFixtures.push({ name: 'clipped text is flagged', pass: clipped.paragraphIssues.some((issue) => issue.includes('text overflow')), detail: clipped.paragraphIssues });
  await fixturePage.close();
}

async function auditViewport(theme, { width, height = 900, short = false }) {
  const context = await browser.newContext({
    viewport: { width, height },
    serviceWorkers: 'block',
    reducedMotion: 'reduce'
  });
  try {
    await context.addInitScript((value) => localStorage.setItem('kodingu.theme', value), theme);
    const page = await context.newPage();
    await runSeries(PAGES, async (target) => {
      await page.goto(`${server.url}${target.url}`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(120);
      const metrics = await page.evaluate(MEASURE);
      const dimensions = short ? { width, height, short } : { width };
      report.push({ theme, ...dimensions, page: target.id, ...metrics });
      if (short) return;

      if (target.id === 'home' && await page.locator('#nav-toggle').isVisible()) {
        await page.locator('#nav-toggle').click();
        const openMenu = await page.evaluate(MEASURE);
        report.push({ theme, width, page: 'home-menu-open', ...openMenu });
        await page.keyboard.press('Escape');
      }
    });
  } finally {
    await context.close();
  }
}

await runSeries(THEMES, (theme) => runSeries(WIDTHS, (width) => auditViewport(theme, { width })));
await runSeries(THEMES, (theme) => runSeries(SHORT_VIEWPORTS, (viewport) => auditViewport(theme, { ...viewport, short: true })));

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
  await context.close();
});

// Forced-colors users get system palette decisions, so this pass checks
// structure and overflow rather than authored contrast.
const forcedReport = [];
{
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    forcedColors: 'active',
    reducedMotion: 'reduce',
    serviceWorkers: 'block'
  });
  const page = await context.newPage();
  await runSeries(
    [
      ['home', '/index.html'],
      ['lesson', '/lesson.html?course=html&lesson=html-01'],
      ['workspace', '/lesson.html?course=html&lesson=html-01#code'],
      ['progress', '/progress.html']
    ],
    async ([name, url]) => {
      await page.goto(`${server.url}${url}`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const metrics = await page.evaluate(MEASURE);
      forcedReport.push({ page: name, ...metrics });
    }
  );
  await context.close();
}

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

await browser.close();
await server.close();

const totals = {
  renders: report.length,
  overflow: report.filter((entry) => entry.overflow.doc > 0 || entry.overflow.body > 0).length,
  outside: report.filter((entry) => entry.outside.length > 0).length,
  smallTouchTargets: report.filter((entry) => (entry.width <= 1024 || entry.touch) && entry.smallControls.length).length,
  compactDesktopControls: report.filter((entry) => entry.width > 1024 && !entry.touch && entry.smallControls.length).length,
  desktopTargetsBelow24: report.filter((entry) => entry.width > 1024 && !entry.touch &&
    entry.smallControls.some(({ w, h }) => w < 24 || h < 24)).length,
  emptyLinks: report.reduce((sum, entry) => sum + entry.emptyLinks, 0),
  contrastFailures: report.reduce((sum, entry) => sum + entry.contrast.failures.length, 0),
  unknownContrast: report.reduce((sum, entry) => sum + entry.contrast.unknown, 0),
  duplicateIds: report.filter((entry) => entry.duplicateIds.length > 0).length,
  h1NotOne: report.filter((entry) => entry.h1Count !== 1).length,
  asymmetricShells: report.reduce((sum, entry) => sum + entry.symmetry.shellMismatches.length, 0),
  gridGaps: report.reduce((sum, entry) => sum + entry.gridGaps.length, 0),
  wideText: report.filter((entry) => entry.wideText.length > 0).length,
  paragraphIssues: [...report, ...staticWide].reduce((sum, entry) => sum + entry.paragraphIssues.length, 0),
  longProse: [...report, ...staticWide].reduce((sum, entry) => sum + entry.longProse.length, 0),
  proseParagraphs: [...report, ...staticWide].reduce((sum, entry) => sum + entry.proseMeasured.length, 0),
  maxProseChars: Math.max(0, ...[...report, ...staticWide].flatMap((entry) => entry.proseMeasured.map((item) => item.maxChars))),
  forcedOverflow: forcedReport.filter((entry) => entry.overflow.doc > 0 || entry.overflow.body > 0).length,
  forcedOutside: forcedReport.filter((entry) => entry.outside.length > 0).length,
  forcedDuplicateIds: forcedReport.filter((entry) => entry.duplicateIds.length > 0).length,
  forcedH1NotOne: forcedReport.filter((entry) => entry.h1Count !== 1).length,
  staticPages: staticWide.length,
  staticWideText: staticWide.reduce((sum, entry) => sum + entry.wideText.length, 0),
  focusIssues: focusIssues.length,
  reducedMotionTransition: reducedMotion,
  proseFixtureFailures: proseFixtures.filter((fixture) => !fixture.pass).length
};

const source = {
  sha: (() => {
    try {
      return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    } catch {
      return null;
    }
  })(),
  root: rootOverride || 'working tree',
  node: process.version,
  platform: process.platform,
  engine: `chromium ${browserVersion}`
};
const auditReport = {
  generatedAt: new Date().toISOString(),
  source,
  totals,
  proseFixtures,
  forcedColors: forcedReport.map(({ page, overflow, outside, duplicateIds, h1Count }) => ({ page, overflow, outside, duplicateIds, h1Count })),
  cases: [...report, ...staticWide]
};
if (cli.out) {
  const target = resolve(String(cli.out));
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(auditReport, null, 2)}\n`);
  console.log(`Wrote ${target}`);
}

console.log(JSON.stringify(totals, null, 2));
const required = [
  'overflow', 'outside', 'smallTouchTargets', 'desktopTargetsBelow24', 'emptyLinks', 'contrastFailures', 'duplicateIds',
  'h1NotOne', 'asymmetricShells', 'gridGaps', 'wideText', 'paragraphIssues', 'longProse', 'staticWideText',
  'focusIssues', 'proseFixtureFailures', 'forcedOverflow', 'forcedOutside', 'forcedDuplicateIds', 'forcedH1NotOne'
];
const violations = required.filter((key) => totals[key] > 0);
if (Number.parseFloat(reducedMotion) > 0.001) violations.push('reducedMotionTransition');
if (violations.length) {
  console.error(`UI requirements failed: ${violations.join(', ')}`);
  process.exitCode = 1;
}

for (const entry of staticWide) {
  const details = [
    ...entry.wideText.map((item) => `${item.sel}:${item.chars}ch`),
    ...entry.longProse.map((item) => `${item.sel}:${item.lines} lines, ${item.longLines} over 76ch`),
    ...entry.paragraphIssues
  ];
  if (details.length) console.log(`light ${entry.width} ${entry.page}: ${details.join(', ')}`);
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
    entry.wideText.length ? `wide:${entry.wideText.length}` : '',
    entry.longProse.length ? `long-prose:${entry.longProse.length}` : '',
    entry.paragraphIssues.join(', ')
  ].filter(Boolean);
  if (issues.length) {
    console.log(`${entry.theme} ${entry.width} ${entry.page}: ${issues.join(' ')}`);
  }
}

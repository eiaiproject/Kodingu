import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { projects } from '../assets/js/data/data-projects.js';
import { extraChallenges } from '../assets/js/data/data-challenges.js';
import { runSeries } from './series.mjs';

async function checkViewport(page, width, assert, label) {
  await page.setViewportSize({ width, height: 844 });
  const result = await page.evaluate(() => ({
    width: innerWidth,
    overflow: document.documentElement.scrollWidth - innerWidth,
    metadata: document.querySelector('meta[name="viewport"]')?.content,
    title: document.title,
    lang: document.documentElement.lang,
    charset: document.characterSet
  }));
  assert(result.width === width && result.overflow <= 1 &&
    result.metadata?.includes('width=device-width') &&
    result.metadata?.includes('initial-scale=1') && result.title && result.lang &&
    result.charset === 'UTF-8', label + ': standalone viewport and metadata at ' + width,
  JSON.stringify(result));
}

async function recipe(page, assert, label) {
  const result = await page.evaluate(() => ({
    headers: document.querySelectorAll('main header h1').length,
    intro: document.querySelector('main header p')?.textContent.trim(),
    ingredients: document.querySelectorAll('main ul > li').length,
    steps: document.querySelectorAll('main ol > li').length,
    note: document.querySelector('main aside')?.textContent.trim(),
    target: document.querySelector('a[href="#top"]')?.getAttribute('href'),
    targetExists: Boolean(document.getElementById('top'))
  }));
  assert(result.headers === 1 && result.intro && result.ingredients >= 4 &&
    result.steps >= 3 && result.note && result.target === '#top' && result.targetExists,
  label + ': recipe semantics and content', JSON.stringify(result));
  const link = page.locator('a[href="#top"]');
  await link.focus();
  await link.press('Enter');
  assert(await page.evaluate(() => location.hash === '#top' && scrollY === 0),
    label + ': native recipe jump returns to top');
}

async function reading(page, assert, label) {
  await page.setViewportSize({ width: 1280, height: 844 });
  const result = await page.evaluate(() => {
    const article = document.querySelector('article');
    const box = article.getBoundingClientRect();
    const body = getComputedStyle(document.body);
    const quote = getComputedStyle(document.querySelector('blockquote'));
    const link = getComputedStyle(document.querySelector('a'));
    const bodySize = Number.parseFloat(body.fontSize);
    return {
      centered: Math.abs(box.left + box.width / 2 - innerWidth / 2) < 1,
      width: box.width,
      ratio: Number.parseFloat(body.lineHeight) / bodySize,
      lede: Number.parseFloat(getComputedStyle(document.querySelector('.lede')).fontSize) > bodySize,
      quote: ['Top', 'Bottom'].every((side) =>
        Number.parseFloat(quote['border' + side + 'Width']) > 0 &&
        quote['border' + side + 'Style'] === 'solid' && quote['padding' + side] === '16px'),
      link: link.color === 'rgb(178, 58, 47)' && link.textDecorationLine.includes('underline')
    };
  });
  assert(result.centered && Math.abs(result.width - 608) < 1 && result.ratio >= 1.65 - 0.01 &&
    result.lede && result.quote && result.link, label + ': reading rubric', JSON.stringify(result));
  await runSeries([639, 640, 641], async (width) => {
    await page.setViewportSize({ width, height: 844 });
    const padding = await page.locator('article').evaluate((node) =>
      ['Top', 'Right', 'Bottom', 'Left'].map((side) => getComputedStyle(node)['padding' + side]));
    assert(padding.every((value) => value === (width <= 640 ? '16px' : '32px')),
      label + ': reading padding at ' + width, JSON.stringify(padding));
  });
  const link = page.locator('a[href="#top"]');
  await link.focus();
  assert(await link.evaluate((node) => getComputedStyle(node).outlineStyle !== 'none'),
    label + ': reading keyboard focus visible');
  await link.press('Enter');
  assert(await page.evaluate(() => location.hash === '#top' && scrollY === 0),
    label + ': native reading jump returns to top');
}

async function counter(page, assert, label) {
  const expectedState = async (count) => {
    const value = await page.evaluate(() => ({
      label: document.querySelector('#count').textContent.trim(),
      list: [...document.querySelectorAll('#notes > li')].map((node) => node.textContent.trim()),
      disabled: document.querySelector('#reset').disabled
    }));
    assert(value.label === count + (count === 1 ? ' note' : ' notes') &&
      value.list.length === count && value.list.every((text, index) => text === 'Note ' + (index + 1)) &&
      value.disabled === (count === 0), label + ': counter state ' + count, JSON.stringify(value));
  };
  await expectedState(0);
  await page.locator('#add').click();
  await expectedState(1);
  await page.locator('#add').press('Enter');
  await expectedState(2);
  await page.locator('#reset').press('Space');
  await expectedState(0);
  await page.locator('#add').press('Enter');
  await expectedState(1);
  await page.locator('#reset').click();
  await expectedState(0);
}

async function studio(page, assert, label) {
  const landmarks = await page.evaluate(() =>
    document.querySelectorAll('body > header').length === 1 &&
    document.querySelectorAll('main').length === 1 &&
    document.querySelectorAll('body > footer').length === 1 &&
    document.querySelectorAll('.work-card').length >= 2 &&
    ['work', 'contact'].every((id) => document.querySelectorAll('#' + id).length === 1 &&
      Boolean(document.querySelector('nav a[href="#' + id + '"]'))));
  assert(landmarks, label + ': studio landmarks and navigation targets');
  await runSeries([719, 720, 721, 1280], async (width) => {
    await page.setViewportSize({ width, height: 844 });
    const columns = await page.locator('.work-grid').evaluate((node) =>
      getComputedStyle(node).gridTemplateColumns.split(' ').length);
    assert(columns === (width < 720 ? 1 : 2), label + ': studio grid at ' + width);
  });
  const skip = page.locator('.skip-link');
  await skip.focus();
  await skip.press('Enter');
  assert(await page.evaluate(() => document.activeElement === document.getElementById('main')),
    label + ': native skip link transfers focus to main');
  const toggle = page.locator('#contact-toggle');
  const state = async (expanded) => {
    assert(await toggle.getAttribute('aria-expanded') === String(expanded) &&
      await page.locator('#contact-note').isVisible() === expanded &&
      (await toggle.textContent()).trim() === (expanded ? 'Hide contact note' : 'Contact note'),
    label + ': disclosure state ' + expanded);
  };
  await state(false);
  await toggle.press('Enter');
  await state(true);
  await toggle.press('Space');
  await state(false);
  await toggle.click();
  await state(true);
  await toggle.click();
  await state(false);
}

const procedures = [recipe, reading, counter, studio];

// Run real downloaded documents as top-level file URLs, with mobile emulation
// where supported. No preview reconstruction or learner script permission changes.
export async function verifyProjects(browser, base, assert) {
  const directory = await mkdtemp(join(tmpdir(), 'kodingu-projects-'));
  const desktop = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true,
    viewport: { width: 1280, height: 844 } });
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    ...(browser.browserType().name() === 'firefox' ? {} : { isMobile: true, hasTouch: true })
  });
  try {
    const app = await desktop.newPage();
    const file = await desktop.newPage();
    const phone = await mobile.newPage();
    const errors = [];
    file.on('pageerror', (error) => errors.push(error.message));
    phone.on('pageerror', (error) => errors.push(error.message));
    await runSeries(projects, async (project, index) => {
      const label = project.id;
      const ids = project.rubric.map((criterion) => criterion.id);
      assert(new Set(ids).size === ids.length && project.rubric.length === project.requirements.length &&
        project.requirements.every((requirement) => project.rubric.filter((item) =>
          item.requirement === requirement && item.test && item.expected).length === 1),
      label + ': explicit rubric identity and procedure');
      await app.goto(base + '/project.html?project=' + project.id);
      await app.locator('#project-editor').waitFor();
      const editor = app.locator('#project-editor');
      const download = async (name, source) => {
        await editor.fill(source);
        const pending = app.waitForEvent('download');
        await app.locator('#download-project').click();
        const target = join(directory, label + '-' + name + '.html');
        await (await pending).saveAs(target);
        const saved = await readFile(target, 'utf8');
        assert(saved === source, label + ': exact download parity (' + name + ')');
        return pathToFileURL(target).href;
      };
      const starterUrl = await download('starter', project.starter);
      await phone.goto(starterUrl);
      await checkViewport(phone, 390, assert, label + ' starter');
      const referenceUrl = await download('reference', project.referenceSolution);
      await phone.goto(referenceUrl);
      await checkViewport(phone, 390, assert, label + ' reference mobile');
      await file.goto(referenceUrl);
      await runSeries([320, 390, 768, 1280], (width) =>
        checkViewport(file, width, assert, label + ' reference'));
      await procedures[index](file, assert, label + ' reference');
      // A meaningful valid content variation must still work without matching the reference text.
      const variations = [
        ['Lemon chickpea salad', 'Lemon and parsley salad'],
        ['Notes on a quiet page', 'An afternoon of reading'],
        ['Field notes counter', 'Reading notes counter'],
        ['Harbor Letter Studio', 'Maple Letter Studio']
      ];
      const [from, to] = variations[index];
      const alternative = project.referenceSolution.replaceAll(from, to);
      assert(alternative !== project.referenceSolution, label + ': alternative differs from reference');
      const alternativePath = join(directory, label + '-alternative.html');
      await writeFile(alternativePath, alternative);
      await file.goto(pathToFileURL(alternativePath).href);
      await procedures[index](file, assert, label + ' alternative');
    });
    const tabs = extraChallenges.find((challenge) => challenge.id === 'extra-js-01');
    const tabsPath = join(directory, 'tabs.html');
    await writeFile(tabsPath, '<!doctype html><html lang="en"><meta charset="UTF-8"><title>Tabs</title>' +
      tabs.preview + '<script>' + tabs.solution + '</script></html>');
    await file.goto(pathToFileURL(tabsPath).href);
    await file.locator('#tab-notes').focus();
    await file.keyboard.press('ArrowLeft');
    assert(await file.evaluate(() => document.activeElement.id === 'tab-list' &&
      document.querySelector('#tab-list').tabIndex === 0 &&
      !document.querySelector('#panel-list').hidden && document.querySelector('#panel-notes').hidden),
    'tabs reference: native ArrowLeft wraps focus and panel state');
    await file.keyboard.press('Home');
    assert(await file.evaluate(() => document.activeElement.id === 'tab-notes' &&
      document.querySelector('#tab-notes').getAttribute('aria-selected') === 'true' &&
      document.querySelector('#tab-list').tabIndex === -1),
    'tabs reference: native Home restores the first tab');
    await file.keyboard.press('Tab');
    assert(await file.evaluate(() => document.activeElement.id === 'panel-notes'),
      'tabs reference: Tab enters the active panel, not the inactive tab');
    assert(errors.length === 0, 'standalone project and tabs references have no page errors', errors.join(' | '));
  } finally {
    await desktop.close();
    await mobile.close();
    await rm(directory, { recursive: true, force: true });
  }
}

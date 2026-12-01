import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runSeries } from './series.mjs';

export function curriculumCases(lesson) {
  const { solution } = lesson.challenge;
  switch (lesson.id) {
    case 'css-03': {
      const [specific, general, dark, blue] = solution.split('\n\n');
      return [
        ['old specificity order', [general, specific, dark, blue].join('\n\n'), 'The p.note rule comes before .note'],
        ['first pair ties', solution.replace('p.note', '.note'), 'The p.note rule comes before .note'],
        ['reversed tag order', [specific, general, blue, dark].join('\n\n'), 'The rendered tag is blue'],
        ['invalid tag color', solution.replace(/#275da8;(?=\n}$)/, 'bad-color;'), 'The rendered tag is blue'],
        ['overriding rule', solution + '\np.note { color: black; }', 'The rendered note is vermilion'],
        ['importance confounds specificity', solution.replace('#b23a2f;', '#b23a2f !important;'), 'neither color marked important'],
        ['equivalent formatting', solution.replaceAll(';\n}', '}'), null]
      ];
    }
    case 'css-15':
      return [
        ['old reduced selector', solution.replace('  }\n  .card:hover {', ''), 'The reduced-motion query declares transform: none'],
        ['missing transition override', solution.replace('    transition: none;', ''), 'The reduced-motion query declares transition: none'],
        ['grouped override and seconds', groupedMotion(solution), null]
      ];
    case 'html-24':
      return [
        ['wrong slot width', solution.replace('100vw, 50vw', '50vw, 50vw'), 'sizes estimates 100vw through 600px'],
        ['equivalent sizes whitespace', solution.replace('max-width: 600px) 100vw, 50vw', ' max-width:600px )   100vw , 50vw'), null]
      ];
    case 'html-31':
      return [
        ['old combined accessible name', solution.replace('chart-title" aria-describedby="chart-desc', 'chart-title chart-desc'), 'The title and description are linked'],
        ['duplicate ID', solution.replace('</body>', '<p id="chart-desc">Duplicate</p></body>'), 'The title and description are linked'],
        ['attribute order and whitespace', solution.replace('aria-labelledby="chart-title" aria-describedby="chart-desc"', 'aria-describedby=" chart-desc " aria-labelledby=" chart-title "'), null]
      ];
    case 'js-15':
      return [
        ['success-only output', solution.replace("    status.textContent = 'Could not load the notes.';", "    status.textContent = 'Loaded.';"), 'A rejected promise shows the failure message.'],
        ['invalid payload ignored', solution.replace('    const data = JSON.parse(payload);', '    const data = JSON.parse(await loadPayload(\'ready\'));\n    if (!payload) return;'), 'A fulfilled invalid payload shows the failure message.'],
        ['missing recovery for rejection', solution.replace('  } catch {', "  } catch {\n    if (scenario === 'offline') return;"), 'A rejected promise shows the failure message.'],
        ['equivalent concatenation', solution.replace('`${data.count} notes`', "data.count + ' notes'"), null]
      ];
    default:
      return [];
  }
}

function groupedMotion(solution) {
  return solution
    .replace('150ms', '0.15s')
    .replace('  .card {\n    transition: none;\n  }\n  .card:hover {', '  .card, .card:hover {\n    transition: none;');
}

async function measureMotion(page, preview, css, preference) {
  await page.emulateMedia({ reducedMotion: preference });
  await page.mouse.move(0, 0);
  await page.setContent(preview);
  await page.addStyleTag({ content: css });
  const card = page.locator('.card');
  const read = () => card.evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      y: style.transform === 'none' ? 0 : new DOMMatrix(style.transform).m42,
      transform: style.transform,
      property: style.transitionProperty,
      duration: Number.parseFloat(style.transitionDuration) * 1000
    };
  });
  const rest = await read();
  await card.hover();
  await page.waitForFunction(() => document.querySelector('.card').getAnimations().every(
    (animation) => animation.playState === 'finished'
  ), null, { timeout: 2000 });
  return { rest, hover: await read() };
}

async function checkMotion(page, lesson, assert) {
  const { solution } = lesson.challenge;
  const transitionOff = (state) => state.property === 'none' || state.duration === 0;
  const liftWithTransition = ({ rest, hover }) =>
    rest.y === 0 && Math.abs(hover.y + 2) < 0.05 && hover.property === 'transform' && hover.duration === 150;
  const stillWithoutTransition = ({ rest, hover }) =>
    rest.y === 0 && hover.y === 0 && rest.transform === 'none' && hover.transform === 'none' &&
    transitionOff(rest) && transitionOff(hover);
  const higherSpecificity = solution +
    '\n@media (prefers-reduced-motion: reduce) { .card.card:hover { transform: translateY(-4px); } }';
  const overridden = await measureMotion(page, lesson.preview, higherSpecificity, 'reduce');
  assert(Math.abs(overridden.hover.y + 4) < 0.05,
    'css-15: native reduced-motion hover can differ from a matching authored declaration');

  const cases = [
    ['authored', solution, stillWithoutTransition],
    ['old', curriculumCases(lesson)[0][1], ({ hover }) => Math.abs(hover.y + 2) < 0.05 && transitionOff(hover)],
    ['missing transition removal', curriculumCases(lesson)[1][1], ({ hover }) => hover.y === 0 && !transitionOff(hover)],
    ['grouped', groupedMotion(solution), stillWithoutTransition]
  ];
  await runSeries(cases, async ([label, css, reducedExpectation]) => {
    await runSeries([
      ['no-preference', liftWithTransition],
      ['reduce', reducedExpectation]
    ], async ([preference, matches]) => {
      const motion = await measureMotion(page, lesson.preview, css, preference);
      assert(matches(motion), `css-15: ${label} / ${preference} ${JSON.stringify(motion)}`);
    });
  });
}

async function checkTechnicalExamples(page, lessons, directory, assert) {
  const find = (id) => lessons.find(({ lesson }) => lesson.id === id).lesson;
  const formFile = join(directory, 'email.html');
  await writeFile(formFile, find('html-12').challenge.solution);
  await runSeries([null, ''], async (action) => {
    await page.goto(pathToFileURL(formFile).href);
    const form = page.locator('form');
    if (action === '') await form.evaluate((node) => node.setAttribute('action', ''));
    const email = form.getByRole('textbox', { name: 'Email' });
    const submit = form.getByRole('button');
    await submit.click();
    const empty = await email.evaluate((node) => node.validity.valueMissing);
    await email.fill('invalid');
    await submit.click();
    const invalid = await email.evaluate((node) => node.validity.typeMismatch);
    const stayed = new URL(page.url()).search === '';
    await email.fill('ada@example.com');
    await Promise.all([page.waitForURL(/\?email=ada%40example\.com$/), submit.click()]);
    assert(empty && invalid && stayed, `html-12: ${action === null ? 'omitted' : 'empty'} action validates and defaults to a local GET query`);
  });

  await page.goto('about:blank');
  await page.setContent(find('html-31').challenge.solution);
  const image = page.getByRole('img', { name: 'A vermilion bar', exact: true });
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send('Accessibility.getFullAXTree');
  const svg = nodes.find((node) => node.role.value === 'image' && node.name?.value === 'A vermilion bar');
  assert(await image.count() === 1 && svg?.description?.value === 'A red rectangle on a paper background.',
    'html-31: Chromium exposes the SVG name and description separately');
  await session.detach();

  await page.setContent(curriculumCases(find('html-31'))[0][1]);
  assert(await page.getByRole('img', { name: 'A vermilion bar A red rectangle on a paper background.', exact: true }).count() === 1,
    'html-31: the previous solution adds the description text to the accessible name');

  const cascade = find('css-03');
  const cascadeCases = [['authored', cascade.challenge.solution], ...curriculumCases(cascade).slice(0, 3)];
  await runSeries(cascadeCases, async ([name, css]) => {
    await page.setContent(cascade.preview);
    await page.addStyleTag({ content: css });
    const colors = await page.evaluate(() => ['p.note', '.tag'].map(
      (selector) => getComputedStyle(document.querySelector(selector)).color
    ));
    const expectedNote = name === 'first pair ties' ? 'rgb(39, 93, 168)' : 'rgb(178, 58, 47)';
    const expectedTag = name === 'reversed tag order' ? 'rgb(31, 29, 26)' : 'rgb(39, 93, 168)';
    assert(colors[0] === expectedNote && colors[1] === expectedTag,
      `css-03: ${name} renders note and tag as ${colors.join(' / ')}`);
  });

  await page.setContent('<div style="font-size:16px"><p style="font-size:1.25em;padding:1em"></p></div>');
  const units = await page.locator('p').evaluate((node) => {
    const style = getComputedStyle(node);
    return [style.fontSize, style.paddingTop];
  });
  assert(units.every((value) => value === '20px'), `css-05: inherited font size and own-size padding compute to ${units.join('/')}`);

  await page.setContent('<form><input name="topic" value="html"><input name="topic" value="css"><button name="intent" value="save">Save</button></form>');
  const entries = await page.locator('form').evaluate((form) => {
    let result;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const plain = new FormData(form);
      const withButton = new FormData(form, event.submitter);
      result = [plain.getAll('topic'), plain.has('intent'), withButton.get('intent')];
    });
    form.querySelector('button').click();
    return result;
  });
  assert(entries[0].length === 2 && entries[0][0] === 'html' && entries[0][1] === 'css' && !entries[1] && entries[2] === 'save',
    'js-17: real submit event preserves repeated values and includes the named button only when supplied');

  const states = find('css-17');
  await page.mouse.move(0, 0);
  await page.setContent(states.preview);
  await page.addStyleTag({ content: states.challenge.solution });
  const link = page.locator('.link');
  const readColor = () => link.evaluate((node) => getComputedStyle(node).color);
  const restColor = await readColor();
  await link.hover();
  assert(restColor !== 'rgb(178, 58, 47)' && await readColor() === 'rgb(178, 58, 47)',
    'css-17: native pointer hover changes the rendered link color');
  await page.mouse.move(0, 0);
  await page.keyboard.press('Tab');
  assert(await link.evaluate((node) => {
    const style = getComputedStyle(node);
    return document.activeElement === node && node.matches(':focus-visible') &&
      style.outlineStyle === 'solid' && style.outlineColor === 'rgb(178, 58, 47)' &&
      style.outlineWidth === '2px' && style.outlineOffset === '2px';
  }), 'css-17: native Tab focus renders the declared focus-visible outline');

  const type = find('css-19');
  await runSeries([320, 1280], (width) => runSeries([1, 2], async (zoom) => {
    await page.setViewportSize({ width, height: 720 });
    await page.setContent(type.preview);
    await page.addStyleTag({ content: type.challenge.solution + `\nhtml { zoom: ${zoom}; }` });
    const geometry = await page.evaluate(() => ({
      maxWidth: getComputedStyle(document.querySelector('.lede')).maxWidth,
      client: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth
    }));
    assert(Number.parseFloat(geometry.maxWidth) > 0 && geometry.scroll === geometry.client,
      `css-19: 60ch measure fits at ${width}px and CSS zoom ${zoom * 100}% ${JSON.stringify(geometry)}`);
  }));
}

async function checkGuide(browser, base, directory, assert) {
  const source = await browser.newContext({ javaScriptEnabled: false, serviceWorkers: 'block' });
  const guide = await source.newPage();
  const names = new Map([['index.html', 'text/html'], ['styles.css', 'text/css'], ['script.js', 'text/javascript']]);
  try {
    const routes = ['/guides/your-own-website', '/guides/your-own-website.html'];
    await runSeries(routes, async (path) => {
      const response = await guide.goto(base + path);
      assert(response?.ok() && await guide.locator('code[data-example-file]').count() === 3,
        `guide: ${path} serves three examples without JavaScript`);
    });
    await runSeries([...names.keys()], async (name) => {
      const snippet = await guide.locator(`code[data-example-file="${name}"]`).textContent();
      await writeFile(join(directory, name), snippet);
    });
  } finally {
    await source.close();
  }

  const server = createServer(async (request, response) => {
    const name = request.url.slice(1);
    if (!names.has(name)) {
      response.writeHead(request.url === '/favicon.ico' ? 204 : 404).end();
      return;
    }
    response.writeHead(200, { 'Content-Type': names.get(name) }).end(await readFile(join(directory, name)));
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  try {
    await runSeries([
      `http://127.0.0.1:${server.address().port}/index.html`,
      pathToFileURL(join(directory, 'index.html')).href
    ], async (url) => {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      try {
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (message.type() === 'error') errors.push(message.text());
        });
        page.on('requestfailed', (request) => errors.push(request.url()));
        page.on('response', (response) => {
          if (!response.ok()) errors.push(response.url());
        });
        await page.goto(url);
        const count = page.locator('#count');
        const sequence = [await count.textContent()];
        await runSeries(['add', 'add', 'reset', 'add'], async (id) => {
          await page.locator('#' + id).click();
          sequence.push(await count.textContent());
        });
        await page.reload();
        await page.keyboard.press('Tab');
        const focus = await page.evaluate(() => ({
          id: document.activeElement.id,
          visible: document.activeElement.matches(':focus-visible') &&
            getComputedStyle(document.activeElement).outlineStyle === 'solid'
        }));
        await page.keyboard.press('Enter');
        const enter = await count.textContent();
        await page.keyboard.press('Tab');
        const resetFocused = await page.locator('#reset').evaluate((node) => node === document.activeElement);
        await page.keyboard.press('Space');
        const space = await count.textContent();
        const protocol = new URL(url).protocol;
        assert(sequence.join('/') === '0 notes/1 note/2 notes/0 notes/1 note' && !errors.length,
          `guide: ${protocol} click sequence ${sequence.join(' → ')}`, errors.join(' | '));
        assert(focus.id === 'add' && focus.visible && enter === '1 note' && resetFocused && space === '0 notes',
          `guide: ${protocol} Tab, focus ring, Enter to add and Space to reset`);
        await runSeries([1280, 320], async (width) => {
          await page.setViewportSize({ width, height: 800 });
          const layout = await page.evaluate(() => ({
            background: getComputedStyle(document.body).backgroundColor,
            direction: getComputedStyle(document.querySelector('.actions')).flexDirection,
            fits: document.documentElement.scrollWidth === document.documentElement.clientWidth
          }));
          assert(layout.background === 'rgb(248, 247, 244)' && layout.fits &&
            layout.direction === (width === 320 ? 'column' : 'row'),
          `guide: ${protocol} stylesheet applies and layout fits at ${width}px`, JSON.stringify(layout));
        });
      } finally {
        await page.close();
      }
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

export async function verifyCurriculum(browser, base, lessons, assert) {
  const directory = await mkdtemp(join(tmpdir(), 'kodingu-curriculum-'));
  const page = await browser.newPage();
  try {
    await checkMotion(page, lessons.find(({ lesson }) => lesson.id === 'css-15').lesson, assert);
    await checkTechnicalExamples(page, lessons, directory, assert);
    await checkGuide(browser, base, directory, assert);
  } finally {
    await page.close();
    await rm(directory, { recursive: true, force: true });
  }
}

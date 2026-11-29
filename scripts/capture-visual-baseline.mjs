import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = new Map(
  process.argv.slice(2).map((argument) => {
    const [key, ...rest] = argument.split('=');
    return [key.replace(/^--/, ''), rest.join('=')];
  })
);

const root = resolve(args.get('root') || '.visual-baseline');
const out = resolve(args.get('out') || 'artifacts/audit/baseline');
const widths = [1440, 390];
const themes = ['light', 'dark'];
const pages = [
  { id: 'home', path: '/index.html' },
  { id: 'catalog', path: '/catalog.html' },
  { id: 'course-html', path: '/course.html?course=html' },
  { id: 'projects', path: '/projects.html' },
  { id: 'progress', path: '/progress.html' },
  { id: 'lesson-learn', path: '/lesson.html?course=html&lesson=html-01' },
  { id: 'lesson-workspace', path: '/lesson.html?course=html&lesson=html-01', workspace: true }
];

const { startServer } = await import(pathToFileURL(join(root, 'scripts/dev-server.mjs')).href);
const server = await startServer({ port: 0 });
const base = server.url;
const browser = await chromium.launch();
const manifest = [];

for (const theme of themes) {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      serviceWorkers: 'block',
      reducedMotion: 'reduce'
    });
    await context.addInitScript((value) => localStorage.setItem('kodingu.theme', value), theme);
    const page = await context.newPage();
    for (const target of pages) {
      await page.goto(`${base}${target.path}`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      if (target.workspace) {
        const codeTab = page.locator('#tab-code');
        if (await codeTab.count()) await codeTab.click();
        await page.locator('#editor-code').scrollIntoViewIfNeeded();
      }
      const dir = join(out, theme, String(width));
      await mkdir(dir, { recursive: true });
      await page.screenshot({ path: join(dir, `${target.id}.png`), fullPage: !target.workspace });
      const size = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
        ...(document.querySelector('#editor-code')?.getClientRects().length ? {
          editorWidth: Math.round(document.querySelector('#editor-code').getBoundingClientRect().width),
          previewWidth: Math.round(document.querySelector('#editor-frame').getBoundingClientRect().width)
        } : {})
      }));
      manifest.push({ theme, width, page: target.id, ...size });
    }
    await context.close();
  }
}

await browser.close();
await server.close();
await writeFile(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Captured ${manifest.length} baseline screenshots in ${out}`);

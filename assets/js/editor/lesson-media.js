import { parseLearnerDocument } from '../core/inert-document.js';
// Opaque preview frames cannot use the site's offline cache. Resolve only the
// files supplied by the lesson in the parent, then pass their contents to it.
const files = new Map();
const MAX_CACHED_FILES = 8;

function readDataUrl(path) {
  if (!files.has(path)) {
    const file = fetch('/' + path, { signal: AbortSignal.timeout(8000) }).then(async (response) => {
      if (!response.ok) throw new Error(`Could not load ${path}`);
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    }).catch(() => {
      files.delete(path);
      return path;
    });
    files.set(path, file);
    if (files.size > MAX_CACHED_FILES) files.delete(files.keys().next().value);
  }
  return files.get(path);
}

export async function embedLessonMedia(html, lesson, signal) {
  if (signal?.aborted) throw new DOMException('Preview cancelled.', 'AbortError');
  if (navigator.onLine && !lesson.previewDownloads) return html;
  const assets = new Set(lesson.previewAssets);
  const resolveFile = (value) => assets.has(value) ? readDataUrl(value) : value;
  const doc = parseLearnerDocument(html);
  await Promise.all(Array.from(doc.querySelectorAll('img, source, video, track, a'), async (node) => {
    const attributes = ['src', 'poster', 'href'].map(async (attr) => {
      const value = node.getAttribute(attr);
      if (!assets.has(value)) return;
      if (attr === 'href' && node.hasAttribute('download') && !node.download) node.download = value;
      node.setAttribute(attr, await resolveFile(value));
    });
    await Promise.all(attributes);
    const srcset = node.getAttribute('srcset');
    if (srcset && !srcset.includes('data:')) {
      const candidates = await Promise.all(srcset.split(',').map(async (candidate) => {
        const [path, ...descriptor] = candidate.trim().split(/\s+/);
        return [await resolveFile(path), ...descriptor].join(' ');
      }));
      node.setAttribute('srcset', candidates.join(', '));
    }
  }));
  if (signal?.aborted) throw new DOMException('Preview cancelled.', 'AbortError');
  return '<!doctype html>' + doc.documentElement.outerHTML;
}

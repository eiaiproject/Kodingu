import { runJavaScriptLesson } from '../editor/js-runner.js';

// Project Run is a bounded, classic-script snapshot, not a reproduction of
// parser-time script execution or an unrestricted website. Preserve the
// authored document context needed by supported inline scripts.
export async function buildProjectPreview(raw, signal) {
  const doc = new DOMParser().parseFromString(String(raw || ''), 'text/html');
  const scripts = [];
  let unsupported = false;
  for (const node of doc.querySelectorAll('script')) {
    const type = (node.getAttribute('type') || '').trim().toLowerCase();
    if (['application/ld+json', 'application/json'].includes(type) && !node.hasAttribute('src')) continue;
    if (node.hasAttribute('src') || !['', 'text/javascript', 'application/javascript'].includes(type)) unsupported = true;
    else scripts.push(node.textContent);
    node.remove();
  }
  // Do not carry navigation directives, external resources or author CSP
  // changes into the executable profile. The original download is untouched.
  doc.querySelectorAll('base, link, meta[http-equiv]').forEach((node) => node.remove());
  doc.querySelectorAll('[data-kodingu-runner], #kodingu-runner-source').forEach((node) => node.remove());
  if (!doc.documentElement.lang) doc.documentElement.lang = 'en';
  if (!doc.title) doc.title = 'Project preview';
  if (!doc.querySelector('meta[charset]')) {
    const charset = doc.createElement('meta');
    charset.setAttribute('charset', 'utf-8');
    doc.head.prepend(charset);
  }
  if (!doc.querySelector('meta[name="viewport"]')) {
    const viewport = doc.createElement('meta');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width, initial-scale=1';
    doc.head.append(viewport);
  }
  const html = '<!DOCTYPE html>' + doc.documentElement.outerHTML;
  if (html.length > 2 * 1024 * 1024) return { html: '', error: new Error('This project is too large for the snapshot. Download and open it locally.'), logs: [] };
  if (unsupported) return { html, error: new Error('This snapshot supports inline classic scripts only. Download the project to test other script types or external scripts.'), logs: [] };
  if (!scripts.some((script) => script.trim())) return { html, error: null, logs: [] };
  const result = await runJavaScriptLesson(scripts.join('\n;\n'), doc.body.innerHTML, [], { signal, documentProfile: html });
  // Concatenated scripts do not have an exact mapping to original HTML lines.
  if (result.error) { delete result.error.line; delete result.error.column; }
  result.doc.querySelectorAll('meta[http-equiv="Content-Security-Policy" i]').forEach((node) => node.remove());
  return { html: '<!DOCTYPE html>' + result.doc.documentElement.outerHTML, error: result.error, logs: result.logs || [], droppedLogs: result.droppedLogs || 0 };
}

// CSS lessons use the same standards-mode fixture for preview and checks.
export function buildCssDocument(raw, preview) {
  if (/<\/style[\s/>]/i.test(raw)) throw new Error('The CSS contains a closing style tag. Enter CSS declarations without HTML tags.');
  const doc = new DOMParser().parseFromString('<!DOCTYPE html>' + preview, 'text/html');
  const style = doc.createElement('style');
  style.textContent = raw;
  doc.head.append(style);
  return '<!DOCTYPE html>' + doc.documentElement.outerHTML;
}

export async function buildPreviewDocument(raw, options = {}) {
  const style = `<style>
    html { color-scheme: light; }
    body { margin: 0; padding: 1.25rem; background: #ffffff; color: #1f1d1a; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 15px; line-height: 1.6; }
    h1, h2, h3 { margin: 0 0 0.6rem; line-height: 1.2; font-weight: 600; }
    h1 { font-size: 1.6rem; }
    h2 { font-size: 1.25rem; }
    p { margin: 0 0 0.75rem; }
    ul, ol { margin: 0 0 0.75rem; padding-left: 1.25rem; }
    a { color: #b23a2f; }
    strong { font-weight: 600; }
    em { font-style: italic; }
  </style>`;
  const source = String(raw || '');
  if (options.language === 'js') {
    const preview = options.preview || '<h1>Preview</h1><p>Write a script and run it.</p>';
    const result = await runJavaScriptLesson(source, preview, [], { signal: options.signal });
    const html = result.doc.documentElement.outerHTML.replace('</head>', `${style}</head>`);
    return { html, error: result.error, logs: result.logs || [], droppedLogs: result.droppedLogs || 0 };
  }
  if (options.language === 'css') {
    const preview = options.preview || '<h1>Preview</h1><p>Write a rule and run it.</p>';
    return buildCssDocument(source, preview);
  }
  // Parse as a document rather than guessing from a closing head tag.
  // HTML teaching previews retain the readability stylesheet; the checker
  // still inspects the learner's raw document and never credits injected CSS.
  // codeql[js/xss-through-dom] the result is rendered in a sandboxed iframe.
  const doc = new DOMParser().parseFromString(source, 'text/html');
  // Place the baseline before the learner's styles so authored rules still win.
  doc.head.insertAdjacentHTML('afterbegin', style);
  return '<!DOCTYPE html>' + doc.documentElement.outerHTML;
}

// Parse complete learner documents without a browsing context. Unlike a
// connected iframe, this document cannot present or execute learner code.
// Never adopt its nodes into the application document; serialize only to a
// restricted frame. Keep the full document parser for head/body attributes.
export function parseLearnerDocument(source) {
  const doc = Document.parseHTMLUnsafe(String(source ?? ''));
  if (doc.defaultView !== null || doc.URL !== 'about:blank') throw new Error('Detached document became active.');
  return doc;
}

const IMAGE_PATHS = ['/cover.jpg', '/field-notes.jpg', '/field-notes-480.jpg', '/field-notes-960.jpg', '/images/seal.svg'];
const MEDIA_PATHS = ['/tour.mp4', '/tour-en.vtt'];
const FRAME_PATHS = ['/notes/field-notes', '/notes/field-notes.html'];

export function restrictedPreviewMarkup(source) {
  const doc = parseLearnerDocument(source);
  // A meta policy can only further restrict the inherited host policy. Keep
  // the explicit authored media exceptions, not the whole application origin.
  const urls = (paths) => paths.map((path) => location.origin + path).join(' ');
  const policy = doc.createElement('meta');
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = [
    "script-src 'none'", "worker-src 'none'", "connect-src 'none'",
    "object-src 'none'", "base-uri 'none'", "form-action 'none'",
    "font-src 'none'", "style-src 'unsafe-inline'",
    'img-src data: ' + urls(IMAGE_PATHS),
    'media-src data: ' + urls(MEDIA_PATHS),
    'frame-src ' + urls(FRAME_PATHS)
  ].join('; ');
  policy.dataset.kodinguPreviewPolicy = '';
  // Refresh can navigate even in a script-disabled sandbox. Do not alter the
  // original source or download. Ordinary learner links remain available.
  doc.querySelectorAll('meta[http-equiv="refresh" i]').forEach((node) => node.remove());
  for (const script of doc.querySelectorAll('script')) {
    const type = script.getAttribute('type')?.trim().toLowerCase();
    if (type !== 'application/ld+json' && type !== 'application/json') script.remove();
  }
  doc.head.prepend(policy);
  const doctype = doc.doctype ? new XMLSerializer().serializeToString(doc.doctype) : '';
  return doctype + doc.documentElement.outerHTML;
}

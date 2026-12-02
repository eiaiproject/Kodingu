// Parse complete learner documents without a browsing context. Unlike a
// connected iframe, this document cannot present or execute learner code.
// Never adopt its nodes into the application document; serialize only to a
// restricted frame. Keep the full document parser for head/body attributes.
export function parseLearnerDocument(source) {
  const doc = document.implementation.createHTMLDocument('');
  if (doc.defaultView !== null) throw new Error('Detached document unavailable.');
  doc.open();
  doc.write(String(source ?? '')); // NOSONAR: deliberately detached, never the active document
  doc.close();
  if (doc.defaultView !== null) throw new Error('Detached document became active.');
  return doc;
}

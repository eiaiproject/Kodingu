// Runs inside the page through addInitScript. Groups the client rects of an
// element's text into rendered lines and returns each line width in characters.
globalThis.__kodinguProseLineWidths = (element, charWidth) => {
  const range = document.createRange();
  range.selectNodeContents(element);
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
  return lines.map((line) => (line.right - line.left) / charWidth);
};
